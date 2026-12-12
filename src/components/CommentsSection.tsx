import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  ImagePlus,
  Loader2,
  PartyPopper,
  RefreshCw,
  Send,
  Smile,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import CleanTestimonial from '@/src/components/ui/clean-testimonial';
import ReplyComposerPanel from '@/src/components/ReplyComposerPanel';
import Reactions, {
  type Reaction,
  type ReactionOption,
} from '@/src/components/ui/reactions';
import { usePreferences } from '@/src/context/PreferencesContext';
import { getCommentsLocalePack } from '@/src/data/commentsTranslations';
import {
  COMMENT_MAX_LENGTH,
  REACTION_KEYS,
  applyReactionDelta,
  computeGuestbookStats,
  getAuthorInitials,
  getInitialsHueClass,
  insertEmojiAtCursor,
  loadViewerReactionsMap,
  partitionCommentThreads,
  saveViewerReactionChoice,
  upsertCommentSorted,
  validateAvatarFile,
  validateCommentInput,
  type CommentValidationErrors,
  type ReactionKey,
  type ViewerReactionsMap,
  type VisitorComment,
} from '@/src/utils/comments';
import {
  fetchVisitorComments,
  isSupabaseConfigured,
  submitVisitorComment,
  subscribeToCommentsRealtime,
  toggleCommentReactionRemote,
} from '@/src/utils/supabaseComments';

const COMMENT_EMOJIS = [
  '😊',
  '👏',
  '🔥',
  '❤️',
  '🎉',
  '🚀',
  '💡',
  '🙌',
  '✨',
  '👍',
  '🤝',
  '⭐',
  '😄',
  '🙏',
  '⚙️',
  '📐',
  '📚',
  '💬',
];

const SITE_LOCALES: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
  'zh-CN': 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ru: 'ru-RU',
};

export default function CommentsSection() {
  const { language } = usePreferences();
  const copy = useMemo(() => getCommentsLocalePack(language), [language]);
  const localeTag = SITE_LOCALES[language] ?? 'en-US';
  const configured = isSupabaseConfigured();

  // Comments feed & active testimonial selection
  const [comments, setComments] = useState<VisitorComment[]>([]);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [viewerReactions, setViewerReactions] = useState<ViewerReactionsMap>(() =>
    loadViewerReactionsMap()
  );
  const [isLoading, setIsLoading] = useState<boolean>(configured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reactionError, setReactionError] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<{
    rootId: string;
    replyToAuthor: string;
  } | null>(null);
  const [recentDisplayName, setRecentDisplayName] = useState('');

  // Form state ("Tulis Komentar")
  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<CommentValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Emoji popover & caret tracking
  const [emojiOpen, setEmojiOpen] = useState(false);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const successTimerRef = useRef<number | null>(null);
  const knownIdsRef = useRef<Set<string>>(new Set());

  // Clean up object URLs & timers on unmount
  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, [avatarPreviewUrl]);

  const errorLoadFailedRef = useRef(copy.errorLoadFailed);
  errorLoadFailedRef.current = copy.errorLoadFailed;

  const threads = useMemo(() => partitionCommentThreads(comments), [comments]);
  const stats = useMemo(() => computeGuestbookStats(comments), [comments]);

  // Initial load + live Supabase Realtime subscription
  useEffect(() => {
    if (!configured) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    fetchVisitorComments()
      .then((rows) => {
        if (cancelled) return;
        knownIdsRef.current = new Set(rows.map((r) => r.id));
        setComments(rows);
        const rootRows = partitionCommentThreads(rows);
        if (rootRows.length > 0) {
          setActiveCommentId((prev) =>
            prev && rootRows.some((t) => t.root.id === prev) ? prev : rootRows[0].root.id
          );
        }
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(errorLoadFailedRef.current);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    const unsubscribe = subscribeToCommentsRealtime({
      onInsert: (incoming) => {
        const alreadyKnown = knownIdsRef.current.has(incoming.id);
        knownIdsRef.current.add(incoming.id);
        setComments((prev) => upsertCommentSorted(prev, incoming));
        // Only switch the active root card when a brand-new top-level comment arrives;
        // replies stream directly into their thread without jarring card jumps.
        if (!alreadyKnown && !incoming.parentId) {
          setActiveCommentId(incoming.id);
        }
      },
      onUpdate: (updated) => {
        knownIdsRef.current.add(updated.id);
        setComments((prev) => upsertCommentSorted(prev, updated));
      },
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [configured]);

  const reactionOptions: ReactionOption[] = useMemo(
    () => [
      { id: 'like', label: copy.reactions.like, icon: ThumbsUp },
      { id: 'love', label: copy.reactions.love, icon: Heart },
      { id: 'party', label: copy.reactions.party, icon: PartyPopper },
    ],
    [copy.reactions]
  );

  const syncSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    selectionRef.current = {
      start: el.selectionStart ?? message.length,
      end: el.selectionEnd ?? message.length,
    };
  };

  const handleInsertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? selectionRef.current.start) : selectionRef.current.start;
    const end = el ? (el.selectionEnd ?? selectionRef.current.end) : selectionRef.current.end;

    const result = insertEmojiAtCursor(message, emoji, start, end, COMMENT_MAX_LENGTH);
    if (result.truncated) {
      setFormErrors((prev) => ({ ...prev, message: 'too_long' }));
      setEmojiOpen(false);
      return;
    }

    setMessage(result.value);
    if (formErrors.message) {
      setFormErrors((prev) => ({ ...prev, message: undefined }));
    }
    selectionRef.current = { start: result.caretPos, end: result.caretPos };
    setEmojiOpen(false);

    window.requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(result.caretPos, result.caretPos);
    });
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    if (!selected) return;

    const validation = validateAvatarFile(selected);
    if (validation === 'invalid_type') {
      setAvatarError(copy.errorAvatarType);
      event.target.value = '';
      return;
    }
    if (validation === 'too_large') {
      setAvatarError(copy.errorAvatarSize);
      event.target.value = '';
      return;
    }

    setAvatarError(null);
    setAvatarFile(selected);
    setAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(selected);
    });
  };

  const handleRemovePhoto = () => {
    setAvatarFile(null);
    setAvatarError(null);
    setAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setSubmitSuccess(false);

    const validation = validateCommentInput(authorName, message, COMMENT_MAX_LENGTH);
    setFormErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    if (!configured) {
      setSubmitError(copy.notConfiguredBanner);
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await submitVisitorComment({
        authorName,
        message,
        avatarFile,
      });

      knownIdsRef.current.add(saved.id);
      setComments((prev) => upsertCommentSorted(prev, saved));
      setActiveCommentId(saved.id);
      setRecentDisplayName(saved.authorName);

      // Clear only after confirmed persistence
      setAuthorName('');
      setMessage('');
      setFormErrors({});
      handleRemovePhoto();
      selectionRef.current = { start: 0, end: 0 };

      setSubmitSuccess(true);
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
      successTimerRef.current = window.setTimeout(() => {
        setSubmitSuccess(false);
        successTimerRef.current = null;
      }, 4500);
    } catch {
      // Preserve form state cleanly on failure so visitor can retry
      setSubmitError(copy.errorSubmitFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReply = useCallback(
    async (payload: {
      parentId: string;
      replyToAuthor: string;
      authorName: string;
      message: string;
      avatarFile: File | null;
    }) => {
      const saved = await submitVisitorComment({
        authorName: payload.authorName,
        message: payload.message,
        avatarFile: payload.avatarFile,
        parentId: payload.parentId,
        replyToAuthor: payload.replyToAuthor,
      });

      knownIdsRef.current.add(saved.id);
      setRecentDisplayName(saved.authorName);
      setComments((prev) => upsertCommentSorted(prev, saved));
      setActiveCommentId(payload.parentId);
    },
    []
  );

  const handleReactionChange = useCallback(
    async (comment: VisitorComment, change: { id: string; reacted: boolean }) => {
      const reactionKey = change.id as ReactionKey;
      if (!REACTION_KEYS.includes(reactionKey)) return;

      setReactionError(null);
      const delta: 1 | -1 = change.reacted ? 1 : -1;

      const updatedMap = saveViewerReactionChoice(
        comment.id,
        reactionKey,
        change.reacted
      );
      setViewerReactions(updatedMap);

      setComments((prev) =>
        prev.map((item) =>
          item.id === comment.id
            ? {
                ...item,
                reactions: applyReactionDelta(item.reactions, reactionKey, delta),
              }
            : item
        )
      );

      if (!configured) return;

      try {
        const authoritative = await toggleCommentReactionRemote(
          comment.id,
          reactionKey,
          delta
        );
        if (authoritative) {
          setComments((prev) =>
            prev.map((item) =>
              item.id === comment.id ? { ...item, reactions: authoritative } : item
            )
          );
        }
      } catch {
        const rolledBackMap = saveViewerReactionChoice(
          comment.id,
          reactionKey,
          !change.reacted
        );
        setViewerReactions(rolledBackMap);
        setComments((prev) =>
          prev.map((item) =>
            item.id === comment.id
              ? {
                  ...item,
                  reactions: applyReactionDelta(
                    item.reactions,
                    reactionKey,
                    (delta * -1) as 1 | -1
                  ),
                }
              : item
          )
        );
        setReactionError(copy.errorReactionFailed);
      }
    },
    [configured, copy.errorReactionFailed]
  );

  const initialsPreview = getAuthorInitials(authorName);
  const hueClassPreview = getInitialsHueClass(authorName || 'Visitor');

  const renderReactionsForComment = (item: VisitorComment) => {
    const viewerChoice = viewerReactions[item.id] ?? {};
    const reactionList: Reaction[] = REACTION_KEYS.map((key) => ({
      id: key,
      count: item.reactions[key] ?? 0,
      reacted: Boolean(viewerChoice[key]),
    })).filter((r) => r.count > 0);

    return (
      <Reactions
        options={reactionOptions}
        value={reactionList}
        label={copy.reactionBarAria}
        addLabel={copy.addReactionLabel}
        closeLabel={copy.closeReactionLabel}
        reactionSingular={copy.reactionSingular}
        reactionPlural={copy.reactionPlural}
        includingYoursLabel={copy.includingYoursLabel}
        onValueChange={(_, change) => {
          void handleReactionChange(item, change);
        }}
      />
    );
  };

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] transition-colors duration-300 lg:py-28"
    >
      <div className="ea-section-wrap">
        {/* Section header aligned with Contact & Journal */}
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-line)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {copy.eyebrow}
            </p>
            <h2
              id="comments-heading"
              className="font-ea-display text-4xl leading-[0.95] font-black tracking-[-0.035em] uppercase sm:text-5xl"
            >
              {copy.heading}
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] font-light text-[var(--text-muted)]">
              {copy.lead}
            </p>
          </div>

          {configured && (
            <div className="font-ea-mono inline-flex w-fit items-center gap-2 border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] tracking-[0.14em] text-[var(--text-ink)] uppercase">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{copy.liveSyncBadge}</span>
            </div>
          )}
        </div>

        <div className="mx-auto mt-10 max-w-4xl space-y-10">
          {/* Top Block: "Tulis Komentar" form directly above comments viewer */}
          <div>
            <div className="rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[0_18px_42px_-24px_rgba(0,0,0,0.22)] sm:p-8">
              <h3 className="font-ea-display text-xl font-bold tracking-[-0.02em] text-[var(--text-ink)]">
                {copy.formTitle}
              </h3>

              {!configured && (
                <div
                  role="note"
                  data-testid="comments-not-configured"
                  className="mt-4 flex items-start gap-2.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-muted)]/70 p-3 text-[12.5px] leading-[1.5] text-[var(--text-muted)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{copy.notConfiguredBanner}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
                {/* Circular Preview beside Display Name */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-2 sm:pt-1">
                    <div
                      data-testid="comment-avatar-preview"
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)]"
                    >
                      {avatarPreviewUrl ? (
                        <img
                          src={avatarPreviewUrl}
                          alt={authorName || copy.photoLabel}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={`flex h-full w-full items-center justify-center font-ea-display text-lg font-bold select-none ${hueClassPreview}`}
                        >
                          {initialsPreview}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="visitor-comment-name"
                      className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                    >
                      {copy.nameLabel}
                    </label>
                    <input
                      id="visitor-comment-name"
                      data-testid="comment-name-input"
                      type="text"
                      required
                      maxLength={80}
                      value={authorName}
                      onChange={(e) => {
                        setAuthorName(e.target.value);
                        if (formErrors.authorName) {
                          setFormErrors((prev) => ({ ...prev, authorName: undefined }));
                        }
                      }}
                      placeholder={copy.namePlaceholder}
                      className="font-ea-sans mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-2 text-[15px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                    />
                    {formErrors.authorName && (
                      <p role="alert" data-testid="comment-name-error" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                        {formErrors.authorName === 'too_long'
                          ? copy.errorNameTooLong
                          : copy.errorNameRequired}
                      </p>
                    )}

                    {/* Optional Profile Photo controls */}
                    <div className="mt-4">
                      <span className="font-ea-mono block text-[10.5px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.photoLabel}{' '}
                        <span className="font-normal tracking-[0.04em] text-[var(--text-muted)]/75 normal-case">
                          ({copy.optionalTag})
                        </span>
                      </span>

                      <input
                        ref={fileInputRef}
                        id="visitor-comment-photo"
                        data-testid="comment-photo-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-testid="comment-photo-choose-btn"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          {avatarPreviewUrl ? (
                            <>
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              {copy.replacePhotoBtn}
                            </>
                          ) : (
                            <>
                              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                              {copy.choosePhotoBtn}
                            </>
                          )}
                        </button>

                        {avatarPreviewUrl && (
                          <button
                            type="button"
                            data-testid="comment-photo-remove-btn"
                            onClick={handleRemovePhoto}
                            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-line)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {copy.removePhotoBtn}
                          </button>
                        )}
                      </div>

                      <p className="font-ea-mono mt-1.5 text-[10.5px] text-[var(--text-muted)]/80">
                        {copy.photoHint}
                      </p>

                      {avatarError && (
                        <p role="alert" data-testid="comment-photo-error" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                          {avatarError}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Comment Body + Emoji Insertion at Cursor */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="visitor-comment-body"
                      className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                    >
                      {copy.commentLabel}
                    </label>

                    <PopoverPrimitive.Root open={emojiOpen} onOpenChange={setEmojiOpen}>
                      <PopoverPrimitive.Trigger asChild>
                        <button
                          type="button"
                          data-testid="comment-emoji-trigger"
                          aria-label={copy.emojiPickerBtnLabel}
                          title={copy.emojiPickerBtnLabel}
                          onMouseDown={(e) => {
                            // Capture caret position before textarea blurs
                            e.preventDefault();
                            syncSelection();
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <Smile className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </PopoverPrimitive.Trigger>
                      <PopoverPrimitive.Portal>
                        <PopoverPrimitive.Content
                          side="top"
                          align="end"
                          sideOffset={8}
                          collisionPadding={12}
                          className="z-50 w-64 rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2.5 text-[var(--text-ink)] shadow-[0_20px_48px_-14px_rgba(0,0,0,0.34)]"
                        >
                          <p className="font-ea-mono mb-2 px-1 text-[10.5px] font-medium tracking-[0.12em] text-[var(--text-muted)] uppercase">
                            {copy.emojiPickerHeading}
                          </p>
                          <div className="grid grid-cols-6 gap-1">
                            {COMMENT_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                data-testid={`emoji-option-${emoji}`}
                                onClick={() => handleInsertEmoji(emoji)}
                                className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[18px] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </PopoverPrimitive.Content>
                      </PopoverPrimitive.Portal>
                    </PopoverPrimitive.Root>
                  </div>

                  <textarea
                    ref={textareaRef}
                    id="visitor-comment-body"
                    data-testid="comment-body-input"
                    required
                    rows={5}
                    maxLength={COMMENT_MAX_LENGTH}
                    value={message}
                    onSelect={syncSelection}
                    onKeyUp={syncSelection}
                    onClick={syncSelection}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      selectionRef.current = {
                        start: e.target.selectionStart ?? e.target.value.length,
                        end: e.target.selectionEnd ?? e.target.value.length,
                      };
                      if (formErrors.message) {
                        setFormErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder={copy.commentPlaceholder}
                    className="font-ea-sans mt-2 w-full resize-y rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-page)]/50 px-3.5 py-2.5 text-[15px] leading-[1.6] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                  />

                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div>
                      {formErrors.message && (
                        <p role="alert" data-testid="comment-body-error" className="text-[12px] font-medium text-[var(--accent)]">
                          {formErrors.message === 'too_long'
                            ? copy.errorMessageTooLong
                            : copy.errorMessageRequired}
                        </p>
                      )}
                    </div>
                    <span
                      data-testid="comment-char-counter"
                      className={`font-ea-mono text-[11px] tabular-nums ${
                        message.length >= COMMENT_MAX_LENGTH
                          ? 'font-semibold text-[var(--accent)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {message.length} / {COMMENT_MAX_LENGTH} {copy.charLimitLabel}
                    </span>
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    data-testid="comment-submit-error"
                    className="flex items-start gap-2 rounded-[4px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                {submitSuccess && (
                  <div
                    role="status"
                    data-testid="comment-submit-success"
                    className="flex items-start gap-2 rounded-[4px] border border-emerald-500/40 bg-emerald-500/10 p-3 text-[13px] text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.submitSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  data-testid="comment-submit-btn"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--text-ink)] px-5 py-3 text-[12px] font-semibold tracking-[0.14em] text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{copy.submittingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.submitBtn}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Block: Engagement Breakdown Bar + CleanTestimonial Chat Viewer */}
          <div className="flex flex-col justify-start">
            {loadError && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2 rounded-[4px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loadError}</span>
              </div>
            )}

            {reactionError && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2 rounded-[4px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{reactionError}</span>
              </div>
            )}

            {/* Visitor Engagement & Reactions Breakdown Bar */}
            {!isLoading && threads.length > 0 && (
              <div
                data-testid="guestbook-stats-bar"
                className="mb-4 rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-surface)] px-5 py-4"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <p className="font-ea-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.statsCommentsLabel}
                      </p>
                      <p
                        data-testid="stats-total-comments"
                        className="font-ea-display mt-0.5 text-lg font-bold text-[var(--text-ink)] tabular-nums"
                      >
                        {stats.totalComments}
                      </p>
                    </div>

                    <div className="h-7 w-px bg-[var(--border-line)]" aria-hidden="true" />

                    <div>
                      <p className="font-ea-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.statsRepliesLabel}
                      </p>
                      <p
                        data-testid="stats-total-replies"
                        className="font-ea-display mt-0.5 text-lg font-bold text-[var(--text-ink)] tabular-nums"
                      >
                        {stats.totalReplies}
                      </p>
                    </div>

                    <div className="h-7 w-px bg-[var(--border-line)]" aria-hidden="true" />

                    <div>
                      <p className="font-ea-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.statsReactionsLabel}
                      </p>
                      <p
                        data-testid="stats-total-reactions"
                        className="font-ea-display mt-0.5 text-lg font-bold text-[var(--text-ink)] tabular-nums"
                      >
                        {stats.reactions.total}
                      </p>
                    </div>
                  </div>

                  {/* Proportional reaction bar */}
                  <div className="min-w-[200px] sm:w-64">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                        {copy.statsBreakdownLabel}
                      </span>
                      <span className="font-ea-mono flex items-center gap-2.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <ThumbsUp className="h-3 w-3 text-[#2b5b84] dark:text-[#60a5fa]" aria-hidden="true" />
                          {stats.reactions.like}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                          {stats.reactions.love}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <PartyPopper className="h-3 w-3 text-[#2f6f4e] dark:text-[#4ade80]" aria-hidden="true" />
                          {stats.reactions.party}
                        </span>
                      </span>
                    </div>

                    <div
                      role="img"
                      aria-label={`${copy.statsHeading}: ${stats.reactions.like} ${copy.reactions.like}, ${stats.reactions.love} ${copy.reactions.love}, ${stats.reactions.party} ${copy.reactions.party}`}
                      className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]"
                    >
                      {stats.reactions.total > 0 && (
                        <>
                          {stats.reactions.like > 0 && (
                            <div
                              style={{
                                width: `${(stats.reactions.like / stats.reactions.total) * 100}%`,
                              }}
                              className="h-full bg-[#2b5b84] transition-all duration-500 dark:bg-[#60a5fa]"
                            />
                          )}
                          {stats.reactions.love > 0 && (
                            <div
                              style={{
                                width: `${(stats.reactions.love / stats.reactions.total) * 100}%`,
                              }}
                              className="h-full bg-[var(--accent)] transition-all duration-500"
                            />
                          )}
                          {stats.reactions.party > 0 && (
                            <div
                              style={{
                                width: `${(stats.reactions.party / stats.reactions.total) * 100}%`,
                              }}
                              className="h-full bg-[#2f6f4e] transition-all duration-500 dark:bg-[#4ade80]"
                            />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isLoading ? (
              <div
                data-testid="comments-loading"
                className="flex min-h-[300px] items-center justify-center rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-[var(--text-muted)]"
              >
                <div className="flex items-center gap-3 font-ea-mono text-[13px]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  <span>{copy.loadingLabel}</span>
                </div>
              </div>
            ) : (
              <CleanTestimonial
                threads={threads}
                activeId={activeCommentId}
                onActiveIdChange={(id) => {
                  setActiveCommentId(id);
                  setReplyTarget((prev) => (prev && prev.rootId === id ? prev : null));
                }}
                activeReplyTarget={replyTarget}
                onStartReply={(rootComment, targetAuthor) => {
                  setReplyTarget({
                    rootId: rootComment.id,
                    replyToAuthor: targetAuthor,
                  });
                }}
                renderReplyComposer={(rootComment) =>
                  replyTarget && replyTarget.rootId === rootComment.id ? (
                    <ReplyComposerPanel
                      rootCommentId={rootComment.id}
                      replyToAuthor={replyTarget.replyToAuthor}
                      initialAuthorName={recentDisplayName}
                      configured={configured}
                      copy={copy}
                      onCancel={() => setReplyTarget(null)}
                      onSubmitReply={handleSubmitReply}
                    />
                  ) : null
                }
                locale={localeTag}
                labels={{
                  clickHint: copy.clickHint,
                  previousLabel: copy.previousLabel,
                  nextLabel: copy.nextLabel,
                  cursorNextLabel: copy.cursorNextLabel,
                  emptyTitle: copy.emptyTitle,
                  emptySubtitle: copy.emptySubtitle,
                  justNowLabel: copy.justNowLabel,
                  visitorRoleLabel: copy.visitorRoleLabel,
                  replyBtnLabel: copy.replyBtnLabel,
                  repliesCountSingle: copy.repliesCountSingle,
                  repliesCountPlural: copy.repliesCountPlural,
                  showRepliesLabel: copy.showRepliesLabel,
                  hideRepliesLabel: copy.hideRepliesLabel,
                  noRepliesYetLabel: copy.noRepliesYetLabel,
                }}
                renderReactions={renderReactionsForComment}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

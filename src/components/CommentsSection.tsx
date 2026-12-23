import {getCommentUi} from '@/src/data/commentUiTranslations';
import {useTypewriterPlaceholder} from '@/src/utils/useTypewriterPlaceholder';
import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Heart,
  Loader2,
  LogOut,
  MessageSquare,
  PartyPopper,
  Send,
  ShieldCheck,
  Smile,
  ThumbsUp,
} from 'lucide-react';
import {
  AdminAuthorName,
  AdminAvatar,
  AdminRoleBadge,
} from '@/src/components/ui/AdminIdentityBadge';
import CleanTestimonial from '@/src/components/ui/clean-testimonial';
import ReplyComposerPanel from '@/src/components/ui/ReplyComposerPanel';

const AdminCommentsView = lazy(() => import('@/src/components/ui/AdminCommentsView'));
const IosEmojiPicker = lazy(() => import('@/src/components/ui/IosEmojiPicker'));
import {
  AVATAR_ACCEPT_ATTRIBUTE,
  VisitorAvatarButton,
} from '@/src/components/ui/VisitorAvatarPicker';
import Reactions, {
  type Reaction,
  type ReactionOption,
} from '@/src/components/ui/reactions';
import { useLocale } from '@/src/context/PreferencesContext';
import { getCommentsLocalePack } from '@/src/data/commentsTranslations';
import {
  ADMIN_AVATAR_URL,
  ADMIN_DISPLAY_NAME,
  COMMENT_MAX_LENGTH,
  COMMENT_MAX_CHARACTERS,
  STAFF_COMMENT_MAX_CHARACTERS,
  countCommentCharacters,
  limitCommentCharacters,
  REACTION_KEYS,
  applyReactionDelta,
  buildCommentThreads,
  canDeleteOwnComment,
  countActiveComments,
  getOrCreateVisitorProfileId,
  getRemainingDeleteWindowMs,
  insertEmojiAtCursor,
  loadCommentOwnershipMap,
  loadViewerReactionsMap,
  loadVisitorAvatar,
  processAvatarImageFile,
  removeCommentById,
  removeCommentOwnerToken,
  saveCommentOwnerToken,
  saveViewerReactionChoice,
  saveVisitorAvatar,
  upsertCommentSorted,
  validateCommentInput,
  type CommentOwnershipMap,
  type CommentValidationErrors,
  type ReactionKey,
  type ViewerReactionsMap,
  type VisitorComment,
} from '@/src/utils/comments';
import {
  AdminSessionExpiredError,
  SchemaMigrationPendingError,
  adminDeleteCommentRemote,
  adminEditOwnCommentRemote,
  adminTogglePinCommentRemote,
  deleteOwnCommentRemote,
  fetchVisitorComments,
  isSupabaseConfigured,
  submitVisitorComment,
  subscribeToCommentsRealtime,
  toggleCommentReactionRemote,
} from '@/src/utils/supabaseComments';

const SITE_LOCALES: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
  'zh-CN': 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ru: 'ru-RU',
};

interface CommentsSectionProps {
  isAdminVerified?: boolean;
  adminLoginOpen?: boolean;
  onAdminSignOut?: () => void;
  onAdminChange?:()=>void;
}

export default function CommentsSection({
  isAdminVerified = false,
  adminLoginOpen = false,
  onAdminSignOut,onAdminChange,
}: CommentsSectionProps) {
  const { language } = useLocale();
  const ui=getCommentUi(language);
  const characterLimit=isAdminVerified?STAFF_COMMENT_MAX_CHARACTERS:COMMENT_MAX_CHARACTERS;
  const copy = useMemo(() => getCommentsLocalePack(language), [language]);
  const localeTag = SITE_LOCALES[language] ?? 'en-US';
  const configured = isSupabaseConfigured();

  const [profileId] = useState<string>(() => getOrCreateVisitorProfileId());
  const [ownershipMap, setOwnershipMap] = useState<CommentOwnershipMap>(() =>
    loadCommentOwnershipMap()
  );
  const [serverClockOffsetMs, setServerClockOffsetMs] = useState<number>(0);
  const [windowEpoch, setWindowEpoch] = useState<number>(() => Date.now());

  const [comments, setComments] = useState<VisitorComment[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [viewerReactions, setViewerReactions] = useState<ViewerReactionsMap>(() =>
    loadViewerReactionsMap()
  );
  const [isLoading, setIsLoading] = useState<boolean>(configured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reactionError, setReactionError] = useState<string | null>(null);

  // Composer state ("Tulis Komentar" — text + emoji + optional visitor avatar)
  const [authorName, setAuthorName] = useState('');
  const [visitorAvatarUrl, setVisitorAvatarUrl] = useState<string | null>(() =>
    loadVisitorAvatar()
  );
  const [isProcessingAvatar, setIsProcessingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState<CommentValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reply state — stores the exact selected comment snapshot so carousel rotations never lose target/text
  const [replyTarget, setReplyTarget] = useState<VisitorComment | null>(null);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  // Delete & admin pin moderation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pinningId, setPinningId] = useState<string | null>(null);
  const [editError,setEditError]=useState<string|null>(null);
  const [isEditingOwner,setIsEditingOwner]=useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // iOS Emoji picker + caret tracking + avatar input ref
  const [emojiOpen, setEmojiOpen] = useState(false);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  useTypewriterPlaceholder(textareaRef,copy.commentPlaceholder,!isAdminVerified&&!message);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const successTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const errorLoadFailedRef = useRef(copy.errorLoadFailed);
  errorLoadFailedRef.current = copy.errorLoadFailed;

  // Initial load + live Supabase Realtime subscription (INSERT, UPDATE, DELETE)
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
        setComments(rows);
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
        setComments((prev) => upsertCommentSorted(prev, incoming));
      },
      onUpdate: (updated) => {
        setComments((prev) => upsertCommentSorted(prev, updated));
      },
      onDelete: (deletedId) => {
        setComments((prev) => removeCommentById(prev, deletedId));
        setOwnershipMap(removeCommentOwnerToken(deletedId));
      },
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [configured]);

  // Silently hide "Hapus komentar" right as each 30s server-anchored window expires (zero visible countdown)
  useEffect(() => {
    let soonestRemainingMs = Number.POSITIVE_INFINITY;
    const now = Date.now();

    for (const item of comments) {
      const rem = getRemainingDeleteWindowMs(
        item,
        ownershipMap,
        profileId,
        serverClockOffsetMs,
        now
      );
      if (rem > 0 && rem < soonestRemainingMs) {
        soonestRemainingMs = rem;
      }
    }

    if (!Number.isFinite(soonestRemainingMs)) return;

    const timer = window.setTimeout(() => {
      setWindowEpoch(Date.now());
      setConfirmDeleteId((prev) => {
        if (!prev || isAdminVerified) return prev;
        const target = comments.find((c) => c.id === prev);
        if (
          !target ||
          !canDeleteOwnComment(target, ownershipMap, profileId, serverClockOffsetMs)
        ) {
          return null;
        }
        return prev;
      });
    }, soonestRemainingMs + 40);

    return () => window.clearTimeout(timer);
  }, [comments, ownershipMap, profileId, serverClockOffsetMs, windowEpoch, isAdminVerified]);

  useEffect(() => {
    if (!isAdminVerified) {
      setPinningId(null);
      setConfirmDeleteId((prev) => {
        if (!prev) return null;
        const target = comments.find((c) => c.id === prev);
        if (
          !target ||
          !canDeleteOwnComment(target, ownershipMap, profileId, serverClockOffsetMs)
        ) {
          return null;
        }
        return prev;
      });
    }
  }, [isAdminVerified, comments, ownershipMap, profileId, serverClockOffsetMs]);

  const threads = useMemo(() => buildCommentThreads(comments), [comments]);
  const totalActiveComments = useMemo(() => countActiveComments(comments), [comments]);

  // Keep the currently viewed comment locked across Supabase Realtime inserts/updates
  useEffect(() => {
    setActiveThreadId((current) => {
      if (threads.length === 0) return null;
      if (current && threads.some((t) => t.root.id === current)) {
        return current;
      }
      return threads[0].root.id;
    });
  }, [threads]);

  const summaryStats = useMemo(() => {
    let commentsCount = 0;
    let repliesCount = 0;
    let like = 0;
    let love = 0;
    let party = 0;

    for (const item of comments) {
      if (item.isDeleted) continue;
      if (item.parentId) {
        repliesCount += 1;
      } else {
        commentsCount += 1;
      }
      like += item.reactions.like ?? 0;
      love += item.reactions.love ?? 0;
      party += item.reactions.party ?? 0;
    }

    const totalReactions = like + love + party;
    return { commentsCount, repliesCount, totalReactions, like, love, party };
  }, [comments]);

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

  const applyComposerInsertion = (result: {
    value: string;
    caretPos: number;
    truncated: boolean;
  }) => {
    if (result.truncated) {
      setFormErrors((prev) => ({ ...prev, message: 'too_long' }));
      setEmojiOpen(false);
      return;
    }

    const limited=limitCommentCharacters(result.value,message,characterLimit);
    setMessage(limited);
    if (formErrors.message) {
      setFormErrors((prev) => ({ ...prev, message: undefined }));
    }
    selectionRef.current = { start: Math.min(result.caretPos,limited.length), end: Math.min(result.caretPos,limited.length) };
    setEmojiOpen(false);

    window.requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(Math.min(result.caretPos,limited.length), Math.min(result.caretPos,limited.length));
    });
  };

  const handleInsertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? selectionRef.current.start) : selectionRef.current.start;
    const end = el ? (el.selectionEnd ?? selectionRef.current.end) : selectionRef.current.end;
    applyComposerInsertion(insertEmojiAtCursor(message, emoji, start, end, COMMENT_MAX_LENGTH));
  };

  const updateClockOffsetFromServer = (serverNowIso: string) => {
    const serverMs = Date.parse(serverNowIso);
    if (Number.isFinite(serverMs)) {
      setServerClockOffsetMs(serverMs - Date.now());
    }
  };

  const handleAvatarFileSelect = useCallback(
    async (file: File) => {
      setAvatarError(null);
      setIsProcessingAvatar(true);
      try {
        const processed = await processAvatarImageFile(file);
        const saved = saveVisitorAvatar(processed);
        setVisitorAvatarUrl(saved);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'process_failed';
        if (code === 'invalid_type') {
          setAvatarError(copy.errorAvatarType);
        } else if (code === 'too_large') {
          setAvatarError(copy.errorAvatarSize);
        } else {
          setAvatarError(copy.errorAvatarProcess);
        }
      } finally {
        setIsProcessingAvatar(false);
      }
    },
    [copy.errorAvatarProcess, copy.errorAvatarSize, copy.errorAvatarType]
  );

  const handleRemoveAvatar = useCallback(() => {
    setVisitorAvatarUrl(saveVisitorAvatar(null));
    setAvatarError(null);
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setSubmitSuccess(false);

    const effectiveName = isAdminVerified ? ADMIN_DISPLAY_NAME : authorName;
    const validation = validateCommentInput(effectiveName, message, COMMENT_MAX_LENGTH,characterLimit);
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
      const result = await submitVisitorComment({
        authorName: effectiveName,
        message,
        parentId: null,
        profileId,
        avatarUrl: isAdminVerified ? ADMIN_AVATAR_URL : visitorAvatarUrl,
        isAdminMode: isAdminVerified,
      });

      updateClockOffsetFromServer(result.serverNow);
      if (result.ownerToken) {
        setOwnershipMap(
          saveCommentOwnerToken(result.comment.id, {
            profileId,
            ownerToken: result.ownerToken,
            createdAtMs: Date.parse(result.comment.createdAt) || Date.now(),
          })
        );
      }

      setComments((prev) => upsertCommentSorted(prev, result.comment));
      if(isAdminVerified)onAdminChange?.();
      setActiveThreadId(result.comment.id);

      setMessage('');
      setFormErrors({});
      selectionRef.current = { start: 0, end: 0 };

      setSubmitSuccess(true);
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
      successTimerRef.current = window.setTimeout(() => {
        setSubmitSuccess(false);
        successTimerRef.current = null;
      }, 4000);
    } catch (err) {
      if (err instanceof AdminSessionExpiredError) {
        setSubmitError(copy.adminErrorSessionExpired);
        onAdminSignOut?.();
      } else if (err instanceof SchemaMigrationPendingError) {
        setSubmitError(copy.adminErrorMigrationPending);
      } else {
        setSubmitError(copy.errorSubmitFailed);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplySubmit = async (
    targetComment: VisitorComment,
    replyAuthor: string,
    replyMessage: string
  ): Promise<boolean> => {
    if (!configured) {
      setReplyError(copy.notConfiguredBanner);
      return false;
    }

    const effectiveReplyName = isAdminVerified ? ADMIN_DISPLAY_NAME : replyAuthor;
    if(countCommentCharacters(replyMessage)>characterLimit){setReplyError(ui.count('characterLimitError',characterLimit));return false;}

    setReplyError(null);
    setIsSubmittingReply(true);
    try {
      const result = await submitVisitorComment({
        authorName: effectiveReplyName,
        message: replyMessage,
        parentId: targetComment.id,
        profileId,
        avatarUrl: isAdminVerified ? ADMIN_AVATAR_URL : visitorAvatarUrl,
        isAdminMode: isAdminVerified,
      });

      updateClockOffsetFromServer(result.serverNow);
      if (result.ownerToken) {
        setOwnershipMap(
          saveCommentOwnerToken(result.comment.id, {
            profileId,
            ownerToken: result.ownerToken,
            createdAtMs: Date.parse(result.comment.createdAt) || Date.now(),
          })
        );
      }

      setComments((prev) => upsertCommentSorted(prev, result.comment));
      if(isAdminVerified)onAdminChange?.();
      setReplyTarget(null);
      return true;
    } catch (err) {
      if (err instanceof AdminSessionExpiredError) {
        setReplyError(copy.adminErrorSessionExpired);
        onAdminSignOut?.();
      } else if (err instanceof SchemaMigrationPendingError) {
        setReplyError(copy.adminErrorMigrationPending);
      } else {
        setReplyError(copy.errorSubmitFailed);
      }
      return false;
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleConfirmDelete = async (comment: VisitorComment) => {
    if (!configured) {
      setDeleteError(copy.errorDeleteFailed);
      setConfirmDeleteId(null);
      return;
    }

    const ownership = ownershipMap[comment.id];
    if (!isAdminVerified && (!ownership || ownership.profileId !== profileId)) {
      setDeleteError(copy.errorDeleteFailed);
      setConfirmDeleteId(null);
      return;
    }

    setDeleteError(null);
    setDeletingId(comment.id);
    try {
      const result = isAdminVerified
        ? await adminDeleteCommentRemote(comment.id)
        : await deleteOwnCommentRemote({
            commentId: comment.id,
            profileId,
            ownerToken: ownership.ownerToken,
          });

      updateClockOffsetFromServer(result.serverNow);
      setOwnershipMap(removeCommentOwnerToken(comment.id));
      setConfirmDeleteId(null);

      if (result.mode === 'soft_deleted') {
        setComments((prev) => upsertCommentSorted(prev, result.comment));
      } else {
        setComments((prev) =>
          removeCommentById(prev, result.deletedId, result.removedParentId)
        );
      }
      if(isAdminVerified)onAdminChange?.();
    } catch {
      setDeleteError(
        isAdminVerified ? copy.adminErrorActionFailed : copy.errorDeleteFailed
      );
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleAdminPinToggle = async (comment: VisitorComment) => {
    if (!isAdminVerified || !configured || comment.parentId || comment.isDeleted) {
      return;
    }

    setDeleteError(null);
    setPinningId(comment.id);
    try {
      const result = await adminTogglePinCommentRemote(comment.id, !comment.isPinned);
      updateClockOffsetFromServer(result.serverNow);
      setComments((prev) => upsertCommentSorted(prev, result.comment));
      if(isAdminVerified)onAdminChange?.();
    } catch {
      setDeleteError(copy.adminErrorActionFailed);
    } finally {
      setPinningId(null);
    }
  };

  const handleReactionChange = useCallback(
    async (comment: VisitorComment, change: { id: string; reacted: boolean }) => {
      if (comment.isDeleted) return;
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

  const renderReactionsForComment = (
    item: VisitorComment,
    onPickerOpenChange?: (open: boolean) => void
  ) => {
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
        onOpenChange={onPickerOpenChange}
        onValueChange={(_, change) => {
          void handleReactionChange(item, change);
        }}
      />
    );
  };

  const canDeleteCheck = useCallback(
    (item: VisitorComment) =>
      canDeleteOwnComment(
        item,
        ownershipMap,
        profileId,
        serverClockOffsetMs,
        windowEpoch
      ),
    [ownershipMap, profileId, serverClockOffsetMs, windowEpoch]
  );

  // Owner-only moderation studio; the visitor experience below stays unchanged.
  if(isAdminVerified)return <Suspense fallback={<p className="pc-state" role="status">{copy.loadingLabel}</p>}><AdminCommentsView
    threads={threads} stats={summaryStats} configured={configured} loading={isLoading} loadError={loadError} actionError={deleteError||reactionError} 
    onRefresh={async()=>{if(!configured)return;setIsLoading(true);setLoadError(null);try{setComments(await fetchVisitorComments());}catch{setLoadError(copy.errorLoadFailed);}finally{setIsLoading(false);}}}
    onPin={item=>void handleAdminPinToggle(item)} pinningId={pinningId}
    confirmDeleteId={confirmDeleteId} deletingId={deletingId} onDeleteRequest={item=>{setDeleteError(null);setConfirmDeleteId(item.id);}} onDeleteCancel={()=>setConfirmDeleteId(null)} onDeleteConfirm={item=>void handleConfirmDelete(item)}
    onReply={item=>{setReplyError(null);setReplyTarget(prev=>prev?.id===item.id?null:item);}} replyId={replyTarget?.id||null}
    replyTarget={replyTarget} replySubmitting={isSubmittingReply} replyError={replyError} onReplyCancel={()=>{setReplyTarget(null);setReplyError(null);}} onReplySubmit={(target,body)=>handleReplySubmit(target,ADMIN_DISPLAY_NAME,body)}
    editing={isEditingOwner} editError={editError} onEdit={async(item,body)=>{if(!isAdminVerified||!item.isAdmin||item.isDeleted||isEditingOwner)return false;if(countCommentCharacters(body)>STAFF_COMMENT_MAX_CHARACTERS){setEditError(ui.count('characterLimitError',characterLimit));return false;}setEditError(null);setIsEditingOwner(true);try{const result=await adminEditOwnCommentRemote(item.id,body);updateClockOffsetFromServer(result.serverNow);setComments(prev=>upsertCommentSorted(prev,result.comment));onAdminChange?.();return true;}catch{setEditError(copy.adminErrorActionFailed);return false;}finally{setIsEditingOwner(false);}}}

    message={message} onMessage={v=>{setMessage(v);if(formErrors.message)setFormErrors(prev=>({...prev,message:undefined}));}} onSubmit={handleSubmit} submitting={isSubmitting}
    submitError={submitError||(formErrors.message?(formErrors.message==='too_many_characters'?ui.count('characterLimitError',characterLimit):formErrors.message==='too_long'?copy.errorMessageTooLong:copy.errorMessageRequired):null)} submitSuccess={submitSuccess} activeThreadId={activeThreadId}
    renderReactions={renderReactionsForComment}
  /></Suspense>;

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="scroll-mt-24 border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] lg:py-24"
    >
      <div className="ea-section-wrap">
        {/* Section header aligned flush to .ea-section-wrap */}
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

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="liquid-glass-pill-btn font-ea-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] tracking-[0.12em] text-[var(--text-ink)] uppercase tabular-nums">
              <MessageSquare className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>
                {totalActiveComments} {copy.totalNotesLabel}
              </span>
            </div>

            {configured && (
              <div className="liquid-glass-pill-btn font-ea-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] tracking-[0.12em] text-[var(--text-ink)] uppercase">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{copy.liveSyncBadge}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {/* Top Block: Refined MacBook / iOS 27 Window Composer ("Tulis Komentar" — Emoji Only) */}
          <div className="liquid-glass-card comments-liquid-glass-frame overflow-hidden rounded-[26px] sm:rounded-[28px]">
            {/* macOS Titlebar with authentic traffic lights */}
            <div className="liquid-glass-chrome flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57] ring-1 ring-black/10" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/10" />
                <span className="h-3 w-3 rounded-full bg-[#28C840] ring-1 ring-black/10" />
              </div>

              <h3 className="font-ea-sans text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--text-ink)]">
                {copy.formTitle}
              </h3>

              <div className="flex min-w-[52px] justify-end">
                {configured && (
                  <span className="text-[11px] font-medium text-[var(--text-muted)] hidden sm:inline">
                    {copy.liveSyncBadge}
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 sm:p-7">
              {!configured && (
                <div
                  role="note"
                  data-testid="comments-not-configured"
                  className="mb-5 flex items-start gap-2.5 rounded-[14px] border border-[var(--border-line)] bg-[var(--bg-muted)]/60 p-3.5 text-[12.5px] leading-[1.5] text-[var(--text-muted)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{copy.notConfiguredBanner}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
              >
                {isAdminVerified ? (
                  <div
                    data-testid="admin-composer-bar"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#f59e0b]/45 bg-gradient-to-r from-[#ff4829]/8 via-[#f59e0b]/8 to-transparent px-4 py-3 dark:border-[#fbbf24]/35 dark:from-[#ff5c3d]/12 dark:to-[#fbbf24]/6"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-3">
                      <span className="font-ea-mono inline-flex items-center gap-1.5 rounded-full border border-[#ff4829]/30 bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[var(--accent)] uppercase">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        <span>{copy.adminModeBadge}</span>
                      </span>

                      <div className="flex min-w-0 items-center gap-2.5">
                        <AdminAvatar sizeClass="h-9 w-9" alt={ADMIN_DISPLAY_NAME} />
                        <AdminAuthorName
                          name={ADMIN_DISPLAY_NAME}
                          className="text-[14px]"
                        />
                        <AdminRoleBadge label={copy.adminRoleLabel} compact />
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="admin-logout-btn"
                      onClick={() => onAdminSignOut?.()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[11.5px] font-semibold text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.adminLogoutBtn}</span>
                    </button>
                  </div>
                ) : (
                  /* Interactive Profile Avatar + iOS Grouped Display Name Field */
                  <div>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept={AVATAR_ACCEPT_ATTRIBUTE}
                      data-testid="comment-avatar-input"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) {
                          void handleAvatarFileSelect(file);
                        }
                      }}
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden="true"
                    />

                    <div className="flex items-start gap-4">
                      <div className="pt-[18px]">
                        <VisitorAvatarButton
                          size="md"
                          authorName={authorName}
                          avatarUrl={visitorAvatarUrl}
                          isProcessing={isProcessingAvatar}
                          ariaLabel={copy.avatarUploadBtnAria}
                          buttonTestId="comment-avatar-btn"
                          previewTestId="comment-avatar-preview"
                          externalTrigger={() => avatarInputRef.current?.click()}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor="visitor-comment-name"
                            className="font-ea-sans block text-[12px] font-medium text-[var(--text-muted)]"
                          >
                            {copy.nameLabel}
                          </label>

                          {visitorAvatarUrl ? (
                            <div className="flex items-center gap-2 text-[12px]">
                              <button
                                type="button"
                                data-testid="comment-avatar-change-btn"
                                disabled={isProcessingAvatar}
                                onClick={() => avatarInputRef.current?.click()}
                                className="font-ea-sans inline-flex items-center gap-1 rounded-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              >
                                <Camera className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                                <span>{copy.changePhotoLabel}</span>
                              </button>
                              <span aria-hidden="true" className="text-[var(--text-muted)]/50">
                                ·
                              </span>
                              <button
                                type="button"
                                data-testid="comment-avatar-remove-btn"
                                disabled={isProcessingAvatar}
                                onClick={handleRemoveAvatar}
                                className="font-ea-sans rounded-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              >
                                {copy.removePhotoLabel}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              data-testid="comment-avatar-add-btn"
                              disabled={isProcessingAvatar}
                              onClick={() => avatarInputRef.current?.click()}
                              className="font-ea-sans inline-flex items-center gap-1.5 rounded-sm text-[12px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <Camera className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                              <span>{copy.addPhotoLabel}</span>
                            </button>
                          )}
                        </div>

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
                          className="liquid-glass-well font-ea-sans mt-1.5 w-full rounded-[13px] px-4 py-2.5 text-[14.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent)]/15 focus:outline-none"
                        />
                        {formErrors.authorName && (
                          <p role="alert" data-testid="comment-name-error" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                            {formErrors.authorName === 'too_long'
                              ? copy.errorNameTooLong
                              : copy.errorNameRequired}
                          </p>
                        )}
                        {avatarError && (
                          <p role="alert" data-testid="comment-avatar-error" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                            {avatarError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* iOS Messages-Style Comment Field + Full Apple Emoji Picker Toolbar */}
                <div>
                  <label
                    htmlFor="visitor-comment-body"
                    className="font-ea-sans block text-[12px] font-medium text-[var(--text-muted)]"
                  >
                    {copy.commentLabel}
                  </label>

                  <div className="liquid-glass-well mt-1.5 overflow-hidden rounded-[16px] transition-[border-color,box-shadow] duration-150 focus-within:border-[var(--accent)] focus-within:ring-[3px] focus-within:ring-[var(--accent)]/15">
                    <textarea
                      ref={textareaRef}
                      id="visitor-comment-body"
                      data-testid="comment-body-input"
                      required
                      rows={4}
                      maxLength={COMMENT_MAX_LENGTH}
                      value={message}
                      onSelect={syncSelection}
                      onKeyUp={syncSelection}
                      onClick={syncSelection}
                      onChange={(e) => {
                        const value=(e.nativeEvent as InputEvent).isComposing?e.target.value:limitCommentCharacters(e.target.value,message,characterLimit);
                        setMessage(value);
                        selectionRef.current = {
                          start: Math.min(e.target.selectionStart ?? value.length,value.length),
                          end: Math.min(e.target.selectionEnd ?? value.length,value.length),
                        };
                        if (formErrors.message) {
                          setFormErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      onCompositionEnd={e=>setMessage(limitCommentCharacters(e.currentTarget.value,'',characterLimit))}
                      placeholder={copy.commentPlaceholder}
                      className="font-ea-sans w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[15px] leading-[1.6] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)]/65 bg-white/40 px-3.5 py-2.5 dark:bg-white/[0.03]">
                      <div className="flex items-center gap-3">
                        {/* Full iPhone / Apple iOS Emoji Picker */}
                        <PopoverPrimitive.Root open={emojiOpen} onOpenChange={setEmojiOpen}>
                          <PopoverPrimitive.Trigger asChild>
                            <button
                              type="button"
                              data-testid="comment-emoji-trigger"
                              aria-label={copy.emojiPickerBtnLabel}
                              title={copy.emojiPickerBtnLabel}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                syncSelection();
                              }}
                              className="liquid-glass-pill-btn inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[12.5px] font-medium text-[var(--text-ink)] transition-colors duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <Smile className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                              <span>{ui.t('emoji')}</span>
                            </button>
                          </PopoverPrimitive.Trigger>
                          <PopoverPrimitive.Portal>
                            <PopoverPrimitive.Content
                              side="bottom"
                              align="start"
                              sideOffset={10}
                              collisionPadding={{ top: 96, bottom: 16, left: 12, right: 12 }}
                              className="z-[90] rounded-[18px] border border-[var(--border-line)] bg-[var(--bg-elevated)]/95 p-1.5 text-[var(--text-ink)] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.34)] backdrop-blur-md"
                            >
                              <Suspense fallback={<div className="flex h-[380px] w-[min(352px,calc(100vw-24px))] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" /></div>}>
                                <IosEmojiPicker
                                  onSelectEmoji={handleInsertEmoji}
                                  searchPlaceholder={copy.emojiSearchPlaceholder}
                                  height={380}
                                />
                              </Suspense>
                            </PopoverPrimitive.Content>
                          </PopoverPrimitive.Portal>
                        </PopoverPrimitive.Root>

                        <span
                          data-testid="comment-char-counter"
                          className={`font-ea-mono text-[11.5px] tabular-nums ${
                            countCommentCharacters(message) >= characterLimit || message.length >= COMMENT_MAX_LENGTH
                              ? 'font-semibold text-[var(--accent)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {countCommentCharacters(message)} / {characterLimit} {ui.t('characters')}
                        </span>
                      </div>

                      <button
                        type="submit"
                        data-testid="comment-submit-btn"
                        disabled={isSubmitting || countCommentCharacters(message)>characterLimit}
                        className="inline-flex h-9.5 items-center justify-center gap-2 rounded-full bg-[var(--text-ink)] px-5 text-[12.5px] font-semibold tracking-[0.01em] text-[var(--bg-page)] transition-colors duration-150 hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            <span>{copy.submittingBtn}</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.submitBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {formErrors.message && (
                    <p role="alert" data-testid="comment-body-error" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                      {countCommentCharacters(message)>characterLimit || formErrors.message==='too_many_characters'
                        ? ui.count('characterLimitError',characterLimit)
                        : formErrors.message === 'too_long'
                        ? copy.errorMessageTooLong
                        : copy.errorMessageRequired}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div
                    role="alert"
                    data-testid="comment-submit-error"
                    className="flex items-start gap-2 rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                {submitSuccess && (
                  <div
                    role="status"
                    data-testid="comment-submit-success"
                    className="flex items-start gap-2 rounded-[12px] border border-emerald-500/40 bg-emerald-500/10 p-3 text-[13px] text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.submitSuccess}</span>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Middle & Bottom Blocks: Summary Reaction Breakdown Bar + Original CleanTestimonial Viewer */}
          <div className="space-y-5">
            {loadError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loadError}</span>
              </div>
            )}

            {reactionError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{reactionError}</span>
              </div>
            )}

            {deleteError && (
              <div
                role="alert"
                data-testid="comment-delete-error"
                className="flex items-center gap-2 rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{deleteError}</span>
              </div>
            )}

            {/* Original Summary & Reaction Breakdown Bar Card */}
            <div
              data-testid="comments-summary-bar"
              className="liquid-glass-card comments-liquid-glass-frame w-full rounded-[22px] px-5 py-4 sm:px-7"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-3 divide-x divide-[var(--border-line)] sm:flex sm:items-center sm:gap-7 sm:divide-x-0">
                  <div className="pr-3 sm:pr-0">
                    <p className="font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase sm:tracking-[0.16em]">
                      {copy.summaryCommentsLabel}
                    </p>
                    <p
                      data-testid="summary-comments-count"
                      className="font-ea-display mt-0.5 text-[20px] font-bold text-[var(--text-ink)] tabular-nums"
                    >
                      {summaryStats.commentsCount}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden h-8 w-px bg-[var(--border-line)] sm:block"
                  />

                  <div className="px-3 sm:px-0">
                    <p className="font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase sm:tracking-[0.16em]">
                      {copy.summaryRepliesLabel}
                    </p>
                    <p
                      data-testid="summary-replies-count"
                      className="font-ea-display mt-0.5 text-[20px] font-bold text-[var(--text-ink)] tabular-nums"
                    >
                      {summaryStats.repliesCount}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden h-8 w-px bg-[var(--border-line)] sm:block"
                  />

                  <div className="pl-3 sm:pl-0">
                    <p className="font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase sm:tracking-[0.16em]">
                      {copy.summaryReactionsLabel}
                    </p>
                    <p
                      data-testid="summary-reactions-count"
                      className="font-ea-display mt-0.5 text-[20px] font-bold text-[var(--text-ink)] tabular-nums"
                    >
                      {summaryStats.totalReactions}
                    </p>
                  </div>
                </div>

                <div className="w-full max-w-md lg:ml-auto">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
                      {copy.reactionBreakdownLabel}
                    </span>
                    <div className="font-ea-mono flex items-center gap-3.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="h-3.5 w-3.5 text-[#2b5b84] dark:text-[#60a5fa]" aria-hidden="true" />
                        <span>{summaryStats.like}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                        <span>{summaryStats.love}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <PartyPopper className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>{summaryStats.party}</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    {summaryStats.totalReactions > 0 && (
                      <>
                        {summaryStats.like > 0 && (
                          <div
                            style={{
                              width: `${(summaryStats.like / summaryStats.totalReactions) * 100}%`,
                            }}
                            className="h-full bg-[#2b5b84] dark:bg-[#60a5fa] transition-[width] duration-150"
                          />
                        )}
                        {summaryStats.love > 0 && (
                          <div
                            style={{
                              width: `${(summaryStats.love / summaryStats.totalReactions) * 100}%`,
                            }}
                            className="h-full bg-rose-500 transition-[width] duration-150"
                          />
                        )}
                        {summaryStats.party > 0 && (
                          <div
                            style={{
                              width: `${(summaryStats.party / summaryStats.totalReactions) * 100}%`,
                            }}
                            className="h-full bg-emerald-500 transition-[width] duration-150"
                          />
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="ea-public-discussion-stage" data-compose-open={Boolean(replyTarget)}>
            {isLoading ? (
              <div
                data-testid="comments-loading"
                className="liquid-glass-card comments-liquid-glass-frame flex min-h-[240px] items-center justify-center rounded-[26px] p-8 text-[var(--text-muted)]"
              >
                <div className="flex items-center gap-3 font-ea-mono text-[13px]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  <span>{copy.loadingLabel}</span>
                </div>
              </div>
            ) : (
              <div className="ea-public-discussion-feed">
                <CleanTestimonial
                  threads={threads}
                  activeId={activeThreadId}
                  onActiveIdChange={setActiveThreadId}
                  locale={localeTag}
                  labels={{
                    emptyTitle: copy.emptyTitle,
                    emptySubtitle: copy.emptySubtitle,
                    justNowLabel: copy.justNowLabel,
                    visitorRoleLabel: copy.visitorRoleLabel,
                    adminRoleLabel: copy.adminRoleLabel,
                    adminPinnedBadge: copy.adminPinnedBadge,
                    adminMenuLabel: copy.adminMenuLabel,
                    adminPinAction: copy.adminPinAction,
                    adminUnpinAction: copy.adminUnpinAction,
                    adminDeleteAction: copy.adminDeleteAction,
                    noRepliesYetLabel: copy.noRepliesYetLabel,
                    replyBtn: copy.replyBtn,
                    deleteBtn: copy.deleteBtn,
                    deleteConfirmTitle: copy.deleteConfirmTitle,
                    deleteConfirmCancel: copy.deleteConfirmCancel,
                    deleteConfirmAction: copy.deleteConfirmAction,
                    deletingBtn: copy.deletingBtn,
                    deletedTombstone: copy.deletedTombstone,
                    deletedReplyHint: copy.deletedReplyHint,
                  }}
                  renderReactions={renderReactionsForComment}
                  canDeleteComment={canDeleteCheck}
                  isAdminVerified={isAdminVerified}
                  pinningId={pinningId}
                  onAdminPinToggle={(item) => {
                    void handleAdminPinToggle(item);
                  }}
                  confirmDeleteId={confirmDeleteId}
                  deletingId={deletingId}
                  onRequestDelete={(item) => {
                    setDeleteError(null);
                    setConfirmDeleteId(item.id);
                  }}
                  onCancelDelete={() => setConfirmDeleteId(null)}
                  onConfirmDelete={(item) => {
                    void handleConfirmDelete(item);
                  }}
                  onToggleReply={(item) => {
                    setReplyError(null);
                    setReplyTarget((prev) =>
                      prev?.id === item.id ? null : item
                    );
                  }}
                  pauseAutoAdvance={
                    Boolean(replyTarget) ||
                    adminLoginOpen ||
                    Boolean(deletingId) ||
                    Boolean(pinningId)
                  }
                />

                {replyTarget && (
                  <div
                    className="ea-public-reply-overlay"
                    data-testid="persistent-reply-anchor"
                    data-reply-target-id={replyTarget.id}
                  >
                    <ReplyComposerPanel
                      key={replyTarget.id}
                      targetAuthor={replyTarget.authorName}
                      initialName={authorName}
                      isAdminVerified={isAdminVerified}
                      visitorAvatarUrl={visitorAvatarUrl}
                      isProcessingAvatar={isProcessingAvatar}
                      avatarError={avatarError}
                      onSelectAvatarFile={(file) => {
                        void handleAvatarFileSelect(file);
                      }}
                      onRemoveAvatar={handleRemoveAvatar}
                      copy={copy}
                      isSubmitting={isSubmittingReply}
                      errorText={replyError}
                      onCancel={() => {
                        setReplyTarget(null);
                        setReplyError(null);
                      }}
                      onSubmit={(replyAuthor, replyBody) =>
                        handleReplySubmit(replyTarget, replyAuthor, replyBody)
                      }
                    />
                  </div>
                )}
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

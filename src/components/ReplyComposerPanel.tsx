import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  AlertCircle,
  CornerDownRight,
  ImagePlus,
  Loader2,
  RefreshCw,
  Send,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import type { CommentsLocalePack } from '@/src/data/commentsTranslations';
import {
  COMMENT_MAX_LENGTH,
  getAuthorInitials,
  getInitialsHueClass,
  insertEmojiAtCursor,
  validateAvatarFile,
  validateCommentInput,
  type CommentValidationErrors,
} from '@/src/utils/comments';
import { RepliesSchemaMissingError } from '@/src/utils/supabaseComments';

const REPLY_EMOJIS = [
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
  '💬',
  '💯',
  '🫡',
  '⚡',
];

export interface ReplyComposerPanelProps {
  rootCommentId: string;
  replyToAuthor: string;
  initialAuthorName?: string;
  configured: boolean;
  copy: CommentsLocalePack;
  onCancel: () => void;
  onSubmitReply: (payload: {
    parentId: string;
    replyToAuthor: string;
    authorName: string;
    message: string;
    avatarFile: File | null;
  }) => Promise<void>;
}

export default function ReplyComposerPanel({
  rootCommentId,
  replyToAuthor,
  initialAuthorName = '',
  configured,
  copy,
  onCancel,
  onSubmitReply,
}: ReplyComposerPanelProps) {
  const [authorName, setAuthorName] = useState(initialAuthorName);
  const [message, setMessage] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [errors, setErrors] = useState<CommentValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);

  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (initialAuthorName.trim()) {
        textareaRef.current?.focus();
      } else {
        nameInputRef.current?.focus();
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [initialAuthorName, replyToAuthor]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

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
      setErrors((prev) => ({ ...prev, message: 'too_long' }));
      setEmojiOpen(false);
      return;
    }

    setMessage(result.value);
    if (errors.message) {
      setErrors((prev) => ({ ...prev, message: undefined }));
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

  const submitForm = async () => {
    if (isSubmitting) return;
    setSubmitError(null);

    const validation = validateCommentInput(authorName, message, COMMENT_MAX_LENGTH);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    if (!configured) {
      setSubmitError(copy.notConfiguredBanner);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitReply({
        parentId: rootCommentId,
        replyToAuthor,
        authorName,
        message,
        avatarFile,
      });
      setMessage('');
      setErrors({});
      handleRemovePhoto();
      selectionRef.current = { start: 0, end: 0 };
      onCancel();
    } catch (err) {
      if (err instanceof RepliesSchemaMissingError) {
        setSubmitError(copy.errorReplySchemaMissing);
      } else {
        setSubmitError(copy.errorSubmitFailed);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitForm();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      void submitForm();
    }
  };

  const initials = getAuthorInitials(authorName);
  const hueClass = getInitialsHueClass(authorName || 'Visitor');

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="reply-composer-form"
      className="mt-4 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-page)] p-4 shadow-[0_12px_30px_-20px_rgba(0,0,0,0.28)]"
    >
      {/* Reply target bar */}
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-line)] pb-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[12px]">
          <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span className="font-ea-mono shrink-0 whitespace-nowrap text-[10.5px] tracking-[0.06em] text-[var(--text-muted)] uppercase">
            {copy.replyingToLabel}
          </span>
          <span
            data-testid="reply-target-author"
            className="min-w-0 truncate font-semibold text-[var(--text-ink)]"
          >
            @{replyToAuthor}
          </span>
        </div>

        <button
          type="button"
          data-testid="reply-cancel-btn"
          onClick={onCancel}
          aria-label={copy.cancelReplyLabel}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[4px] border border-[var(--border-line)] px-2 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          <span>{copy.cancelReplyLabel}</span>
        </button>
      </div>

      {/* Author row + optional photo */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]">
            {avatarPreviewUrl ? (
              <img
                src={avatarPreviewUrl}
                alt={authorName || copy.photoLabel}
                className="h-full w-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className={`flex h-full w-full items-center justify-center font-ea-display text-xs font-bold select-none ${hueClass}`}
              >
                {initials}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <label htmlFor={`reply-name-${rootCommentId}`} className="sr-only">
              {copy.nameLabel}
            </label>
            <input
              ref={nameInputRef}
              id={`reply-name-${rootCommentId}`}
              data-testid="reply-name-input"
              type="text"
              required
              maxLength={80}
              value={authorName}
              onChange={(e) => {
                setAuthorName(e.target.value);
                if (errors.authorName) {
                  setErrors((prev) => ({ ...prev, authorName: undefined }));
                }
              }}
              placeholder={copy.namePlaceholder}
              className="font-ea-sans w-full border-b border-[var(--border-strong)] bg-transparent py-1.5 text-[14px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={fileInputRef}
            id={`reply-photo-${rootCommentId}`}
            data-testid="reply-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handlePhotoChange}
            className="sr-only"
          />
          <button
            type="button"
            data-testid="reply-photo-choose-btn"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 text-[11.5px] font-medium text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {avatarPreviewUrl ? (
              <>
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>{copy.replacePhotoBtn}</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-3 w-3" aria-hidden="true" />
                <span>{copy.choosePhotoBtn}</span>
              </>
            )}
          </button>

          {avatarPreviewUrl && (
            <button
              type="button"
              data-testid="reply-photo-remove-btn"
              onClick={handleRemovePhoto}
              aria-label={copy.removePhotoBtn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-line)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {errors.authorName && (
        <p role="alert" data-testid="reply-name-error" className="mt-1.5 text-[11.5px] font-medium text-[var(--accent)]">
          {errors.authorName === 'too_long' ? copy.errorNameTooLong : copy.errorNameRequired}
        </p>
      )}
      {avatarError && (
        <p role="alert" data-testid="reply-photo-error" className="mt-1.5 text-[11.5px] font-medium text-[var(--accent)]">
          {avatarError}
        </p>
      )}

      {/* Reply textarea + emoji trigger */}
      <div className="mt-3">
        <div className="relative">
          <label htmlFor={`reply-body-${rootCommentId}`} className="sr-only">
            {copy.commentLabel}
          </label>
          <textarea
            ref={textareaRef}
            id={`reply-body-${rootCommentId}`}
            data-testid="reply-body-input"
            required
            rows={3}
            maxLength={COMMENT_MAX_LENGTH}
            value={message}
            onSelect={syncSelection}
            onKeyUp={syncSelection}
            onClick={syncSelection}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              setMessage(e.target.value);
              selectionRef.current = {
                start: e.target.selectionStart ?? e.target.value.length,
                end: e.target.selectionEnd ?? e.target.value.length,
              };
              if (errors.message) {
                setErrors((prev) => ({ ...prev, message: undefined }));
              }
            }}
            placeholder={copy.replyPlaceholder}
            className="font-ea-sans w-full resize-y rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2.5 pr-11 pl-3 text-[14px] leading-[1.55] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
          />

          <div className="absolute top-2 right-2">
            <PopoverPrimitive.Root open={emojiOpen} onOpenChange={setEmojiOpen}>
              <PopoverPrimitive.Trigger asChild>
                <button
                  type="button"
                  data-testid="reply-emoji-trigger"
                  aria-label={copy.emojiPickerBtnLabel}
                  title={copy.emojiPickerBtnLabel}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    syncSelection();
                  }}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <Smile className="h-3.5 w-3.5" aria-hidden="true" />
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
                    {REPLY_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        data-testid={`reply-emoji-option-${emoji}`}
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
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {errors.message ? (
              <p role="alert" data-testid="reply-body-error" className="text-[11.5px] font-medium text-[var(--accent)]">
                {errors.message === 'too_long' ? copy.errorMessageTooLong : copy.errorMessageRequired}
              </p>
            ) : (
              <span className="font-ea-mono hidden text-[10.5px] text-[var(--text-muted)]/75 sm:inline">
                {copy.replyShortcutHint}
              </span>
            )}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span
              data-testid="reply-char-counter"
              className={`font-ea-mono text-[10.5px] tabular-nums ${
                message.length >= COMMENT_MAX_LENGTH
                  ? 'font-semibold text-[var(--accent)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {message.length} / {COMMENT_MAX_LENGTH}
            </span>

            <button
              type="submit"
              data-testid="reply-submit-btn"
              disabled={isSubmitting}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] bg-[var(--text-ink)] px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.1em] text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{copy.sendingReplyBtn}</span>
                </>
              ) : (
                <>
                  <Send className="h-3 w-3" aria-hidden="true" />
                  <span>{copy.sendReplyBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          data-testid="reply-submit-error"
          className="mt-3 flex items-start gap-2 rounded-[4px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-2.5 text-[12px] text-[var(--rx-active-ink,var(--accent))]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}
    </form>
  );
}

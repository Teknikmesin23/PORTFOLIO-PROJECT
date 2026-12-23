import {getCommentUi} from '@/src/data/commentUiTranslations';
import {useLocale} from '@/src/context/PreferencesContext';
import {useTypewriterPlaceholder} from '@/src/utils/useTypewriterPlaceholder';
import { lazy, Suspense, useRef, useState, type FormEvent } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Loader2, Send, Smile, X } from 'lucide-react';
import {
  AdminAuthorName,
  AdminAvatar,
  AdminRoleBadge,
} from '@/src/components/ui/AdminIdentityBadge';
import { VisitorAvatarButton } from '@/src/components/ui/VisitorAvatarPicker';

const IosEmojiPicker = lazy(() => import('@/src/components/ui/IosEmojiPicker'));
import type { CommentsLocalePack } from '@/src/data/commentsTranslations';
import {
  ADMIN_DISPLAY_NAME,
  COMMENT_MAX_LENGTH,
  COMMENT_MAX_CHARACTERS,
  STAFF_COMMENT_MAX_CHARACTERS,
  countCommentCharacters,
  limitCommentCharacters,
  insertEmojiAtCursor,
  validateCommentInput,
  type CommentValidationErrors,
} from '@/src/utils/comments';

interface ReplyComposerPanelProps {
  targetAuthor: string;
  initialName: string;
  isAdminVerified?: boolean;
  visitorAvatarUrl?: string | null;
  isProcessingAvatar?: boolean;
  avatarError?: string | null;
  onSelectAvatarFile?: (file: File) => void;
  onRemoveAvatar?: () => void;
  copy: CommentsLocalePack;
  isSubmitting: boolean;
  errorText: string | null;
  onCancel: () => void;
  onSubmit: (authorName: string, message: string) => Promise<boolean>;
}

export default function ReplyComposerPanel({
  targetAuthor,
  initialName,
  isAdminVerified = false,
  visitorAvatarUrl = null,
  isProcessingAvatar = false,
  avatarError = null,
  onSelectAvatarFile,
  onRemoveAvatar,
  copy,
  isSubmitting,
  errorText,
  onCancel,
  onSubmit,
}: ReplyComposerPanelProps) {
  const {language}=useLocale();
  const ui=getCommentUi(language);
  const characterLimit=isAdminVerified?STAFF_COMMENT_MAX_CHARACTERS:COMMENT_MAX_CHARACTERS;
  const [name, setName] = useState(initialName);
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<CommentValidationErrors>({});
  const [emojiOpen, setEmojiOpen] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  useTypewriterPlaceholder(bodyRef,copy.replyPlaceholder,!body&&!isSubmitting);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });

  const syncSelection = () => {
    const el = bodyRef.current;
    if (!el) return;
    selectionRef.current = {
      start: el.selectionStart ?? body.length,
      end: el.selectionEnd ?? body.length,
    };
  };

  const handleEmoji = (emoji: string) => {
    const el = bodyRef.current;
    const start = el ? (el.selectionStart ?? selectionRef.current.start) : selectionRef.current.start;
    const end = el ? (el.selectionEnd ?? selectionRef.current.end) : selectionRef.current.end;
    const result = insertEmojiAtCursor(body, emoji, start, end, COMMENT_MAX_LENGTH);

    if (result.truncated) {
      setErrors((prev) => ({ ...prev, message: 'too_long' }));
      setEmojiOpen(false);
      return;
    }

    const limited=limitCommentCharacters(result.value,body,characterLimit);
    setBody(limited);
    if (errors.message) {
      setErrors((prev) => ({ ...prev, message: undefined }));
    }
    selectionRef.current = { start: Math.min(result.caretPos,limited.length), end: Math.min(result.caretPos,limited.length) };
    setEmojiOpen(false);

    window.requestAnimationFrame(() => {
      const target = bodyRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(Math.min(result.caretPos,limited.length), Math.min(result.caretPos,limited.length));
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const effectiveName = isAdminVerified ? ADMIN_DISPLAY_NAME : name;
    const validation = validateCommentInput(effectiveName, body, COMMENT_MAX_LENGTH,characterLimit);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    const ok = await onSubmit(effectiveName, body);
    if (ok) {
      setBody('');
      setErrors({});
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="reply-composer-form"
      className="liquid-glass-card mt-3 overflow-hidden rounded-[20px]"
    >
      {/* macOS / iOS sheet reply bar */}
      <div className="liquid-glass-chrome flex items-center justify-between gap-2 px-4 py-2.5">
        <p className="font-ea-sans truncate text-[12px] font-medium text-[var(--text-ink)]">
          {copy.replyingToPrefix}{' '}
          <span className="font-semibold text-[var(--accent)]">@{targetAuthor}</span>
        </p>
        <button
          type="button"
          onClick={onCancel}
          aria-label={copy.cancelBtn}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-ink)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-3 p-4">
        {isAdminVerified ? (
          <div
            data-testid="reply-admin-identity"
            className="flex flex-wrap items-center gap-2.5 rounded-[12px] border border-[#f59e0b]/40 bg-gradient-to-r from-[#ff4829]/8 via-[#f59e0b]/8 to-transparent px-3 py-2"
          >
            <AdminAvatar sizeClass="h-8 w-8" alt={ADMIN_DISPLAY_NAME} />
            <AdminAuthorName name={ADMIN_DISPLAY_NAME} className="text-[13px]" />
            <AdminRoleBadge label={copy.adminRoleLabel} compact />
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3">
              {onSelectAvatarFile && (
                <VisitorAvatarButton
                  size="sm"
                  authorName={name}
                  avatarUrl={visitorAvatarUrl}
                  isProcessing={isProcessingAvatar}
                  ariaLabel={copy.avatarUploadBtnAria}
                  removeAriaLabel={copy.avatarRemoveAria}
                  showCornerRemove
                  buttonTestId="reply-avatar-btn"
                  previewTestId="reply-avatar-preview"
                  removeTestId="reply-avatar-remove-btn"
                  inputTestId="reply-avatar-input"
                  onSelectFile={onSelectAvatarFile}
                  onRemove={onRemoveAvatar}
                />
              )}
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  data-testid="reply-name-input"
                  maxLength={80}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.authorName) {
                      setErrors((prev) => ({ ...prev, authorName: undefined }));
                    }
                  }}
                  placeholder={copy.namePlaceholder}
                  aria-label={copy.nameLabel}
                  className="liquid-glass-well font-ea-sans w-full rounded-[12px] px-3.5 py-2 text-[13.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent)]/15 focus:outline-none"
                />
              </div>
            </div>
            {errors.authorName && (
              <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-[var(--accent)]">
                {errors.authorName === 'too_long'
                  ? copy.errorNameTooLong
                  : copy.errorNameRequired}
              </p>
            )}
            {avatarError && (
              <p
                role="alert"
                data-testid="reply-avatar-error"
                className="mt-1.5 text-[11.5px] font-medium text-[var(--accent)]"
              >
                {avatarError}
              </p>
            )}
          </div>
        )}

        <div className="liquid-glass-well overflow-hidden rounded-[14px] transition-[border-color,box-shadow] duration-150 focus-within:border-[var(--accent)] focus-within:ring-[3px] focus-within:ring-[var(--accent)]/15">
          <textarea
            ref={bodyRef}
            data-testid="reply-body-input"
            rows={2}
            maxLength={COMMENT_MAX_LENGTH}
            value={body}
            onSelect={syncSelection}
            onKeyUp={syncSelection}
            onClick={syncSelection}
            onChange={(e) => {
              const value=(e.nativeEvent as InputEvent).isComposing?e.target.value:limitCommentCharacters(e.target.value,body,characterLimit);
              setBody(value);
              selectionRef.current = {
                start: Math.min(e.target.selectionStart ?? value.length,value.length),
                end: Math.min(e.target.selectionEnd ?? value.length,value.length),
              };
              if (errors.message) {
                setErrors((prev) => ({ ...prev, message: undefined }));
              }
            }}
            onCompositionEnd={e=>setBody(limitCommentCharacters(e.currentTarget.value,'',characterLimit))}
            placeholder={copy.replyPlaceholder}
            aria-label={copy.replyPlaceholder}
            className="font-ea-sans w-full resize-none bg-transparent px-3.5 pt-2.5 pb-1.5 text-[14px] leading-[1.55] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-line)]/70 bg-[var(--bg-muted)]/35 px-3 py-2">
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
                  className="liquid-glass-pill-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium text-[var(--text-ink)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <Smile className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>{ui.t('emoji')}</span>
                </button>
              </PopoverPrimitive.Trigger>
              <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                  side="bottom"
                  align="start"
                  sideOffset={8}
                  collisionPadding={{ top: 96, bottom: 16, left: 12, right: 12 }}
                  className="z-[90] rounded-[18px] border border-[var(--border-line)] bg-[var(--bg-elevated)]/95 p-1.5 text-[var(--text-ink)] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.34)] backdrop-blur-md"
                >
                  <Suspense fallback={<div className="flex h-[340px] w-[min(352px,calc(100vw-24px))] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" /></div>}>
                    <IosEmojiPicker
                      onSelectEmoji={handleEmoji}
                      searchPlaceholder={copy.emojiSearchPlaceholder}
                      height={340}
                    />
                  </Suspense>
                </PopoverPrimitive.Content>
              </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <span data-testid="reply-char-counter" className={`font-ea-mono text-[11px] tabular-nums ${countCommentCharacters(body)>characterLimit?'text-[var(--accent)]':'text-[var(--text-muted)]'}`}>{countCommentCharacters(body)} / {characterLimit} {ui.t('characters')}</span>
              <button
                type="button"
                onClick={onCancel}
                className="liquid-glass-pill-btn rounded-full px-3.5 py-1.5 text-[11.5px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)]"
              >
                {copy.cancelBtn}
              </button>
              <button
                type="submit"
                data-testid="reply-submit-btn"
                disabled={isSubmitting || countCommentCharacters(body)>characterLimit}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--text-ink)] px-4 py-1.5 text-[11.5px] font-semibold text-[var(--bg-page)] transition-colors duration-150 hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{copy.sendReplyBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {errors.message && (
          <p role="alert" className="text-[11.5px] font-medium text-[var(--accent)]">
            {errors.message==='too_many_characters'||countCommentCharacters(body)>characterLimit
              ? ui.count('characterLimitError',characterLimit)
              : errors.message === 'too_long'
              ? copy.errorMessageTooLong
              : copy.errorMessageRequired}
          </p>
        )}

        {errorText && (
          <p role="alert" className="text-[12px] font-medium text-[var(--accent)]">
            {errorText}
          </p>
        )}
      </div>
    </form>
  );
}

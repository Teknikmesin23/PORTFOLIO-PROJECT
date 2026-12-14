import { useRef, type ChangeEvent } from 'react';
import { Camera, Loader2, X } from 'lucide-react';
import {
  ALLOWED_AVATAR_MIME_TYPES,
  getAuthorInitials,
  getInitialsHueClass,
} from '@/src/utils/comments';

export interface VisitorAvatarButtonProps {
  authorName: string;
  avatarUrl: string | null;
  isProcessing?: boolean;
  size?: 'md' | 'sm';
  ariaLabel: string;
  removeAriaLabel?: string;
  showCornerRemove?: boolean;
  buttonTestId?: string;
  previewTestId?: string;
  removeTestId?: string;
  inputTestId?: string;
  externalTrigger?: () => void;
  onSelectFile?: (file: File) => void;
  onRemove?: () => void;
}

export const AVATAR_ACCEPT_ATTRIBUTE = ALLOWED_AVATAR_MIME_TYPES.join(',');

export function VisitorAvatarButton({
  authorName,
  avatarUrl,
  isProcessing = false,
  size = 'md',
  ariaLabel,
  removeAriaLabel,
  showCornerRemove = false,
  buttonTestId,
  previewTestId,
  removeTestId,
  inputTestId,
  externalTrigger,
  onSelectFile,
  onRemove,
}: VisitorAvatarButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const initials = getAuthorInitials(authorName);
  const hueClass = getInitialsHueClass(authorName || 'Visitor');
  const outerSizeClass = size === 'sm' ? 'h-10 w-10' : 'h-[52px] w-[52px]';
  const initialsTextClass = size === 'sm' ? 'text-[13px]' : 'text-[15px]';
  const badgeClass =
    size === 'sm'
      ? '-right-0.5 -bottom-0.5 h-[18px] w-[18px]'
      : '-right-0.5 -bottom-0.5 h-[20px] w-[20px]';
  const iconSizeClass = 'h-2.5 w-2.5';

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file && onSelectFile) {
      onSelectFile(file);
    }
  };

  return (
    <div className="relative inline-flex shrink-0">
      {!externalTrigger && (
        <input
          ref={inputRef}
          type="file"
          accept={AVATAR_ACCEPT_ATTRIBUTE}
          data-testid={inputTestId}
          onChange={handleFileChange}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
      )}

      <button
        type="button"
        data-testid={buttonTestId}
        aria-label={ariaLabel}
        title={ariaLabel}
        disabled={isProcessing}
        onClick={() => (externalTrigger ? externalTrigger() : inputRef.current?.click())}
        className={`group relative ${outerSizeClass} cursor-pointer rounded-full transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] disabled:cursor-wait disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]`}
      >
        <span
          data-testid={previewTestId}
          className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full border font-ea-display font-bold shadow-xs select-none transition-colors ${initialsTextClass} ${
            avatarUrl
              ? 'border-[var(--accent)]/45 bg-[var(--bg-page)]'
              : hueClass
          }`}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={authorName.trim() || ariaLabel}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{initials}</span>
          )}
        </span>

        <span
          aria-hidden="true"
          className={`absolute ${badgeClass} inline-flex items-center justify-center rounded-full border-[1.5px] border-[var(--bg-surface)] bg-[var(--bg-elevated)] text-[var(--text-ink)] shadow-sm transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white`}
        >
          {isProcessing ? (
            <Loader2 className={`${iconSizeClass} animate-spin`} />
          ) : (
            <Camera className={iconSizeClass} />
          )}
        </span>
      </button>

      {showCornerRemove && avatarUrl && onRemove && !isProcessing && (
        <button
          type="button"
          data-testid={removeTestId}
          aria-label={removeAriaLabel}
          title={removeAriaLabel}
          onClick={onRemove}
          className="absolute -top-1 -right-1 inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-xs transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <X className="h-2.5 w-2.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

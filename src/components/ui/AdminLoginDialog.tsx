import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, X } from 'lucide-react';
import type { CommentsLocalePack } from '@/src/data/commentsTranslations';
import { signInAsVerifiedAdmin } from '@/src/utils/supabaseComments';

interface AdminLoginDialogProps {
  isOpen: boolean;
  copy: CommentsLocalePack;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdminLoginDialog({
  isOpen,
  copy,
  onClose,
  onSuccess,
}: AdminLoginDialogProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPassword('');
      setShowPassword(false);
      setErrorText(null);
      setSubmitting(false);
      return;
    }

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setPassword('');
    setShowPassword(false);
    setErrorText(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    if (!password) {
      setErrorText(copy.adminErrorWrongPassword);
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrorText(null);

    try {
      const outcome = await signInAsVerifiedAdmin(password);
      if (outcome.ok) {
        setPassword('');
        setShowPassword(false);
        onSuccess();
        onClose();
        return;
      }

      if (outcome.code === 'not_configured') {
        setErrorText(copy.adminErrorNotConfigured);
      } else if (outcome.code === 'not_authorized') {
        setErrorText(copy.adminErrorNotAuthorized);
      } else {
        setErrorText(copy.adminErrorWrongPassword);
      }
    } catch {
      setErrorText(copy.adminErrorWrongPassword);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-dialog-title"
      data-testid="admin-login-dialog"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-[20px] border border-[var(--border-line)] bg-[var(--bg-elevated)] text-[var(--text-ink)] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-line)] bg-[var(--bg-muted)]/60 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#f59e0b]/40 bg-[var(--accent-soft)] text-[var(--accent)]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <h2
              id="admin-login-dialog-title"
              className="font-ea-sans text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-ink)]"
            >
              {copy.adminDialogTitle}
            </h2>
          </div>

          <button
            type="button"
            data-testid="admin-dialog-close-btn"
            onClick={handleClose}
            aria-label={copy.adminCloseBtn}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="font-ea-sans text-[13px] leading-[1.5] text-[var(--text-muted)]">
            {copy.adminDialogSubtitle}
          </p>

          <div>
            <label
              htmlFor="admin-password-input"
              className="font-ea-sans block text-[12px] font-medium text-[var(--text-muted)]"
            >
              {copy.adminPasswordLabel}
            </label>
            <div className="relative mt-1.5 flex items-center">
              <input
                ref={inputRef}
                id="admin-password-input"
                data-testid="admin-password-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorText) setErrorText(null);
                }}
                placeholder={copy.adminPasswordPlaceholder}
                className="font-ea-sans w-full rounded-[13px] border border-[var(--border-line)] bg-[var(--bg-page)]/80 py-2.5 pr-11 pl-3.5 text-[14.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 transition-all focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent)]/15 focus:outline-none"
              />
              <button
                type="button"
                data-testid="admin-toggle-password-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? copy.adminHidePasswordLabel
                    : copy.adminShowPasswordLabel
                }
                aria-pressed={showPassword}
                className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorText && (
            <div
              role="alert"
              data-testid="admin-login-error"
              className="flex items-start gap-2 rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[12.5px] text-[var(--rx-active-ink,var(--accent))]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorText}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2 text-[12.5px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-ink)]"
            >
              {copy.adminCloseBtn}
            </button>
            <button
              type="submit"
              data-testid="admin-login-submit-btn"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--text-ink)] px-5 py-2 text-[12.5px] font-semibold text-[var(--bg-page)] transition-all hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {submitting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting ? copy.adminLoggingInBtn : copy.adminLoginBtn}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import {
  ADMIN_AVATAR_URL,
  ADMIN_DISPLAY_NAME,
  ADMIN_ROLE_LABEL,
} from '@/src/utils/comments';

export function AdminAvatar({
  sizeClass = 'h-11 w-11',
  alt = ADMIN_DISPLAY_NAME,
}: {
  sizeClass?: string;
  alt?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      data-testid="admin-verified-avatar"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full p-[1.5px] bg-gradient-to-br from-[#ff4829] via-[#f59e0b] to-[#fb7185] shadow-[0_0_16px_-3px_rgba(255,72,41,0.45),0_0_10px_-4px_rgba(245,158,11,0.38)] ${sizeClass}`}
    >
      <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--bg-surface)] p-[1.5px]">
        <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full ring-1 ring-[#f59e0b]/45 bg-[#faf8f4]">
          {imgFailed ? (
            <span
              aria-hidden="true"
              className="font-ea-display text-[11px] font-black tracking-tight text-[#c93318] select-none"
            >
              DZ
            </span>
          ) : (
            <img
              src={ADMIN_AVATAR_URL}
              alt={alt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain object-center p-[2px]"
            />
          )}
        </span>
      </span>
    </span>
  );
}

export function AdminAuthorName({
  name = ADMIN_DISPLAY_NAME,
  className = '',
}: {
  name?: string;
  className?: string;
}) {
  return (
    <span
      data-testid="admin-shimmer-name"
      className={`ea-admin-shimmer-text inline-block font-bold tracking-[-0.01em] ${className}`}
    >
      {name}
    </span>
  );
}

export function AdminRoleBadge({
  label = ADMIN_ROLE_LABEL,
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <span
      data-testid="admin-role-badge"
      className={`font-ea-mono inline-flex shrink-0 items-center gap-1 rounded-full border border-[#168af4]/55 bg-gradient-to-r from-[#168af4]/15 via-[#38bdf8]/15 to-[#168af4]/10 font-bold tracking-[0.1em] text-[#075eb9] uppercase shadow-[0_2px_10px_-4px_rgba(22,138,244,0.45)] dark:border-[#60a5fa]/55 dark:text-[#bfdbfe] ${
        compact ? 'px-2 py-0.5 text-[9.5px]' : 'px-2.5 py-0.5 text-[10px]'
      }`}
    >
      <BadgeCheck
        className={compact ? 'h-2.5 w-2.5 text-[#168af4] dark:text-[#60a5fa]' : 'h-3 w-3 text-[#168af4] dark:text-[#60a5fa]'}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

/** The same visible status chip in every public-comment surface. */
export function CommentRoleBadge({isAdmin,isModerator,isDeleted,adminLabel=ADMIN_ROLE_LABEL,visitorLabel='Visitor'}:{isAdmin?:boolean;isModerator?:boolean;isDeleted?:boolean;adminLabel?:string;visitorLabel?:string}) {
 if(isDeleted)return null;
 if(isAdmin)return <AdminRoleBadge label={adminLabel} compact/>;
 if(isModerator)return <span data-testid="moderator-role-badge" className="font-ea-mono inline-flex shrink-0 items-center gap-1 rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-red-700 dark:text-red-300"><BadgeCheck size={11} aria-hidden="true"/>Moderator</span>;
 return <span data-testid="visitor-role-badge" className="font-ea-mono inline-flex shrink-0 items-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)]/80 px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase">{visitorLabel}</span>;
}

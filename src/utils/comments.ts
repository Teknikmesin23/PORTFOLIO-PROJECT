export const COMMENT_MAX_LENGTH = 4000;
export const COMMENT_MAX_WORDS = 150;
export const STAFF_COMMENT_MAX_WORDS = 300;
/** Word ends preserve exact punctuation, spelling and original content. */
function commentWordEnds(value:string):number[]{
  const ends:number[]=[];
  const segmenter=typeof Intl.Segmenter==='function'&&/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(value)?new Intl.Segmenter(undefined,{granularity:'word'}):null;
  for(const match of value.matchAll(/\S+/gu)){
    const part=match[0],offset=match.index!;
    if(segmenter&&/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(part)){
      const words=Array.from(segmenter.segment(part)).filter(x=>x.isWordLike);
      if(words.length){words.forEach(word=>ends.push(offset+word.index+word.segment.length));continue;}
    }
    ends.push(offset+part.length);
  }
  return ends;
}
export function countCommentWords(value:string):number{return commentWordEnds(value).length;}
/** Clip excessive pasted words without deleting valid text already present around an insertion. */
export function limitCommentWords(next:string,previous='',maxWords=COMMENT_MAX_WORDS):string{
  const ends=commentWordEnds(next);
  if(ends.length<=maxWords)return next;
  if(previous&&countCommentWords(previous)<=maxWords){
    let start=0;while(start<previous.length&&start<next.length&&previous[start]===next[start])start++;
    let suffix=0;while(suffix<previous.length-start&&suffix<next.length-start&&previous[previous.length-1-suffix]===next[next.length-1-suffix])suffix++;
    if(suffix>0){
      if(countCommentWords(previous)>=maxWords && start+suffix===previous.length)return previous;
      const prefix=next.slice(0,start),tail=next.slice(next.length-suffix),added=Array.from(next.slice(start,next.length-suffix));
      let lo=0,hi=added.length;
      while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(countCommentWords(prefix+added.slice(0,mid).join('')+tail )<=maxWords)lo=mid;else hi=mid-1;}
      const candidate=prefix+added.slice(0,lo).join('')+tail;
      if(countCommentWords(candidate )<=maxWords)return candidate;
    }
  }
  return next.slice(0,ends[maxWords-1]);
}
export const AUTHOR_NAME_MAX_LENGTH = 80;
export const DELETE_WINDOW_MS = 30_000;
export const AVATAR_MAX_FILE_BYTES = 5 * 1024 * 1024;
export const AVATAR_TARGET_PX = 192;
export const AVATAR_DATA_URL_MAX_LENGTH = 90_000;
export const ALLOWED_AVATAR_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const ADMIN_DISPLAY_NAME = 'Developer Project';
export const ADMIN_ROLE_LABEL = 'ADMIN';
export const ADMIN_AVATAR_URL =
  'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';

export const REACTION_KEYS = ['like', 'love', 'party'] as const;
export type ReactionKey = (typeof REACTION_KEYS)[number];

export type ReactionCounts = Record<ReactionKey, number>;

export interface VisitorComment {
  id: string;
  parentId: string | null;
  replyToAuthor: string | null;
  replyTargetId?: string | null;
  isDeleted: boolean;
  isAdmin: boolean;
  isModerator?: boolean;
  isPinned: boolean;
  pinnedAt: string | null;
  authorName: string;
  message: string;
  avatarUrl: string | null;
  reactions: ReactionCounts;
  createdAt: string;
}

export interface CommentRow {
  id: string;
  parent_id?: string | null;
  reply_to_author?: string | null;
  reply_target_id?: string | null;
  is_deleted?: boolean | null;
  is_admin?: boolean | null;
  is_moderator?: boolean | null;
  is_pinned?: boolean | null;
  pinned_at?: string | null;
  author_name: string;
  message: string;
  avatar_url: string | null;
  reactions?: Partial<Record<string, number>> | null;
  created_at: string;
}

export interface CommentThread {
  root: VisitorComment;
  replies: VisitorComment[];
}

export interface CommentValidationErrors {
  authorName?: 'required' | 'too_long';
  message?: 'required' | 'too_long' | 'too_many_words';
}

export interface CommentOwnershipRecord {
  profileId: string;
  ownerToken: string;
  createdAtMs: number;
}

export type CommentOwnershipMap = Record<string, CommentOwnershipRecord>;

export const VIEWER_REACTIONS_STORAGE_KEY = 'andz-comment-reactions-v1';
export const VISITOR_PROFILE_STORAGE_KEY = 'andz-visitor-profile-id-v1';
export const VISITOR_AVATAR_STORAGE_KEY = 'andz-visitor-avatar-v1';
export const COMMENT_OWNERSHIP_STORAGE_KEY = 'andz-comment-ownership-v1';
export const PRESENCE_TABS_STORAGE_KEY = 'andz-presence-tabs-v1';

export type AvatarValidationError = 'invalid_type' | 'too_large' | 'process_failed';

// Custom crisp inline SVG sticker catalog tokenized cleanly inside plain comment text
export const COMMENT_STICKER_IDS = [
  'rocket',
  'gears',
  'thumbs',
  'clap',
  'coffee',
  'sparkle',
  'drafting',
  'bulb',
] as const;

export type CommentStickerId = (typeof COMMENT_STICKER_IDS)[number];

export type MessageSegment =
  | { type: 'text'; value: string }
  | { type: 'sticker'; id: CommentStickerId };

export interface DailyVisitEntry {
  date: string; // YYYY-MM-DD (UTC)
  count: number;
}

export interface VisitorLocationAggregate {
  country: string;
  city: string;
  count: number;
}

export interface VisitorStatsSnapshot {
  activeCount: number;
  totalVisits: number;
  dailyVisits: DailyVisitEntry[];
  locations: VisitorLocationAggregate[];
  serverNow: string;
  todayUtc: string;
}

export interface HeatmapCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const STICKER_TOKEN_PATTERN = /\[\[sticker:([a-z0-9_-]+)\]\]/gi;

/**
 * Generates up to 2 uppercase initials from any Latin, Cyrillic, or CJK visitor name.
 */
export function getAuthorInitials(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '?';

  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 1) {
    const chars = Array.from(parts[0]);
    return chars.slice(0, 2).join('').toUpperCase();
  }

  const first = Array.from(parts[0])[0] ?? '';
  const last = Array.from(parts[parts.length - 1])[0] ?? '';
  return `${first}${last}`.toUpperCase();
}

/**
 * Deterministic accent tint index derived from the author name for fallback initials avatars.
 */
export function getInitialsHueClass(name: string): string {
  const palette = [
    'bg-[#ff4829]/15 text-[#b52c14] dark:bg-[#ff5c3d]/22 dark:text-[#ff9c87] border-[#ff4829]/30',
    'bg-[#2b5b84]/14 text-[#1d4568] dark:bg-[#60a5fa]/18 dark:text-[#93c5fd] border-[#2b5b84]/30',
    'bg-[#2f6f4e]/14 text-[#1e5237] dark:bg-[#4ade80]/18 dark:text-[#86efac] border-[#2f6f4e]/30',
    'bg-[#7c4d2b]/14 text-[#5b361a] dark:bg-[#f59e0b]/18 dark:text-[#fcd34d] border-[#7c4d2b]/30',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return palette[hash % palette.length];
}

/**
 * Validates comment form inputs while preserving exact visitor whitespace/newlines in the message.
 */
export function validateCommentInput(
  authorName: string,
  message: string,
  maxLength = COMMENT_MAX_LENGTH,
  maxWords = COMMENT_MAX_WORDS
): CommentValidationErrors {
  const errors: CommentValidationErrors = {};
  const trimmedName = authorName.trim();
  if (!trimmedName) {
    errors.authorName = 'required';
  } else if (Array.from(trimmedName).length > AUTHOR_NAME_MAX_LENGTH) {
    errors.authorName = 'too_long';
  }

  if (!message.trim()) {
    errors.message = 'required';
  } else if (countCommentWords(message) > maxWords) {
    errors.message = 'too_many_words';
  } else if (message.length > maxLength) {
    errors.message = 'too_long';
  }

  return errors;
}

/**
 * Inserts an emoji cleanly at the active caret or replaces the highlighted selection.
 * Enforces the maxLength cap cleanly so emojis are never partially sliced.
 */
export function insertEmojiAtCursor(
  text: string,
  emoji: string,
  selectionStart: number | null | undefined,
  selectionEnd: number | null | undefined,
  maxLength = COMMENT_MAX_LENGTH
): { value: string; caretPos: number; truncated: boolean } {
  const safeStart = Math.max(
    0,
    Math.min(text.length, selectionStart ?? text.length)
  );
  const safeEnd = Math.max(
    safeStart,
    Math.min(text.length, selectionEnd ?? safeStart)
  );

  const before = text.slice(0, safeStart);
  const after = text.slice(safeEnd);
  const candidate = `${before}${emoji}${after}`;

  if (candidate.length > maxLength) {
    return {
      value: text,
      caretPos: safeEnd,
      truncated: true,
    };
  }

  return {
    value: candidate,
    caretPos: safeStart + emoji.length,
    truncated: false,
  };
}

export function formatStickerToken(id: CommentStickerId): string {
  return `[[sticker:${id}]]`;
}

export function appendStickerToken(
  text: string,
  stickerId: CommentStickerId,
  selectionStart: number | null | undefined,
  selectionEnd: number | null | undefined,
  maxLength = COMMENT_MAX_LENGTH
): { value: string; caretPos: number; truncated: boolean } {
  const token = formatStickerToken(stickerId);
  const safeStart = Math.max(
    0,
    Math.min(text.length, selectionStart ?? text.length)
  );
  const needsLeadingSpace =
    safeStart > 0 && !/\s$/.test(text.slice(0, safeStart));
  const insertion = `${needsLeadingSpace ? ' ' : ''}${token} `;
  return insertEmojiAtCursor(text, insertion, selectionStart, selectionEnd, maxLength);
}

export function parseMessageSegments(message: string): MessageSegment[] {
  if (!message) return [];
  const validSet = new Set<string>(COMMENT_STICKER_IDS);
  const segments: MessageSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const matcher = new RegExp(STICKER_TOKEN_PATTERN.source, 'gi');

  while ((match = matcher.exec(message)) !== null) {
    const rawId = match[1]?.toLowerCase() ?? '';
    if (!validSet.has(rawId)) {
      continue;
    }
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: message.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'sticker', id: rawId as CommentStickerId });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < message.length) {
    segments.push({ type: 'text', value: message.slice(lastIndex) });
  }

  return segments;
}

const SAFE_DATA_IMAGE_PATTERN =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeAvatarUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (
    SAFE_DATA_IMAGE_PATTERN.test(trimmed) &&
    trimmed.length <= AVATAR_DATA_URL_MAX_LENGTH
  ) {
    return trimmed;
  }
  return null;
}

export function validateAvatarFile(file: {
  type?: string;
  size?: number;
  name?: string;
}): Exclude<AvatarValidationError, 'process_failed'> | null {
  const mime = String(file.type ?? '').trim().toLowerCase();
  const extMatch = String(file.name ?? '')
    .trim()
    .toLowerCase()
    .match(/\.([a-z0-9]+)$/);
  const ext = extMatch?.[1] ?? '';
  const allowedExts = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
  const isAllowedMime = (ALLOWED_AVATAR_MIME_TYPES as readonly string[]).includes(mime);

  if (!isAllowedMime && !(mime === '' && allowedExts.has(ext))) {
    return 'invalid_type';
  }

  if (typeof file.size !== 'number' || !Number.isFinite(file.size) || file.size <= 0) {
    return 'invalid_type';
  }

  if (file.size > AVATAR_MAX_FILE_BYTES) {
    return 'too_large';
  }

  return null;
}

export function loadVisitorAvatar(storage?: Storage): string | null {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const raw = store?.getItem(VISITOR_AVATAR_STORAGE_KEY);
    return sanitizeAvatarUrl(raw);
  } catch {
    return null;
  }
}

export function saveVisitorAvatar(
  avatarUrl: string | null,
  storage?: Storage
): string | null {
  const safe = sanitizeAvatarUrl(avatarUrl);
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return safe;
    if (safe) {
      store.setItem(VISITOR_AVATAR_STORAGE_KEY, safe);
    } else {
      store.removeItem(VISITOR_AVATAR_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode restrictions
  }
  return safe;
}

function encodeCanvasToAvatarDataUrl(
  canvas: HTMLCanvasElement,
  mime: 'image/webp' | 'image/jpeg',
  quality: number
): string | null {
  try {
    const url = canvas.toDataURL(mime, quality);
    if (!url.startsWith(`data:${mime};base64,`)) return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * Center-crops and compresses any chosen visitor image file into a crisp square portrait
 * data URL (<= AVATAR_DATA_URL_MAX_LENGTH) suitable for instant preview and Storage upload.
 */
export async function processAvatarImageFile(file: File): Promise<string> {
  const fileErr = validateAvatarFile(file);
  if (fileErr) {
    throw new Error(fileErr);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('process_failed'));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      throw new Error('process_failed');
    }

    const cropSize = Math.min(width, height);
    const sx = Math.max(0, Math.floor((width - cropSize) / 2));
    const sy = Math.max(0, Math.floor((height - cropSize) / 2));

    for (const targetPx of [AVATAR_TARGET_PX, 128, 96]) {
      const canvas = document.createElement('canvas');
      canvas.width = targetPx;
      canvas.height = targetPx;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('process_failed');
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, targetPx, targetPx);

      for (const quality of [0.85, 0.72, 0.56]) {
        const webp = encodeCanvasToAvatarDataUrl(canvas, 'image/webp', quality);
        if (webp && webp.length <= AVATAR_DATA_URL_MAX_LENGTH) {
          return webp;
        }
        const jpeg = encodeCanvasToAvatarDataUrl(canvas, 'image/jpeg', quality);
        if (jpeg && jpeg.length <= AVATAR_DATA_URL_MAX_LENGTH) {
          return jpeg;
        }
      }
    }

    throw new Error('process_failed');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function normalizeReactions(
  raw: Partial<Record<string, number>> | null | undefined
): ReactionCounts {
  return {
    like: Math.max(0, Math.floor(Number(raw?.like ?? 0) || 0)),
    love: Math.max(0, Math.floor(Number(raw?.love ?? 0) || 0)),
    party: Math.max(0, Math.floor(Number(raw?.party ?? 0) || 0)),
  };
}

export function normalizeCommentRecord(row: CommentRow): VisitorComment {
  const isDeleted = Boolean(row.is_deleted);
  // Strictly trust server-provided boolean; never infer admin status from display name or avatar URL
  const isAdmin = !isDeleted && row.is_admin === true;
  const isPinned = !isDeleted && !row.parent_id && row.is_pinned === true;

  return {
    id: String(row.id),
    parentId: row.parent_id ? String(row.parent_id) : null,
    replyTargetId: row.reply_target_id ? String(row.reply_target_id) : null,
    replyToAuthor: row.reply_to_author ? String(row.reply_to_author).trim() || null : null,
    isDeleted,
    isAdmin,
    isModerator: !isDeleted&&!isAdmin&&row.is_moderator===true,
    isPinned,
    pinnedAt: isPinned && row.pinned_at ? String(row.pinned_at) : null,
    authorName: String(row.author_name ?? '').trim(),
    message: String(row.message ?? ''),
    avatarUrl: isDeleted ? null : sanitizeAvatarUrl(row.avatar_url),
    reactions: normalizeReactions(row.reactions),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function compareRootComments(a: VisitorComment, b: VisitorComment): number {
  const aIsAdminRoot = Boolean(!a.parentId && a.isAdmin && !a.isDeleted);
  const bIsAdminRoot = Boolean(!b.parentId && b.isAdmin && !b.isDeleted);
  if (aIsAdminRoot !== bIsAdminRoot) {
    return aIsAdminRoot ? -1 : 1;
  }

  // Admin primary comments: oldest sent -> newest sent (badges do not alter this order)
  if (aIsAdminRoot && bIsAdminRoot) {
    const timeA = Date.parse(a.createdAt) || 0;
    const timeB = Date.parse(b.createdAt) || 0;
    if (timeA !== timeB) return timeA - timeB;
    return a.id.localeCompare(b.id);
  }

  // Visitor primary comments: keep existing order (pinned newest-first, then newest -> oldest)
  const aPinned = Boolean(a.isPinned && !a.isDeleted);
  const bPinned = Boolean(b.isPinned && !b.isDeleted);
  if (aPinned !== bPinned) {
    return aPinned ? -1 : 1;
  }

  if (aPinned && bPinned) {
    const pinTimeA = Date.parse(a.pinnedAt || a.createdAt) || 0;
    const pinTimeB = Date.parse(b.pinnedAt || b.createdAt) || 0;
    if (pinTimeB !== pinTimeA) return pinTimeB - pinTimeA;
  }

  const timeA = Date.parse(a.createdAt) || 0;
  const timeB = Date.parse(b.createdAt) || 0;
  if (timeB !== timeA) return timeB - timeA;
  return a.id.localeCompare(b.id);
}

/**
 * Idempotently merges a new or updated comment into the list without duplicating IDs,
 * keeping Admin root comments oldest-first ahead of Visitor comments in existing order.
 */
export function upsertCommentSorted(
  list: VisitorComment[],
  incoming: VisitorComment
): VisitorComment[] {
  const byId = new Map<string, VisitorComment>();
  for (const item of list) {
    byId.set(item.id, item);
  }
  byId.set(incoming.id, incoming);

  return Array.from(byId.values()).sort(compareRootComments);
}

export function removeCommentById(
  list: VisitorComment[],
  deletedId: string,
  removedParentId?: string | null
): VisitorComment[] {
  return list.filter(
    (item) =>
      item.id !== deletedId &&
      item.parentId !== deletedId &&
      (!removedParentId || item.id !== removedParentId)
  );
}

/**
 * Organizes flat DB rows into threaded root-first (pinned newest first, then newest unpinned)
 * + chronological reply lists. Soft-deleted parents remain visible while live replies exist.
 */
export function buildCommentThreads(comments: VisitorComment[]): CommentThread[] {
  const repliesByParent = new Map<string, VisitorComment[]>();
  const roots: VisitorComment[] = [];

  for (const item of comments) {
    if (item.parentId) {
      if (item.isDeleted) continue;
      const bucket = repliesByParent.get(item.parentId) ?? [];
      bucket.push(item);
      repliesByParent.set(item.parentId, bucket);
    } else {
      roots.push(item);
    }
  }

  roots.sort(compareRootComments);

  const threads: CommentThread[] = [];
  for (const root of roots) {
    const replies = (repliesByParent.get(root.id) ?? []).slice().sort((a, b) => {
      const timeA = Date.parse(a.createdAt) || 0;
      const timeB = Date.parse(b.createdAt) || 0;
      if (timeA !== timeB) return timeA - timeB;
      return a.id.localeCompare(b.id);
    });

    if (root.isDeleted && replies.length === 0) {
      continue;
    }

    threads.push({ root, replies });
  }

  return threads;
}

export function countActiveComments(comments: VisitorComment[]): number {
  return comments.reduce((acc, item) => (item.isDeleted ? acc : acc + 1), 0);
}

// ---------- Browser Profile Identity & 30-Second Self-Delete Ownership ----------

export function getOrCreateVisitorProfileId(storage?: Storage): string {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const existing = store?.getItem(VISITOR_PROFILE_STORAGE_KEY)?.trim();
    if (existing && existing.length >= 8) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `prof-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    store?.setItem(VISITOR_PROFILE_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `ephemeral-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function loadCommentOwnershipMap(storage?: Storage): CommentOwnershipMap {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return {};
    const raw = store.getItem(COMMENT_OWNERSHIP_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCommentOwnerToken(
  commentId: string,
  record: CommentOwnershipRecord,
  storage?: Storage
): CommentOwnershipMap {
  const current = loadCommentOwnershipMap(storage);
  const next: CommentOwnershipMap = {
    ...current,
    [commentId]: record,
  };
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(COMMENT_OWNERSHIP_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions
  }
  return next;
}

export function removeCommentOwnerToken(
  commentId: string,
  storage?: Storage
): CommentOwnershipMap {
  const current = loadCommentOwnershipMap(storage);
  if (!(commentId in current)) return current;
  const next = { ...current };
  delete next[commentId];
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(COMMENT_OWNERSHIP_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions
  }
  return next;
}

/**
 * Checks whether the current browser profile owns `comment` AND is within the server-anchored
 * 30-second delete window. Uses server clock offset so reload / client drift cannot spoof the limit.
 */
export function getRemainingDeleteWindowMs(
  comment: Pick<VisitorComment, 'id' | 'isDeleted' | 'createdAt'>,
  ownershipMap: CommentOwnershipMap,
  activeProfileId: string,
  serverClockOffsetMs = 0,
  nowMs = Date.now()
): number {
  if (comment.isDeleted) return 0;
  const ownership = ownershipMap[comment.id];
  if (!ownership || ownership.profileId !== activeProfileId || !ownership.ownerToken) {
    return 0;
  }
  const createdMs = Date.parse(comment.createdAt);
  if (!Number.isFinite(createdMs)) return 0;
  const estimatedServerNow = nowMs + serverClockOffsetMs;
  const elapsed = estimatedServerNow - createdMs;
  if (elapsed < -5000) return DELETE_WINDOW_MS;
  return Math.max(0, DELETE_WINDOW_MS - Math.max(0, elapsed));
}

export function canDeleteOwnComment(
  comment: Pick<VisitorComment, 'id' | 'isDeleted' | 'createdAt'>,
  ownershipMap: CommentOwnershipMap,
  activeProfileId: string,
  serverClockOffsetMs = 0,
  nowMs = Date.now()
): boolean {
  return (
    getRemainingDeleteWindowMs(
      comment,
      ownershipMap,
      activeProfileId,
      serverClockOffsetMs,
      nowMs
    ) > 0
  );
}

// ---------- Reactions Local Persistence ----------

export type ViewerReactionsMap = Record<string, Partial<Record<ReactionKey, boolean>>>;

export function loadViewerReactionsMap(storage?: Storage): ViewerReactionsMap {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return {};
    const raw = store.getItem(VIEWER_REACTIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveViewerReactionChoice(
  commentId: string,
  reactionId: ReactionKey,
  reacted: boolean,
  storage?: Storage
): ViewerReactionsMap {
  const current = loadViewerReactionsMap(storage);
  const nextForComment = { ...(current[commentId] ?? {}) };
  if (reacted) {
    nextForComment[reactionId] = true;
  } else {
    delete nextForComment[reactionId];
  }
  const next: ViewerReactionsMap = {
    ...current,
    [commentId]: nextForComment,
  };
  if (Object.keys(nextForComment).length === 0) {
    delete next[commentId];
  }
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(VIEWER_REACTIONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private mode restrictions
  }
  return next;
}

export function applyReactionDelta(
  reactions: ReactionCounts,
  reactionId: ReactionKey,
  delta: 1 | -1
): ReactionCounts {
  return {
    ...reactions,
    [reactionId]: Math.max(0, (reactions[reactionId] ?? 0) + delta),
  };
}

// ---------- Multi-Tab Browser Presence Deduplication & Heatmap Grid ----------

const TAB_TTL_MS = 45_000;

function readTabsRegistry(storage?: Storage): Record<string, number> {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return {};
    const raw = store.getItem(PRESENCE_TABS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeTabsRegistry(tabs: Record<string, number>, storage?: Storage): void {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(PRESENCE_TABS_STORAGE_KEY, JSON.stringify(tabs));
  } catch {
    // Ignore storage errors
  }
}

export function pruneActiveTabs(
  tabs: Record<string, number>,
  nowMs = Date.now(),
  ttlMs = TAB_TTL_MS
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [id, ts] of Object.entries(tabs)) {
    if (typeof ts === 'number' && nowMs - ts <= ttlMs) {
      next[id] = ts;
    }
  }
  return next;
}

export function registerPresenceTab(
  tabId: string,
  nowMs = Date.now(),
  storage?: Storage
): { activeTabIds: string[]; isLeader: boolean } {
  const current = pruneActiveTabs(readTabsRegistry(storage), nowMs);
  current[tabId] = nowMs;
  writeTabsRegistry(current, storage);
  const activeTabIds = Object.keys(current).sort();
  return {
    activeTabIds,
    isLeader: activeTabIds[0] === tabId,
  };
}

export function unregisterPresenceTab(
  tabId: string,
  nowMs = Date.now(),
  storage?: Storage
): { remainingCount: number } {
  const current = pruneActiveTabs(readTabsRegistry(storage), nowMs);
  delete current[tabId];
  writeTabsRegistry(current, storage);
  return { remainingCount: Object.keys(current).length };
}

/**
 * Builds an 84-day (12 columns x 7 rows) GitHub-style daily activity matrix
 * anchored strictly to `endDateIso` (server UTC date) with zero synthetic values.
 */
export function buildVisitorHeatmapWeeks(
  dailyVisits: DailyVisitEntry[],
  endDateIso: string,
  weeks = 12
): HeatmapCell[][] {
  const totalDays = weeks * 7;
  const countsByDate = new Map<string, number>();
  let maxCount = 0;

  for (const item of dailyVisits) {
    const safeCount = Math.max(0, Math.floor(Number(item.count) || 0));
    countsByDate.set(item.date, safeCount);
    if (safeCount > maxCount) maxCount = safeCount;
  }

  const parsedEnd = /^\d{4}-\d{2}-\d{2}$/.test(endDateIso)
    ? Date.parse(`${endDateIso}T00:00:00Z`)
    : Date.now();
  const endDate = new Date(Number.isFinite(parsedEnd) ? parsedEnd : Date.now());
  const utcEnd = Date.UTC(
    endDate.getUTCFullYear(),
    endDate.getUTCMonth(),
    endDate.getUTCDate()
  );

  const cells: HeatmapCell[] = [];
  for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
    const dayMs = utcEnd - offset * 86_400_000;
    const d = new Date(dayMs);
    const iso = d.toISOString().slice(0, 10);
    const count = countsByDate.get(iso) ?? 0;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (count > 0 && maxCount > 0) {
      const ratio = count / maxCount;
      if (ratio >= 0.75) level = 4;
      else if (ratio >= 0.5) level = 3;
      else if (ratio >= 0.25) level = 2;
      else level = 1;
    }

    cells.push({ date: iso, count, level });
  }

  const matrix: HeatmapCell[][] = [];
  for (let col = 0; col < weeks; col += 1) {
    matrix.push(cells.slice(col * 7, col * 7 + 7));
  }
  return matrix;
}

export const COMMENT_MAX_LENGTH = 1000;
export const AUTHOR_NAME_MAX_LENGTH = 80;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_AVATAR_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const REACTION_KEYS = ['like', 'love', 'party'] as const;
export type ReactionKey = (typeof REACTION_KEYS)[number];

export type ReactionCounts = Record<ReactionKey, number>;

export interface VisitorComment {
  id: string;
  parentId: string | null;
  replyToAuthor: string | null;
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

export interface GuestbookStats {
  totalComments: number;
  totalReplies: number;
  totalEntries: number;
  reactions: ReactionCounts & { total: number };
  reactionShares: Record<ReactionKey, number>;
}

export interface CommentValidationErrors {
  authorName?: 'required' | 'too_long';
  message?: 'required' | 'too_long';
}

export const VIEWER_REACTIONS_STORAGE_KEY = 'andz-comment-reactions-v1';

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
  maxLength = COMMENT_MAX_LENGTH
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
  } else if (message.length > maxLength) {
    errors.message = 'too_long';
  }

  return errors;
}

export function validateAvatarFile(file: { type: string; size: number } | null):
  | 'ok'
  | 'invalid_type'
  | 'too_large' {
  if (!file) return 'ok';
  const normalizedType = file.type.toLowerCase().trim();
  if (
    !ALLOWED_AVATAR_MIME_TYPES.includes(
      normalizedType as (typeof ALLOWED_AVATAR_MIME_TYPES)[number]
    )
  ) {
    return 'invalid_type';
  }
  if (file.size > AVATAR_MAX_BYTES || file.size <= 0) {
    return 'too_large';
  }
  return 'ok';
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

export function sanitizeAvatarUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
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
  const rawParentId =
    typeof row.parent_id === 'string' && row.parent_id.trim()
      ? row.parent_id.trim()
      : null;
  const rawReplyAuthor =
    typeof row.reply_to_author === 'string' && row.reply_to_author.trim()
      ? row.reply_to_author.trim()
      : null;
  const id = String(row.id);

  return {
    id,
    parentId: rawParentId && rawParentId !== id ? rawParentId : null,
    replyToAuthor: rawReplyAuthor,
    authorName: String(row.author_name ?? '').trim(),
    message: String(row.message ?? ''),
    avatarUrl: sanitizeAvatarUrl(row.avatar_url),
    reactions: normalizeReactions(row.reactions),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

/**
 * Idempotently merges a new or updated comment into the list without duplicating IDs,
 * ordering newest first so live Realtime submissions appear cleanly.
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

  return Array.from(byId.values()).sort((a, b) => {
    const timeA = Date.parse(a.createdAt) || 0;
    const timeB = Date.parse(b.createdAt) || 0;
    if (timeB !== timeA) return timeB - timeA;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Resolves any comment or nested reply back to its top-level root comment ID,
 * protecting against cyclic parent_id references.
 */
export function resolveRootCommentId(
  comment: VisitorComment,
  byId: Map<string, VisitorComment>
): string {
  let currentId = comment.id;
  let parentId = comment.parentId;
  const visited = new Set<string>([currentId]);

  while (parentId && !visited.has(parentId)) {
    const parent = byId.get(parentId);
    if (!parent) {
      return parentId;
    }
    visited.add(parentId);
    currentId = parent.id;
    parentId = parent.parentId;
  }

  return currentId;
}

/**
 * Groups flat comments into newest-first root threads, each carrying chronological
 * (oldest-first) chat replies so conversations read naturally top to bottom.
 */
export function partitionCommentThreads(
  comments: VisitorComment[]
): CommentThread[] {
  const byId = new Map<string, VisitorComment>();
  for (const item of comments) {
    byId.set(item.id, item);
  }

  const roots: VisitorComment[] = [];
  const repliesByRoot = new Map<string, VisitorComment[]>();

  for (const item of comments) {
    if (!item.parentId) {
      roots.push(item);
      continue;
    }
    const rootId = resolveRootCommentId(item, byId);
    const list = repliesByRoot.get(rootId) ?? [];
    list.push(item);
    repliesByRoot.set(rootId, list);
  }

  roots.sort((a, b) => {
    const timeA = Date.parse(a.createdAt) || 0;
    const timeB = Date.parse(b.createdAt) || 0;
    if (timeB !== timeA) return timeB - timeA;
    return a.id.localeCompare(b.id);
  });

  return roots.map((root) => {
    const threadReplies = (repliesByRoot.get(root.id) ?? []).slice().sort((a, b) => {
      const timeA = Date.parse(a.createdAt) || 0;
      const timeB = Date.parse(b.createdAt) || 0;
      if (timeA !== timeB) return timeA - timeB;
      return a.id.localeCompare(b.id);
    });
    return {
      root,
      replies: threadReplies,
    };
  });
}

/**
 * Computes guestbook engagement counts and proportional reaction percentages
 * across all root comments and chat replies.
 */
export function computeGuestbookStats(
  comments: VisitorComment[]
): GuestbookStats {
  let totalComments = 0;
  let totalReplies = 0;
  let like = 0;
  let love = 0;
  let party = 0;

  for (const item of comments) {
    if (item.parentId) {
      totalReplies += 1;
    } else {
      totalComments += 1;
    }
    like += item.reactions.like ?? 0;
    love += item.reactions.love ?? 0;
    party += item.reactions.party ?? 0;
  }

  const reactionTotal = like + love + party;
  const pct = (value: number) =>
    reactionTotal > 0 ? Math.round((value / reactionTotal) * 100) : 0;

  return {
    totalComments,
    totalReplies,
    totalEntries: totalComments + totalReplies,
    reactions: {
      like,
      love,
      party,
      total: reactionTotal,
    },
    reactionShares: {
      like: pct(like),
      love: pct(love),
      party: pct(party),
    },
  };
}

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

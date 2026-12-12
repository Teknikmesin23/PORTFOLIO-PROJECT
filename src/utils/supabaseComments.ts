import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import {
  normalizeCommentRecord,
  normalizeReactions,
  type CommentRow,
  type ReactionCounts,
  type ReactionKey,
  type VisitorComment,
} from '@/src/utils/comments';

export const COMMENTS_TABLE = 'comments';
export const AVATARS_BUCKET = 'comment-avatars';
export const SUPABASE_PROJECT_SLUG = 'daffa-zain-portfolio';

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseEnvConfig {
  const url = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = readSupabaseConfig();
  return /^https?:\/\//i.test(url) && anonKey.length > 0;
}

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = readSupabaseConfig();
  if (!/^https?:\/\//i.test(url) || !anonKey) {
    return null;
  }
  const key = `${url}::${anonKey}`;
  if (!cachedClient || cachedConfigKey !== key) {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
    cachedConfigKey = key;
  }
  return cachedClient;
}

function getFileExtension(file: File): string {
  const byMime: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  if (byMime[file.type]) {
    return byMime[file.type];
  }
  const dot = file.name.lastIndexOf('.');
  if (dot >= 0 && dot < file.name.length - 1) {
    const ext = file.name
      .slice(dot + 1)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    if (ext) return ext;
  }
  return 'png';
}

function generateRandomSlug(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isMissingReplyColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = String(error.code ?? '');
  const msg = String(error.message ?? '').toLowerCase();
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    msg.includes('parent_id') ||
    msg.includes('reply_to_author')
  );
}

export class RepliesSchemaMissingError extends Error {
  constructor() {
    super('Replies schema columns (parent_id, reply_to_author) have not been applied yet.');
    this.name = 'RepliesSchemaMissingError';
  }
}

export async function fetchVisitorComments(): Promise<VisitorComment[]> {
  const client = getSupabaseClient();
  if (!client) {
    return [];
  }

  const { data, error } = await client
    .from(COMMENTS_TABLE)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(250);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => normalizeCommentRecord(row as CommentRow));
}

export async function uploadCommentAvatar(file: File): Promise<{
  path: string;
  publicUrl: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured');
  }

  const ext = getFileExtension(file);
  const path = `visitors/${Date.now()}-${generateRandomSlug()}.${ext}`;

  const { error: uploadError } = await client.storage
    .from(AVATARS_BUCKET)
    .upload(path, file, {
      contentType: file.type || 'image/png',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = client.storage.from(AVATARS_BUCKET).getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Unable to resolve public avatar URL');
  }

  return { path, publicUrl: data.publicUrl };
}

export async function submitVisitorComment(params: {
  authorName: string;
  message: string;
  avatarFile?: File | null;
  parentId?: string | null;
  replyToAuthor?: string | null;
}): Promise<VisitorComment> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured');
  }

  let uploadedPath: string | null = null;
  let avatarUrl: string | null = null;

  if (params.avatarFile) {
    const uploaded = await uploadCommentAvatar(params.avatarFile);
    uploadedPath = uploaded.path;
    avatarUrl = uploaded.publicUrl;
  }

  const parentId = params.parentId?.trim() || null;
  const replyToAuthor = parentId ? params.replyToAuthor?.trim() || null : null;

  const basePayload = {
    author_name: params.authorName.trim(),
    message: params.message,
    avatar_url: avatarUrl,
  };

  const payload = parentId
    ? {
        ...basePayload,
        parent_id: parentId,
        reply_to_author: replyToAuthor,
      }
    : basePayload;

  const { data, error } = await client
    .from(COMMENTS_TABLE)
    .insert(payload)
    .select('*')
    .single();

  if (error || !data) {
    if (uploadedPath) {
      await client.storage.from(AVATARS_BUCKET).remove([uploadedPath]).catch(() => undefined);
    }
    if (parentId && isMissingReplyColumnError(error)) {
      throw new RepliesSchemaMissingError();
    }
    throw new Error(error?.message || 'Failed to save comment');
  }

  return normalizeCommentRecord(data as CommentRow);
}

export async function toggleCommentReactionRemote(
  commentId: string,
  reactionKey: ReactionKey,
  delta: 1 | -1
): Promise<ReactionCounts | null> {
  const client = getSupabaseClient();
  if (!client) {
    return null;
  }

  const { data, error } = await client.rpc('increment_comment_reaction', {
    target_comment_id: commentId,
    reaction_key: reactionKey,
    delta,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || typeof data !== 'object') {
    return null;
  }

  return normalizeReactions(data as Partial<Record<string, number>>);
}

export function subscribeToCommentsRealtime(handlers: {
  onInsert: (comment: VisitorComment) => void;
  onUpdate: (comment: VisitorComment) => void;
  onStatus?: (status: string) => void;
}): () => void {
  const client = getSupabaseClient();
  if (!client) {
    return () => undefined;
  }

  const channel: RealtimeChannel = client
    .channel(`public:${COMMENTS_TABLE}:live`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: COMMENTS_TABLE,
      },
      (payload) => {
        if (payload.new && typeof payload.new === 'object') {
          handlers.onInsert(normalizeCommentRecord(payload.new as CommentRow));
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: COMMENTS_TABLE,
      },
      (payload) => {
        if (payload.new && typeof payload.new === 'object') {
          handlers.onUpdate(normalizeCommentRecord(payload.new as CommentRow));
        }
      }
    )
    .subscribe((status) => {
      handlers.onStatus?.(status);
    });

  return () => {
    void client.removeChannel(channel);
  };
}

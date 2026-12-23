import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import {
  normalizeCommentRecord,
  normalizeReactions,
  sanitizeAvatarUrl,
  type CommentRow,
  type DailyVisitEntry,
  type ReactionCounts,
  type ReactionKey,
  type VisitorComment,
  type VisitorLocationAggregate,
  type VisitorStatsSnapshot,
} from '@/src/utils/comments';

export const COMMENTS_TABLE = 'comments';
export const COMMENT_AVATARS_BUCKET = 'comment-avatars';
export const STATS_SUMMARY_TABLE = 'site_stats_summary';
export const SUPABASE_PROJECT_SLUG = 'daffa-zain-portfolio';

export class SchemaMigrationPendingError extends Error {
  constructor(message = 'Database migration required') {
    super(message);
    this.name = 'SchemaMigrationPendingError';
  }
}

export class AdminSessionExpiredError extends Error {
  constructor(message = 'Admin session expired') {
    super(message);
    this.name = 'AdminSessionExpiredError';
  }
}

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
let v2CommentsSchemaMissing = false;
let moderatorColumnMissing = false;
let statsRpcUnavailable = false;

function isMissingColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const code = String(err.code ?? '');
  const msg = String(err.message ?? '').toLowerCase();
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

function isMissingFunctionError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const code = String(err.code ?? '');
  const msg = String(err.message ?? '').toLowerCase();
  return (
    code === 'PGRST202' ||
    code === '42883' ||
    msg.includes('could not find the function') ||
    msg.includes('schema cache')
  );
}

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
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
    cachedConfigKey = key;
    v2CommentsSchemaMissing = false;
    moderatorColumnMissing = false;
    statsRpcUnavailable = false;
  }
  return cachedClient;
}

const DEFAULT_ADMIN_EMAIL = 'zaindaffa2005@gmail.com';

export function getConfiguredAdminEmail(): string {
  const configured = String(import.meta.env.VITE_ADMIN_EMAIL ?? '').trim();
  return configured || DEFAULT_ADMIN_EMAIL;
}

export type AdminSignInOutcome =
  | { ok: true }
  | { ok: false; code: 'not_configured' | 'invalid_credentials' | 'not_authorized' };

export async function signInAsVerifiedAdmin(password: string): Promise<AdminSignInOutcome> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, code: 'not_configured' };
  }

  const email = getConfiguredAdminEmail();
  const { data: authData, error: authError } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { ok: false, code: 'invalid_credentials' };
  }

  const { data: verifyData, error: verifyError } = await client.rpc('verify_admin_status');
  const verified =
    !verifyError &&
    Boolean(
      verifyData &&
        typeof verifyData === 'object' &&
        (verifyData as { is_admin?: unknown }).is_admin === true
    );

  if (!verified) {
    await client.auth.signOut().catch(() => undefined);
    return { ok: false, code: 'not_authorized' };
  }

  return { ok: true };
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut().catch(() => undefined);
}

export const COMMENTS_PAGE_SIZE = 200;
const COMMENTS_MAX_PAGES = 50;

export async function fetchAllCommentPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { code?: string; message?: string } | null }>,
  pageSize = COMMENTS_PAGE_SIZE,
  maxPages = COMMENTS_MAX_PAGES
): Promise<{ rows: T[]; error: { code?: string; message?: string } | null }> {
  const allRows: T[] = [];
  for (let page = 0; page < maxPages; page += 1) {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const { data, error } = await fetchPage(from, to);
    if (error) {
      return { rows: [], error };
    }
    const batch = data ?? [];
    allRows.push(...batch);
    if (batch.length < pageSize) {
      break;
    }
  }
  return { rows: allRows, error: null };
}

export async function fetchVisitorComments(): Promise<VisitorComment[]> {
  const client = getSupabaseClient();
  if (!client) {
    return [];
  }

  if(!moderatorColumnMissing){
    const {rows,error}=await fetchAllCommentPages((from,to)=>client.from(COMMENTS_TABLE).select('id, parent_id, reply_to_author, reply_target_id, is_deleted, is_admin, is_moderator, is_pinned, pinned_at, author_name, message, avatar_url, reactions, created_at').order('created_at',{ascending:false}).order('id',{ascending:false}).range(from,to));
    if(!error)return rows.map(row=>normalizeCommentRecord(row as CommentRow));
    if(!isMissingColumnError(error))throw new Error(error.message??'Failed to fetch comments');
    moderatorColumnMissing=true;
  }
  if (!v2CommentsSchemaMissing) {
    const { rows, error } = await fetchAllCommentPages((from, to) =>
      client
        .from(COMMENTS_TABLE)
        .select(
          'id, parent_id, reply_to_author, is_deleted, is_admin, is_pinned, pinned_at, author_name, message, avatar_url, reactions, created_at'
        )
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(from, to)
    );

    if (!error) {
      return rows.map((row) => normalizeCommentRecord(row as CommentRow));
    }

    if (!isMissingColumnError(error)) {
      throw new Error(error.message ?? 'Failed to fetch comments');
    }

    // Fallback to v2 columns before admin/pin migration is executed
    const { rows: v2Rows, error: v2Error } = await fetchAllCommentPages((from, to) =>
      client
        .from(COMMENTS_TABLE)
        .select(
          'id, parent_id, reply_to_author, is_deleted, author_name, message, avatar_url, reactions, created_at'
        )
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(from, to)
    );

    if (!v2Error) {
      return v2Rows.map((row) => normalizeCommentRecord(row as CommentRow));
    }

    if (!isMissingColumnError(v2Error)) {
      throw new Error(v2Error.message ?? 'Failed to fetch comments');
    }

    v2CommentsSchemaMissing = true;
  }

  // Graceful v1 compatibility while SQL migration is pending on Supabase
  const { rows: legacyRows, error: legacyError } = await fetchAllCommentPages((from, to) =>
    client
      .from(COMMENTS_TABLE)
      .select('id, author_name, message, avatar_url, reactions, created_at')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to)
  );

  if (legacyError) {
    throw new Error(legacyError.message ?? 'Failed to fetch comments');
  }

  return legacyRows.map((row) => normalizeCommentRecord(row as CommentRow));
}

export interface SubmitCommentResult {
  comment: VisitorComment;
  ownerToken: string;
  serverNow: string;
}

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } | null {
  const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) return null;
  const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const ext = match[2].toLowerCase() === 'jpeg' || match[2].toLowerCase() === 'jpg' ? 'jpg' : match[2].toLowerCase();
  try {
    const binary = atob(match[3]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), ext };
  } catch {
    return null;
  }
}

export async function resolveVisitorAvatarForSubmit(
  rawAvatar: string | null | undefined,
  profileId: string
): Promise<string | null> {
  const safe = sanitizeAvatarUrl(rawAvatar);
  if (!safe) return null;
  if (/^https?:\/\//i.test(safe)) return safe;

  const client = getSupabaseClient();
  const decoded = dataUrlToBlob(safe);
  if (!client || !decoded) return safe;

  const safeFolder =
    profileId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'visitor';
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `${safeFolder}/${uniqueId}.${decoded.ext}`;

  try {
    const { error } = await client.storage
      .from(COMMENT_AVATARS_BUCKET)
      .upload(path, decoded.blob, {
        contentType: decoded.blob.type,
        cacheControl: '31536000',
        upsert: false,
      });

    if (!error) {
      const { data: pub } = client.storage
        .from(COMMENT_AVATARS_BUCKET)
        .getPublicUrl(path);
      if (pub?.publicUrl) {
        return pub.publicUrl;
      }
    }
  } catch {
    // Fall back to sanitized compact data URL if Storage bucket isn't ready
  }

  return safe;
}

export interface SubmitCommentParams {
  authorName: string;
  message: string;
  parentId?: string | null;
  profileId: string;
  avatarUrl?: string | null;
  isAdminMode?: boolean;
}

export async function submitCommentWithClient(
  client: Pick<SupabaseClient, 'auth' | 'rpc' | 'from'>,
  params: SubmitCommentParams
): Promise<SubmitCommentResult> {
  if (params.isAdminMode) {
    let { data: sessionData } = await client.auth.getSession();
    if (!sessionData.session?.access_token) {
      const { data: refreshed } = await client.auth.refreshSession();
      sessionData = refreshed;
    }
    if (!sessionData.session?.access_token) {
      throw new AdminSessionExpiredError();
    }

    // Strict admin path: call dedicated admin_create_comment RPC, never fall back to visitor RPC/insert
    const { data, error } = await client.rpc('admin_create_comment', {
      p_message: params.message,
      p_parent_id: params.parentId ?? null,
      p_profile_id: params.profileId,
    });

    if (error) {
      if (isMissingFunctionError(error)) {
        throw new SchemaMigrationPendingError(error.message);
      }
      if (/forbidden|jwt|not authenticated|admin verification/i.test(String(error.message ?? ''))) {
        throw new AdminSessionExpiredError(error.message);
      }
      throw new Error(error.message || 'Failed to save admin comment');
    }

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid server response');
    }

    const payload = data as {
      comment?: CommentRow;
      owner_token?: string;
      server_now?: string;
    };

    if (!payload.comment) {
      throw new Error('Invalid server response');
    }

    if (payload.comment.is_admin !== true) {
      throw new SchemaMigrationPendingError('Admin verification required on database RPC');
    }

    return {
      comment: normalizeCommentRecord(payload.comment),
      ownerToken: String(payload.owner_token ?? ''),
      serverNow: String(
        payload.server_now ?? payload.comment.created_at ?? new Date().toISOString()
      ),
    };
  }

  const resolvedAvatar = params.avatarUrl
    ? await resolveVisitorAvatarForSubmit(params.avatarUrl, params.profileId)
    : null;

  let { data, error } = await client.rpc('create_visitor_comment', {
    p_author_name: params.authorName.trim(),
    p_message: params.message,
    p_parent_id: params.parentId ?? null,
    p_profile_id: params.profileId,
    p_avatar_url: resolvedAvatar,
  });

  // Compatibility retry if database hasn't added the 5th p_avatar_url parameter yet
  if (error && isMissingFunctionError(error)) {
    const retry = await client.rpc('create_visitor_comment', {
      p_author_name: params.authorName.trim(),
      p_message: params.message,
      p_parent_id: params.parentId ?? null,
      p_profile_id: params.profileId,
    });
    data = retry.data;
    error = retry.error;
  }

  if (!error && data && typeof data === 'object') {
    const payload = data as {
      comment?: CommentRow;
      owner_token?: string;
      server_now?: string;
    };

    if (!payload.comment) {
      throw new Error('Invalid server response');
    }

    return {
      comment: normalizeCommentRecord(payload.comment),
      ownerToken: String(payload.owner_token ?? ''),
      serverNow: String(
        payload.server_now ?? payload.comment.created_at ?? new Date().toISOString()
      ),
    };
  }

  // Fallback for top-level comments when SQL v2 RPC hasn't been applied yet
  if (error && isMissingFunctionError(error) && !params.parentId) {
    const { data: inserted, error: insertError } = await client
      .from(COMMENTS_TABLE)
      .insert({
        author_name: params.authorName.trim(),
        message: params.message,
        avatar_url: resolvedAvatar,
      })
      .select('id, author_name, message, avatar_url, reactions, created_at')
      .single();

    if (insertError || !inserted) {
      throw new Error(insertError?.message || 'Failed to save comment');
    }

    const row = inserted as CommentRow;
    return {
      comment: normalizeCommentRecord(row),
      ownerToken: '',
      serverNow: row.created_at || new Date().toISOString(),
    };
  }

  throw new Error(error?.message || 'Failed to save comment');
}

export async function submitVisitorComment(
  params: SubmitCommentParams
): Promise<SubmitCommentResult> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured');
  }

  return submitCommentWithClient(client, params);
}

export type DeleteCommentResult =
  | {
      mode: 'soft_deleted';
      comment: VisitorComment;
      serverNow: string;
    }
  | {
      mode: 'hard_deleted';
      deletedId: string;
      removedParentId: string | null;
      serverNow: string;
    };

function parseDeleteCommentPayload(
  payload: {
    mode?: string;
    comment?: CommentRow;
    deleted_id?: string;
    removed_parent_id?: string | null;
    server_now?: string;
  },
  fallbackId: string
): DeleteCommentResult {
  if (payload.mode === 'soft_deleted' && payload.comment) {
    return {
      mode: 'soft_deleted',
      comment: normalizeCommentRecord(payload.comment),
      serverNow: String(payload.server_now ?? new Date().toISOString()),
    };
  }

  return {
    mode: 'hard_deleted',
    deletedId: String(payload.deleted_id ?? fallbackId),
    removedParentId: payload.removed_parent_id ? String(payload.removed_parent_id) : null,
    serverNow: String(payload.server_now ?? new Date().toISOString()),
  };
}

export async function deleteOwnCommentRemote(params: {
  commentId: string;
  profileId: string;
  ownerToken: string;
}): Promise<DeleteCommentResult> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured');
  }

  const { data, error } = await client.rpc('delete_own_comment', {
    p_comment_id: params.commentId,
    p_profile_id: params.profileId,
    p_owner_token: params.ownerToken,
  });

  if (error || !data || typeof data !== 'object') {
    throw new Error(error?.message || 'Failed to delete comment');
  }

  return parseDeleteCommentPayload(data as Record<string, unknown>, params.commentId);
}

export async function adminDeleteCommentRemote(
  commentId: string
): Promise<DeleteCommentResult> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured');
  }

  const { data, error } = await client.rpc('admin_delete_comment', {
    p_comment_id: commentId,
  });

  if (error || !data || typeof data !== 'object') {
    throw new Error(error?.message || 'Failed to delete comment as admin');
  }

  return parseDeleteCommentPayload(data as Record<string, unknown>, commentId);
}

export async function adminEditOwnCommentRemote(commentId:string,message:string):Promise<{comment:VisitorComment;serverNow:string}>{
 const client=getSupabaseClient();if(!client)throw new Error('Supabase is not configured');
 const {data,error}=await client.rpc('admin_edit_own_comment',{p_comment_id:commentId,p_message:message});
 if(error||!data||typeof data!=='object')throw new Error(error?.message||'Failed to edit owner message');
 const payload=data as {comment?:CommentRow;server_now?:string};
 if(!payload.comment||payload.comment.is_admin!==true)throw new Error('Invalid owner comment response');
 return {comment:normalizeCommentRecord(payload.comment),serverNow:String(payload.server_now??new Date().toISOString())};
}

export async function adminTogglePinCommentRemote(
  commentId: string,
  pinned?: boolean
): Promise<{ comment: VisitorComment; serverNow: string }> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured');
  }

  const { data, error } = await client.rpc('admin_toggle_pin_comment', {
    p_comment_id: commentId,
    p_pinned: typeof pinned === 'boolean' ? pinned : null,
  });

  if (error || !data || typeof data !== 'object') {
    throw new Error(error?.message || 'Failed to toggle comment pin');
  }

  const payload = data as {
    comment?: CommentRow;
    server_now?: string;
  };

  if (!payload.comment) {
    throw new Error('Invalid server response');
  }

  return {
    comment: normalizeCommentRecord(payload.comment),
    serverNow: String(payload.server_now ?? new Date().toISOString()),
  };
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
  onDelete: (deletedId: string) => void;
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
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: COMMENTS_TABLE,
      },
      (payload) => {
        const oldRow = payload.old as { id?: unknown } | null;
        if (oldRow?.id) {
          handlers.onDelete(String(oldRow.id));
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

// ---------- Genuine Visitor Statistics RPCs & Realtime ----------

export async function pingVisitorStats(params: {
  profileId: string;
  countVisit?: boolean;
}): Promise<{ activeCount: number; totalVisits: number; serverNow: string } | null> {
  const client = getSupabaseClient();
  if (!client || statsRpcUnavailable) return null;

  const { data, error } = await client.rpc('record_visitor_ping', {
    p_profile_id: params.profileId,
    p_country: null,
    p_city: null,
    p_count_visit: params.countVisit ?? true,
  });

  if (error) {
    if (isMissingFunctionError(error)) {
      statsRpcUnavailable = true;
    }
    return null;
  }

  if (!data || typeof data !== 'object') {
    return null;
  }

  const payload = data as {
    active_count?: number;
    total_visits?: number;
    server_now?: string;
  };

  return {
    activeCount: Math.max(0, Number(payload.active_count ?? 0) || 0),
    totalVisits: Math.max(0, Number(payload.total_visits ?? 0) || 0),
    serverNow: String(payload.server_now ?? new Date().toISOString()),
  };
}

export function sendVisitorOfflineBeacon(profileId: string): void {
  if (statsRpcUnavailable) return;
  const { url, anonKey } = readSupabaseConfig();
  if (!/^https?:\/\//i.test(url) || !anonKey || !profileId) return;

  const endpoint = `${url}/rest/v1/rpc/mark_visitor_offline`;
  try {
    void fetch(endpoint, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ p_profile_id: profileId }),
    }).catch(() => undefined);
  } catch {
    // Ignore page-unload network errors
  }
}

export async function fetchVisitorStats(days = 84): Promise<VisitorStatsSnapshot | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  if (statsRpcUnavailable) {
    throw new SchemaMigrationPendingError();
  }

  const { data, error } = await client.rpc('get_visitor_stats', {
    p_days: days,
  });

  if (error) {
    if (isMissingFunctionError(error)) {
      statsRpcUnavailable = true;
      throw new SchemaMigrationPendingError(error.message);
    }
    throw new Error(error.message || 'Unable to load visitor statistics');
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Unable to load visitor statistics');
  }

  const payload = data as {
    active_count?: number;
    total_visits?: number;
    daily_visits?: Array<{ date?: string; count?: number }>;
    locations?: Array<{ country?: string; city?: string; count?: number }>;
    server_now?: string;
    today_utc?: string;
  };

  const dailyVisits: DailyVisitEntry[] = Array.isArray(payload.daily_visits)
    ? payload.daily_visits
        .filter((item) => typeof item?.date === 'string')
        .map((item) => ({
          date: String(item.date),
          count: Math.max(0, Number(item.count ?? 0) || 0),
        }))
    : [];

  const locations: VisitorLocationAggregate[] = Array.isArray(payload.locations)
    ? payload.locations
        .filter((item) => typeof item?.country === 'string' && item.country.trim().length > 0)
        .map((item) => ({
          country: String(item.country).trim(),
          city: String(item.city ?? '').trim(),
          count: Math.max(0, Number(item.count ?? 0) || 0),
        }))
    : [];

  return {
    activeCount: Math.max(0, Number(payload.active_count ?? 0) || 0),
    totalVisits: Math.max(0, Number(payload.total_visits ?? 0) || 0),
    dailyVisits,
    locations,
    serverNow: String(payload.server_now ?? new Date().toISOString()),
    todayUtc: String(payload.today_utc ?? new Date().toISOString().slice(0, 10)),
  };
}

export function subscribeVisitorStatsRealtime(
  onSummaryChange: (summary: { activeCount: number; totalVisits: number }) => void
): () => void {
  const client = getSupabaseClient();
  if (!client || statsRpcUnavailable) return () => undefined;

  const channel = client
    .channel(`public:${STATS_SUMMARY_TABLE}:live`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: STATS_SUMMARY_TABLE,
      },
      (payload) => {
        const nextRow = payload.new as {
          active_count?: number;
          total_visits?: number;
        } | null;
        if (!nextRow) return;
        onSummaryChange({
          activeCount: Math.max(0, Number(nextRow.active_count ?? 0) || 0),
          totalVisits: Math.max(0, Number(nextRow.total_visits ?? 0) || 0),
        });
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

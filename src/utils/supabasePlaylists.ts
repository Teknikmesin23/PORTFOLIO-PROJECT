import { getSupabaseClient, isSupabaseConfigured } from '@/src/utils/supabaseComments';
import {
  normalizeManagedPlaylistRow,
  sortManagedPlaylists,
  type ManagedPlaylistRecord,
  type ManagedPlaylistRow,
  type PlaylistPreviewData,
} from '@/src/utils/managedPlaylists';
import { sanitizeHttpsUrl } from '@/src/utils/spotifyPlaylist';

const TABLE_NAME = 'managed_playlists';

export class PlaylistPreviewError extends Error {
  code: string;
  constructor(message: string, code = 'preview_failed') {
    super(message);
    this.name = 'PlaylistPreviewError';
    this.code = code;
  }
}

export class PlaylistMutationError extends Error {
  code: string;
  constructor(message: string, code = 'mutation_failed') {
    super(message);
    this.name = 'PlaylistMutationError';
    this.code = code;
  }
}

function isMissingRelationError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const code = (err.code || '').toUpperCase();
  const msg = (err.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

/**
 * Fetches all saved managed playlists ordered for display.
 * When the Supabase table is not yet migrated, returns `{ items: [], tableReady: false }`
 * so the UI can cleanly fall back to the built-in portfolio playlist without crashing.
 */
export async function fetchManagedPlaylists(): Promise<{
  items: ManagedPlaylistRecord[];
  tableReady: boolean;
}> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { items: [], tableReady: false };
  }

  const { data, error } = await client
    .from(TABLE_NAME)
    .select(
      'id, spotify_playlist_id, spotify_url, title, cover_url, owner_name, track_count, sort_order, is_default, created_at, updated_at'
    )
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    if (isMissingRelationError(error)) {
      return { items: [], tableReady: false };
    }
    throw new Error(error.message || 'Failed to fetch managed playlists');
  }

  const items: ManagedPlaylistRecord[] = [];
  for (const row of (data ?? []) as ManagedPlaylistRow[]) {
    const normalized = normalizeManagedPlaylistRow(row);
    if (normalized) items.push(normalized);
  }
  return { items: sortManagedPlaylists(items), tableReady: true };
}

/**
 * Subscribes to Realtime updates on `public.managed_playlists` so visitor sessions
 * stay synchronized when the verified admin adds, edits, reorders, sets default, or deletes playlists.
 */
export function subscribeToManagedPlaylists(onChange: () => void): () => void {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return () => {};
  }

  const channel = client
    .channel(`managed-playlists-realtime-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: TABLE_NAME },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

/**
 * Calls the server-side Spotify proxy route to preview a playlist BEFORE saving.
 * Never touches Spotify client secrets in browser code.
 */
export async function fetchPlaylistPreview(
  spotifyPlaylistId: string,
  canonicalUrl: string,
  signal?: AbortSignal
): Promise<PlaylistPreviewData> {
  const res = await fetch(
    `/api/spotify-playlist?playlistId=${encodeURIComponent(spotifyPlaylistId)}&preview=1`,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    }
  );

  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const errMsg =
      typeof json?.error === 'string' && json.error.trim()
        ? json.error.trim()
        : 'Playlist tidak dapat diakses atau tidak ditemukan.';
    const errCode = typeof json?.errorCode === 'string' ? json.errorCode : 'preview_failed';
    throw new PlaylistPreviewError(errMsg, errCode);
  }

  if (!json) {
    throw new PlaylistPreviewError('Respons metadata Spotify tidak valid.', 'invalid_response');
  }

  const title = typeof json.name === 'string' ? json.name.trim() : '';
  if (!title) {
    throw new PlaylistPreviewError('Judul playlist Spotify tidak tersedia.', 'empty_metadata');
  }

  const ownerRec =
    json.owner && typeof json.owner === 'object'
      ? (json.owner as Record<string, unknown>)
      : null;
  const ownerName =
    typeof ownerRec?.displayName === 'string' && ownerRec.displayName.trim()
      ? ownerRec.displayName.trim()
      : null;
  const trackCount =
    typeof json.totalTracks === 'number' && Number.isFinite(json.totalTracks) && json.totalTracks >= 0
      ? Math.round(json.totalTracks)
      : Array.isArray(json.tracks)
        ? json.tracks.length
        : 0;
  const source: PlaylistPreviewData['source'] =
    json.source === 'web_api' || json.source === 'embed_hydration'
      ? json.source
      : 'oembed';

  return {
    spotifyPlaylistId,
    canonicalUrl,
    title,
    coverUrl: sanitizeHttpsUrl(json.coverUrl),
    ownerName,
    trackCount,
    source,
  };
}

function mapMutationError(err: { code?: string; message?: string }): PlaylistMutationError {
  const code = (err.code || '').toUpperCase();
  const msg = (err.message || '').toLowerCase();
  if (code === '23505' || msg.includes('duplicate')) {
    return new PlaylistMutationError('Playlist ini sudah ada di daftar.', 'duplicate');
  }
  if (code === '42501' || msg.includes('row-level security') || msg.includes('forbidden')) {
    return new PlaylistMutationError('Akses ditolak. Masuk ulang sebagai Admin.', 'forbidden');
  }
  if (isMissingRelationError(err)) {
    return new PlaylistMutationError(
      'Tabel managed_playlists belum tersedia di Supabase. Jalankan migrasi SQL bagian 12 terlebih dahulu.',
      'migration_pending'
    );
  }
  return new PlaylistMutationError(err.message || 'Gagal menyimpan perubahan playlist.', code || 'mutation_failed');
}

export async function adminCreateManagedPlaylist(input: {
  preview: PlaylistPreviewData;
  sortOrder: number;
  makeDefault: boolean;
}): Promise<ManagedPlaylistRecord> {
  const client = getSupabaseClient();
  if (!client) throw new PlaylistMutationError('Supabase belum terkonfigurasi.', 'not_configured');

  const { data, error } = await client
    .from(TABLE_NAME)
    .insert({
      spotify_playlist_id: input.preview.spotifyPlaylistId,
      spotify_url: input.preview.canonicalUrl,
      title: input.preview.title.slice(0, 160),
      cover_url: input.preview.coverUrl,
      owner_name: input.preview.ownerName,
      track_count: input.preview.trackCount,
      sort_order: input.sortOrder,
      is_default: input.makeDefault,
    })
    .select(
      'id, spotify_playlist_id, spotify_url, title, cover_url, owner_name, track_count, sort_order, is_default, created_at, updated_at'
    )
    .single();

  if (error) throw mapMutationError(error);
  const normalized = normalizeManagedPlaylistRow(data as ManagedPlaylistRow);
  if (!normalized) throw new PlaylistMutationError('Data playlist tidak valid.');
  return normalized;
}

export async function adminUpdateManagedPlaylistLink(
  id: string,
  preview: PlaylistPreviewData
): Promise<ManagedPlaylistRecord> {
  const client = getSupabaseClient();
  if (!client) throw new PlaylistMutationError('Supabase belum terkonfigurasi.', 'not_configured');

  const { data, error } = await client
    .from(TABLE_NAME)
    .update({
      spotify_playlist_id: preview.spotifyPlaylistId,
      spotify_url: preview.canonicalUrl,
      title: preview.title.slice(0, 160),
      cover_url: preview.coverUrl,
      owner_name: preview.ownerName,
      track_count: preview.trackCount,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select(
      'id, spotify_playlist_id, spotify_url, title, cover_url, owner_name, track_count, sort_order, is_default, created_at, updated_at'
    )
    .single();

  if (error) throw mapMutationError(error);
  const normalized = normalizeManagedPlaylistRow(data as ManagedPlaylistRow);
  if (!normalized) throw new PlaylistMutationError('Data playlist tidak valid.');
  return normalized;
}

export async function adminPersistPlaylistOrder(ordered: ManagedPlaylistRecord[]): Promise<void> {
  const client = getSupabaseClient();
  if (!client) throw new PlaylistMutationError('Supabase belum terkonfigurasi.', 'not_configured');

  const nowIso = new Date().toISOString();
  for (const item of ordered) {
    const { error } = await client
      .from(TABLE_NAME)
      .update({ sort_order: item.sortOrder, updated_at: nowIso })
      .eq('id', item.id);
    if (error) throw mapMutationError(error);
  }
}

export async function adminSetDefaultManagedPlaylist(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) throw new PlaylistMutationError('Supabase belum terkonfigurasi.', 'not_configured');

  const { error } = await client.rpc('admin_set_default_playlist', { p_id: id });
  if (error) throw mapMutationError(error);
}

export async function adminDeleteManagedPlaylist(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) throw new PlaylistMutationError('Supabase belum terkonfigurasi.', 'not_configured');

  const { error } = await client.from(TABLE_NAME).delete().eq('id', id);
  if (error) throw mapMutationError(error);
}

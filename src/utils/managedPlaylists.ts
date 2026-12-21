export const DEFAULT_SEED_PLAYLIST_ID = '3DQEQis2vFIQQRT4VLHa3r';
export const DEFAULT_SEED_PLAYLIST_TITLE = 'MY FAV SONGS';
export const DEFAULT_SEED_PLAYLIST_OWNER = 'Daffa Zain';

const PLAYLIST_ID_RE = /^[A-Za-z0-9]{15,30}$/;

export interface ManagedPlaylistRecord {
  id: string;
  spotifyPlaylistId: string;
  spotifyUrl: string;
  title: string;
  coverUrl: string | null;
  ownerName: string | null;
  trackCount: number;
  sortOrder: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ManagedPlaylistRow {
  id: string;
  spotify_playlist_id: string;
  spotify_url: string;
  title: string;
  cover_url?: string | null;
  owner_name?: string | null;
  track_count?: number | null;
  sort_order?: number | null;
  is_default?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ParsedSpotifyPlaylistLink {
  playlistId: string;
  canonicalUrl: string;
}

export interface PlaylistPreviewData {
  spotifyPlaylistId: string;
  canonicalUrl: string;
  title: string;
  coverUrl: string | null;
  ownerName: string | null;
  trackCount: number;
  source: 'web_api' | 'embed_hydration' | 'oembed';
}

function safeHttpsImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Strictly parses a Spotify playlist link, URI, or raw ID.
 * Only accepts `open.spotify.com` HTTPS URLs (including optional `/intl-xx/` path segment)
 * or `spotify:playlist:<id>` URIs or validated playlist IDs. Rejects all other hosts/schemes.
 */
export function parseSpotifyPlaylistLink(raw: string): ParsedSpotifyPlaylistLink | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Raw playlist ID
  if (PLAYLIST_ID_RE.test(trimmed)) {
    return {
      playlistId: trimmed,
      canonicalUrl: `https://open.spotify.com/playlist/${trimmed}`,
    };
  }

  // Official Spotify URI: spotify:playlist:<id>
  if (trimmed.startsWith('spotify:playlist:')) {
    const id = trimmed.slice('spotify:playlist:'.length).split(/[?:]/)[0]?.trim() || '';
    if (!PLAYLIST_ID_RE.test(id)) return null;
    return {
      playlistId: id,
      canonicalUrl: `https://open.spotify.com/playlist/${id}`,
    };
  }

  // Official HTTPS URL on open.spotify.com
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'open.spotify.com') {
    return null;
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  let playlistSegmentIndex = segments.findIndex((s) => s.toLowerCase() === 'playlist');
  // Support /intl-id/playlist/<id> and /embed/playlist/<id>
  if (playlistSegmentIndex < 0) return null;
  if (playlistSegmentIndex > 0) {
    const prefix = segments[playlistSegmentIndex - 1].toLowerCase();
    const isValidPrefix = prefix === 'embed' || /^intl-[a-z]{2}(-[a-z]{2})?$/.test(prefix);
    if (!isValidPrefix) return null;
  }

  const candidateId = segments[playlistSegmentIndex + 1]?.trim() || '';
  if (!PLAYLIST_ID_RE.test(candidateId)) return null;

  return {
    playlistId: candidateId,
    canonicalUrl: `https://open.spotify.com/playlist/${candidateId}`,
  };
}

export function normalizeManagedPlaylistRow(raw: ManagedPlaylistRow): ManagedPlaylistRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const spotifyPlaylistId =
    typeof raw.spotify_playlist_id === 'string' ? raw.spotify_playlist_id.trim() : '';
  if (!PLAYLIST_ID_RE.test(spotifyPlaylistId)) return null;

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id) return null;

  const canonicalUrl = `https://open.spotify.com/playlist/${spotifyPlaylistId}`;
  const title =
    typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 160) : 'Spotify Playlist';
  const trackCount =
    typeof raw.track_count === 'number' && Number.isFinite(raw.track_count) && raw.track_count >= 0
      ? Math.min(20_000, Math.round(raw.track_count))
      : 0;
  const sortOrder =
    typeof raw.sort_order === 'number' && Number.isFinite(raw.sort_order)
      ? Math.round(raw.sort_order)
      : 0;

  return {
    id,
    spotifyPlaylistId,
    spotifyUrl: canonicalUrl,
    title,
    coverUrl: safeHttpsImageUrl(raw.cover_url),
    ownerName: typeof raw.owner_name === 'string' && raw.owner_name.trim() ? raw.owner_name.trim() : null,
    trackCount,
    sortOrder,
    isDefault: Boolean(raw.is_default),
    createdAt: typeof raw.created_at === 'string' ? raw.created_at : '',
    updatedAt: typeof raw.updated_at === 'string' ? raw.updated_at : '',
  };
}

export function createSeedManagedPlaylist(): ManagedPlaylistRecord {
  return {
    id: `seed-${DEFAULT_SEED_PLAYLIST_ID}`,
    spotifyPlaylistId: DEFAULT_SEED_PLAYLIST_ID,
    spotifyUrl: `https://open.spotify.com/playlist/${DEFAULT_SEED_PLAYLIST_ID}`,
    title: DEFAULT_SEED_PLAYLIST_TITLE,
    coverUrl: null,
    ownerName: DEFAULT_SEED_PLAYLIST_OWNER,
    trackCount: 0,
    sortOrder: 0,
    isDefault: true,
    createdAt: '',
    updatedAt: '',
  };
}

/**
 * Deterministic ordering: sort_order ASC, created_at ASC, id ASC.
 */
export function sortManagedPlaylists(items: ManagedPlaylistRecord[]): ManagedPlaylistRecord[] {
  return [...items].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    const tA = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
    const tB = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
    if (tA !== tB) return tA - tB;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Resolves the default playlist for a fresh visitor session:
 * prefers the entry marked `isDefault`, falling back to the first ordered item.
 */
export function resolveDefaultPlaylist(items: ManagedPlaylistRecord[]): ManagedPlaylistRecord | null {
  if (items.length === 0) return null;
  const sorted = sortManagedPlaylists(items);
  return sorted.find((item) => item.isDefault) ?? sorted[0] ?? null;
}

/**
 * Detects whether a Spotify playlist ID is already present (optionally ignoring one record ID during edit).
 */
export function isDuplicateSpotifyPlaylistId(
  items: ManagedPlaylistRecord[],
  spotifyPlaylistId: string,
  excludeRecordId?: string | null
): boolean {
  const target = spotifyPlaylistId.trim();
  return items.some(
    (item) => item.spotifyPlaylistId === target && item.id !== excludeRecordId
  );
}

/**
 * Moves a playlist one step up (-1) or down (+1) and returns re-indexed `sortOrder` values.
 */
export function reorderManagedPlaylists(
  items: ManagedPlaylistRecord[],
  recordId: string,
  direction: -1 | 1
): ManagedPlaylistRecord[] {
  const sorted = sortManagedPlaylists(items);
  const currentIdx = sorted.findIndex((item) => item.id === recordId);
  if (currentIdx < 0) return sorted;
  const targetIdx = currentIdx + direction;
  if (targetIdx < 0 || targetIdx >= sorted.length) return sorted;

  const swapped = [...sorted];
  const [moved] = swapped.splice(currentIdx, 1);
  swapped.splice(targetIdx, 0, moved);

  return swapped.map((item, idx) => ({
    ...item,
    sortOrder: idx,
  }));
}

/**
 * Determines which remaining playlist should automatically become Default after deleting `deletedId`.
 * Returns `null` if the deleted playlist was NOT default, or if no other playlists remain.
 */
export function pickReplacementDefaultAfterDelete(
  items: ManagedPlaylistRecord[],
  deletedId: string
): ManagedPlaylistRecord | null {
  const sorted = sortManagedPlaylists(items);
  const deletedItem = sorted.find((item) => item.id === deletedId);
  if (!deletedItem || !deletedItem.isDefault) return null;
  const remaining = sorted.filter((item) => item.id !== deletedId);
  return remaining[0] ?? null;
}

export const SPOTIFY_PLAYLIST_ID = '3DQEQis2vFIQQRT4VLHa3r';
export const SPOTIFY_PLAYLIST_URL = `https://open.spotify.com/playlist/${SPOTIFY_PLAYLIST_ID}`;
export const SPOTIFY_PLAYLIST_EMBED_URL = `https://open.spotify.com/embed/playlist/${SPOTIFY_PLAYLIST_ID}`;
export const SPOTIFY_ICON_URL = 'https://thesvg.org/icons/spotify/default.svg';
export const SPOTIFY_IFRAME_API_URL = 'https://open.spotify.com/embed/iframe-api/v1';

const SPOTIFY_ID_RE = /^[A-Za-z0-9]{15,30}$/;

export type SpotifySyncMode = 'api' | 'embed';

export type SpotifyFallbackReason =
  | 'not_configured'
  | 'rate_limited'
  | 'unauthorized'
  | 'api_error'
  | null;

export interface SpotifyTrackItem {
  id: string;
  uri: string;
  index: number;
  title: string;
  artists: string;
  albumName: string;
  albumCoverUrl: string | null;
  durationMs: number;
  spotifyUrl: string | null;
  previewUrl: string | null;
}

export interface SpotifyOwnerProfile {
  displayName: string;
  avatarUrl: string | null;
  profileUrl: string | null;
}

export type SpotifySyncSource = 'web_api' | 'embed_hydration';

export const DEFAULT_PLAYLIST_VOLUME = 1;
export const PLAYLIST_VOLUME_STORAGE_KEY = 'daffa_playlist_volume';

export interface SpotifyPlaylistPayload {
  mode: SpotifySyncMode;
  source?: SpotifySyncSource;
  reason: SpotifyFallbackReason;
  playlistId: string;
  playlistUrl: string;
  embedUrl: string;
  name: string;
  description: string;
  coverUrl: string | null;
  owner: SpotifyOwnerProfile | null;
  totalTracks: number;
  tracks: SpotifyTrackItem[];
  fetchedAt: string;
  retryAfterSec: number;
}

export interface SpotifyPlaybackState {
  isPaused: boolean;
  isBuffering: boolean;
  positionMs: number;
  durationMs: number;
  playingUri: string | null;
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PLAYLIST_VOLUME;
  return Math.max(0, Math.min(1, value));
}

export function isValidSpotifyId(id: string): boolean {
  return typeof id === 'string' && SPOTIFY_ID_RE.test(id.trim());
}

export function sanitizeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeSpotifyOpenUrl(raw: unknown): string | null {
  const safe = sanitizeHttpsUrl(raw);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    if (parsed.hostname !== 'open.spotify.com') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function formatDurationMs(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatTotalDurationMs(tracks: SpotifyTrackItem[]): string {
  const totalMs = tracks.reduce((sum, item) => sum + (item.durationMs > 0 ? item.durationMs : 0), 0);
  if (totalMs <= 0) return '';
  const totalMin = Math.round(totalMs / 60_000);
  if (totalMin >= 60) {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h}h ${m}m`;
  }
  return `${totalMin} min`;
}

export function normalizeSpotifyTrack(raw: unknown, fallbackIndex: number): SpotifyTrackItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const uri = typeof record.uri === 'string' && record.uri.startsWith('spotify:track:')
    ? record.uri
    : null;
  const title = typeof record.title === 'string' ? record.title.trim() : '';
  if (!uri || !title) return null;

  const rawId = typeof record.id === 'string' ? record.id.trim() : '';
  const id = rawId || `track-${fallbackIndex}`;
  const artists = typeof record.artists === 'string' ? record.artists.trim() : '';
  const albumName = typeof record.albumName === 'string' ? record.albumName.trim() : '';
  const albumCoverUrl = sanitizeHttpsUrl(record.albumCoverUrl);
  const durationMs =
    typeof record.durationMs === 'number' && Number.isFinite(record.durationMs) && record.durationMs > 0
      ? Math.round(record.durationMs)
      : 0;
  const spotifyUrl = sanitizeSpotifyOpenUrl(record.spotifyUrl);
  const previewUrl = sanitizeHttpsUrl(record.previewUrl);

  return {
    id,
    uri,
    index: typeof record.index === 'number' && Number.isInteger(record.index) ? record.index : fallbackIndex,
    title,
    artists,
    albumName,
    albumCoverUrl,
    durationMs,
    spotifyUrl,
    previewUrl,
  };
}

export function normalizeSpotifyPlaylistPayload(raw: unknown): SpotifyPlaylistPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;

  const rawId = typeof record.playlistId === 'string' ? record.playlistId.trim() : SPOTIFY_PLAYLIST_ID;
  const playlistId = isValidSpotifyId(rawId) ? rawId : SPOTIFY_PLAYLIST_ID;
  const mode: SpotifySyncMode = record.mode === 'api' ? 'api' : 'embed';

  const tracks: SpotifyTrackItem[] = [];
  if (Array.isArray(record.tracks)) {
    for (const item of record.tracks) {
      const normalized = normalizeSpotifyTrack(item, tracks.length);
      if (normalized) tracks.push(normalized);
    }
  }

  let owner: SpotifyOwnerProfile | null = null;
  if (record.owner && typeof record.owner === 'object') {
    const ownerRec = record.owner as Record<string, unknown>;
    const displayName = typeof ownerRec.displayName === 'string' ? ownerRec.displayName.trim() : '';
    if (displayName) {
      owner = {
        displayName,
        avatarUrl: sanitizeHttpsUrl(ownerRec.avatarUrl),
        profileUrl: sanitizeSpotifyOpenUrl(ownerRec.profileUrl),
      };
    }
  }

  const rawReason = record.reason;
  const reason: SpotifyFallbackReason =
    rawReason === 'not_configured' ||
    rawReason === 'rate_limited' ||
    rawReason === 'unauthorized' ||
    rawReason === 'api_error'
      ? rawReason
      : null;

  const resolvedMode: SpotifySyncMode = mode === 'api' && tracks.length > 0 ? 'api' : 'embed';

  const source = record.source === 'web_api' || record.source === 'embed_hydration'
    ? record.source
    : undefined;

  return {
    mode: resolvedMode,
    ...(source ? { source } : {}),
    reason: resolvedMode === 'api' ? null : reason ?? 'not_configured',
    playlistId,
    playlistUrl: sanitizeSpotifyOpenUrl(record.playlistUrl) || `https://open.spotify.com/playlist/${playlistId}`,
    embedUrl: sanitizeSpotifyOpenUrl(record.embedUrl) || `https://open.spotify.com/embed/playlist/${playlistId}`,
    name: typeof record.name === 'string' ? record.name.trim() : '',
    description: typeof record.description === 'string' ? record.description.trim() : '',
    coverUrl: sanitizeHttpsUrl(record.coverUrl),
    owner,
    totalTracks:
      typeof record.totalTracks === 'number' && Number.isFinite(record.totalTracks)
        ? Math.max(record.totalTracks, tracks.length)
        : tracks.length,
    tracks: resolvedMode === 'api' ? tracks : [],
    fetchedAt: typeof record.fetchedAt === 'string' ? record.fetchedAt : new Date().toISOString(),
    retryAfterSec:
      typeof record.retryAfterSec === 'number' && Number.isFinite(record.retryAfterSec) && record.retryAfterSec > 0
        ? Math.max(30, Math.min(300, Math.round(record.retryAfterSec)))
        : 90,
  };
}

export function normalizeSpotifyOEmbedPayload(
  raw: unknown,
  playlistId = SPOTIFY_PLAYLIST_ID
): SpotifyPlaylistPayload {
  const safeId = isValidSpotifyId(playlistId) ? playlistId : SPOTIFY_PLAYLIST_ID;
  const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const title = typeof record.title === 'string' ? record.title.trim() : '';
  const coverUrl = sanitizeHttpsUrl(record.thumbnail_url);

  return {
    mode: 'embed',
    reason: 'not_configured',
    playlistId: safeId,
    playlistUrl: `https://open.spotify.com/playlist/${safeId}`,
    embedUrl: `https://open.spotify.com/embed/playlist/${safeId}`,
    name: title,
    description: '',
    coverUrl,
    owner: null,
    totalTracks: 0,
    tracks: [],
    fetchedAt: new Date().toISOString(),
    retryAfterSec: 90,
  };
}

export function resolveTrackByUri(
  tracks: SpotifyTrackItem[],
  playingUri: string | null
): SpotifyTrackItem | null {
  if (!playingUri || tracks.length === 0) return null;
  const direct = tracks.find((t) => t.uri === playingUri);
  if (direct) return direct;
  const parts = playingUri.split(':');
  const idPart = parts.length === 3 && parts[1] === 'track' ? parts[2] : '';
  if (!idPart) return null;
  return tracks.find((t) => t.id === idPart) ?? null;
}

export function parseSpotifyEmbedPlaybackUpdate(event: unknown): Partial<SpotifyPlaybackState> | null {
  if (!event || typeof event !== 'object') return null;
  const raw = event as Record<string, unknown>;
  const data = raw.data && typeof raw.data === 'object' ? (raw.data as Record<string, unknown>) : raw;
  const update: Partial<SpotifyPlaybackState> = {};

  if (typeof data.isPaused === 'boolean') update.isPaused = data.isPaused;
  if (typeof data.isBuffering === 'boolean') update.isBuffering = data.isBuffering;
  if (typeof data.position === 'number' && Number.isFinite(data.position) && data.position >= 0) {
    update.positionMs = data.position;
  }
  if (typeof data.duration === 'number' && Number.isFinite(data.duration) && data.duration >= 0) {
    update.durationMs = data.duration;
  }
  if (typeof data.playingURI === 'string' && data.playingURI.startsWith('spotify:')) {
    update.playingUri = data.playingURI;
  }

  return Object.keys(update).length > 0 ? update : null;
}

export function shouldPollMetadata(params: {
  isVisible: boolean;
  isTabActive: boolean;
  lastFetchedAt: number;
  now: number;
  minIntervalMs: number;
}): boolean {
  if (!params.isVisible || !params.isTabActive) return false;
  if (params.lastFetchedAt <= 0) return true;
  return params.now - params.lastFetchedAt >= params.minIntervalMs;
}

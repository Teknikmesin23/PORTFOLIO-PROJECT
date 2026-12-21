const DEFAULT_PLAYLIST_ID = '3DQEQis2vFIQQRT4VLHa3r';
const PLAYLIST_ID_RE = /^[A-Za-z0-9]{15,30}$/;
const MAX_TRACK_PAGES = 50;
const API_CACHE_TTL_MS = 60_000;
const OEMBED_CACHE_TTL_MS = 60_000;
const FETCH_TIMEOUT_MS = 8_000;

let tokenCache = {
  value: '',
  expiresAt: 0,
};

const MAX_RESPONSE_CACHE_SIZE = 30;
const responseCache = new Map();

let rateLimitUntil = 0;

function getCachedResponse(key) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry;
}

function setCachedResponse(key, payload, ttlMs) {
  if (responseCache.size >= MAX_RESPONSE_CACHE_SIZE) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    payload,
    expiresAt: Date.now() + ttlMs,
  });
}

function sanitizeHttpsUrl(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeSpotifyOpenUrl(raw) {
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

function pickBestImage(images) {
  if (!Array.isArray(images) || images.length === 0) return null;
  const valid = images
    .map((img) => ({
      url: sanitizeHttpsUrl(img?.url),
      width: typeof img?.width === 'number' ? img.width : 0,
    }))
    .filter((img) => Boolean(img.url));
  if (valid.length === 0) return null;
  valid.sort((a, b) => Math.abs(a.width - 640) - Math.abs(b.width - 640));
  return valid[0].url;
}

function getConfiguredPlaylistId() {
  const envId = typeof process.env.SPOTIFY_PLAYLIST_ID === 'string'
    ? process.env.SPOTIFY_PLAYLIST_ID.trim()
    : '';
  return PLAYLIST_ID_RE.test(envId) ? envId : DEFAULT_PLAYLIST_ID;
}

function getCacheHeaders(maxAgeSec = 60) {
  return {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': `public, max-age=${maxAgeSec}, s-maxage=${maxAgeSec}, stale-while-revalidate=120`,
  };
}

async function fetchWithTimeout(url, init = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function parseRetryAfterSeconds(headerValue, fallback = 60) {
  if (!headerValue) return fallback;
  const parsed = Number.parseInt(String(headerValue), 10);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.min(parsed, 300);
  }
  return fallback;
}

async function getSpotifyAccessToken(clientId, clientSecret) {
  const now = Date.now();
  if (tokenCache.value && now < tokenCache.expiresAt - 60_000) {
    return tokenCache.value;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64');
  const res = await fetchWithTimeout('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (res.status === 429) {
    const retrySec = parseRetryAfterSeconds(res.headers.get('retry-after'), 60);
    const err = new Error('Spotify token rate limited');
    err.status = 429;
    err.retryAfterSec = retrySec;
    throw err;
  }

  if (!res.ok) {
    const err = new Error(`Spotify token request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  const json = await res.json();
  const accessToken = typeof json?.access_token === 'string' ? json.access_token : '';
  const expiresInSec = typeof json?.expires_in === 'number' ? json.expires_in : 3600;
  if (!accessToken) {
    throw new Error('Spotify token response missing access_token');
  }

  tokenCache = {
    value: accessToken,
    expiresAt: now + expiresInSec * 1000,
  };
  return accessToken;
}

const COVER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_COVER_CACHE_SIZE = 500;
const trackCoverCache = new Map();

function normalizeWhitespace(value) {
  return typeof value === 'string'
    ? value.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
}

function getCachedTrackCover(trackId) {
  const entry = trackCoverCache.get(trackId);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    trackCoverCache.delete(trackId);
    return undefined;
  }
  return entry.url;
}

function setCachedTrackCover(trackId, url) {
  if (trackCoverCache.size >= MAX_COVER_CACHE_SIZE) {
    const oldestKey = trackCoverCache.keys().next().value;
    if (oldestKey) trackCoverCache.delete(oldestKey);
  }
  trackCoverCache.set(trackId, { url, expiresAt: Date.now() + COVER_CACHE_TTL_MS });
}

async function fetchTrackCoverViaOEmbed(trackId) {
  const cached = getCachedTrackCover(trackId);
  if (cached !== undefined) return cached;

  try {
    const trackUrl = `https://open.spotify.com/track/${encodeURIComponent(trackId)}`;
    const oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(trackUrl)}`;
    const res = await fetchWithTimeout(
      oembedUrl,
      { headers: { Accept: 'application/json' } },
      4_500
    );
    if (!res.ok) {
      if (res.status === 404) setCachedTrackCover(trackId, null);
      return null;
    }
    const json = await res.json();
    const coverUrl = sanitizeHttpsUrl(json?.thumbnail_url);
    setCachedTrackCover(trackId, coverUrl);
    return coverUrl;
  } catch {
    return null;
  }
}

async function hydrateTrackCovers(tracks, concurrency = 10) {
  const results = new Array(tracks.length).fill(null);
  let cursor = 0;

  async function worker() {
    while (cursor < tracks.length) {
      const idx = cursor;
      cursor += 1;
      const track = tracks[idx];
      if (!track || track.albumCoverUrl || !PLAYLIST_ID_RE.test(track.id)) continue;
      const coverUrl = await fetchTrackCoverViaOEmbed(track.id);
      if (coverUrl) {
        results[idx] = coverUrl;
      }
    }
  }

  const workerCount = Math.min(concurrency, tracks.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  return tracks.map((track, idx) =>
    track.albumCoverUrl || !results[idx]
      ? track
      : { ...track, albumCoverUrl: results[idx] }
  );
}

async function fetchEmbedHydratedPlaylist(playlistId) {
  const playlistUrl = `https://open.spotify.com/playlist/${playlistId}`;
  const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`;

  const res = await fetchWithTimeout(
    embedUrl,
    {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioSpotifySync/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
    },
    FETCH_TIMEOUT_MS
  );
  if (!res.ok) {
    const err = new Error(`Spotify embed fetch failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  const html = await res.text();
  const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([^<]+)<\/script>/);
  if (!match || !match[1]) {
    throw new Error('Spotify embed missing __NEXT_DATA__ payload');
  }

  const parsed = JSON.parse(match[1]);
  const entity = parsed?.props?.pageProps?.state?.data?.entity;
  if (!entity || typeof entity !== 'object') {
    const err = new Error('Spotify embed payload missing entity');
    err.status = 502;
    throw err;
  }
  const hasTrackList = Array.isArray(entity.trackList) && entity.trackList.length > 0;

  const coverSources = Array.isArray(entity.coverArt?.sources) ? entity.coverArt.sources : [];
  const playlistCover = pickBestImage(coverSources);
  const name = normalizeWhitespace(entity.name || entity.title);
  const ownerName = normalizeWhitespace(entity.subtitle);

  if (!hasTrackList) {
    return {
      mode: 'embed',
      source: 'embed_hydration',
      reason: null,
      playlistId,
      playlistUrl,
      embedUrl,
      name,
      description: '',
      coverUrl: playlistCover,
      owner: ownerName
        ? {
            displayName: ownerName,
            avatarUrl: null,
            profileUrl: null,
          }
        : null,
      totalTracks: 0,
      tracks: [],
      fetchedAt: new Date().toISOString(),
      retryAfterSec: 90,
    };
  }

  const rawTracks = [];
  for (const item of entity.trackList) {
    if (!item || typeof item !== 'object') continue;
    const uri = typeof item.uri === 'string' && item.uri.startsWith('spotify:track:')
      ? item.uri
      : null;
    const title = normalizeWhitespace(item.title);
    if (!uri || !title) continue;
    const id = uri.split(':')[2] || `idx-${rawTracks.length}`;
    const artists = normalizeWhitespace(item.subtitle);
    const durationMs = typeof item.duration === 'number' && Number.isFinite(item.duration) && item.duration > 0
      ? Math.round(item.duration)
      : 0;
    const previewUrl = sanitizeHttpsUrl(item.audioPreview?.url);
    const spotifyUrl = PLAYLIST_ID_RE.test(id)
      ? `https://open.spotify.com/track/${id}`
      : null;

    rawTracks.push({
      id,
      uri,
      index: rawTracks.length,
      title,
      artists,
      albumName: '',
      albumCoverUrl: null,
      durationMs,
      spotifyUrl,
      previewUrl,
    });
  }

  if (rawTracks.length === 0) {
    return {
      mode: 'embed',
      source: 'embed_hydration',
      reason: null,
      playlistId,
      playlistUrl,
      embedUrl,
      name,
      description: '',
      coverUrl: playlistCover,
      owner: ownerName
        ? {
            displayName: ownerName,
            avatarUrl: null,
            profileUrl: null,
          }
        : null,
      totalTracks: 0,
      tracks: [],
      fetchedAt: new Date().toISOString(),
      retryAfterSec: 90,
    };
  }

  const tracks = await hydrateTrackCovers(rawTracks, 10);

  return {
    mode: 'api',
    source: 'embed_hydration',
    reason: null,
    playlistId,
    playlistUrl,
    embedUrl,
    name,
    description: '',
    coverUrl: playlistCover,
    owner: ownerName
      ? {
          displayName: ownerName,
          avatarUrl: null,
          profileUrl: null,
        }
      : null,
    totalTracks: tracks.length,
    tracks,
    fetchedAt: new Date().toISOString(),
    retryAfterSec: 120,
  };
}

async function fetchOEmbedFallback(playlistId, reason, retryAfterSec = 60) {
  const playlistUrl = `https://open.spotify.com/playlist/${playlistId}`;
  const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`;
  let title = '';
  let coverUrl = null;

  try {
    const oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(playlistUrl)}`;
    const res = await fetchWithTimeout(oembedUrl, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const json = await res.json();
      if (typeof json?.title === 'string') {
        title = json.title.trim();
      }
      coverUrl = sanitizeHttpsUrl(json?.thumbnail_url);
    }
  } catch {
    // Keep title empty and coverUrl null; embed iframe itself renders Spotify's live info.
  }

  return {
    mode: 'embed',
    reason,
    playlistId,
    playlistUrl,
    embedUrl,
    name: title,
    description: '',
    coverUrl,
    owner: null,
    totalTracks: 0,
    tracks: [],
    fetchedAt: new Date().toISOString(),
    retryAfterSec,
  };
}

function mapTrackItem(entry, fallbackIndex) {
  const track = entry?.track;
  if (!track || typeof track !== 'object') return null;
  if (track.is_local) return null;

  const id = typeof track.id === 'string' && PLAYLIST_ID_RE.test(track.id) ? track.id : null;
  const uri = typeof track.uri === 'string' && track.uri.startsWith('spotify:track:')
    ? track.uri
    : id
      ? `spotify:track:${id}`
      : null;
  const title = typeof track.name === 'string' ? track.name.trim() : '';
  if (!uri || !title) return null;

  const artists = Array.isArray(track.artists)
    ? track.artists
        .map((artist) => (typeof artist?.name === 'string' ? artist.name.trim() : ''))
        .filter(Boolean)
        .join(', ')
    : '';

  const albumName = typeof track.album?.name === 'string' ? track.album.name.trim() : '';
  const albumCoverUrl = pickBestImage(track.album?.images);
  const durationMs = typeof track.duration_ms === 'number' && Number.isFinite(track.duration_ms) && track.duration_ms > 0
    ? Math.round(track.duration_ms)
    : 0;
  const spotifyUrl = sanitizeSpotifyOpenUrl(track.external_urls?.spotify);
  const previewUrl = sanitizeHttpsUrl(track.preview_url);

  return {
    id: id || `idx-${fallbackIndex}`,
    uri,
    index: fallbackIndex,
    title,
    artists,
    albumName,
    albumCoverUrl,
    durationMs,
    spotifyUrl,
    previewUrl,
  };
}

async function fetchFullPlaylist(playlistId, accessToken) {
  const authHeaders = {
    Authorization: `Bearer ${accessToken}`,
    Accept: 'application/json',
  };

  const playlistEndpoint = `https://api.spotify.com/v1/playlists/${encodeURIComponent(playlistId)}?fields=${encodeURIComponent(
    'id,name,description,images,external_urls,owner(id,display_name,external_urls),tracks(total,next,items(track(id,uri,name,is_local,duration_ms,preview_url,external_urls,artists(name),album(name,images))))'
  )}`;

  const playlistRes = await fetchWithTimeout(playlistEndpoint, { headers: authHeaders });
  if (playlistRes.status === 429) {
    const err = new Error('Spotify playlist rate limited');
    err.status = 429;
    err.retryAfterSec = parseRetryAfterSeconds(playlistRes.headers.get('retry-after'), 60);
    throw err;
  }
  if (!playlistRes.ok) {
    const err = new Error(`Spotify playlist request failed (${playlistRes.status})`);
    err.status = playlistRes.status;
    throw err;
  }

  const playlistJson = await playlistRes.json();
  const tracks = [];
  const firstItems = Array.isArray(playlistJson?.tracks?.items) ? playlistJson.tracks.items : [];
  for (const item of firstItems) {
    const mapped = mapTrackItem(item, tracks.length);
    if (mapped) tracks.push(mapped);
  }

  // Follow pagination across all remaining pages strictly on api.spotify.com
  let nextUrl = sanitizeHttpsUrl(playlistJson?.tracks?.next);
  let pagesFetched = 1;
  while (nextUrl && pagesFetched < MAX_TRACK_PAGES) {
    let parsedNext;
    try {
      parsedNext = new URL(nextUrl);
    } catch {
      break;
    }
    if (parsedNext.hostname !== 'api.spotify.com') break;

    const pageRes = await fetchWithTimeout(parsedNext.toString(), { headers: authHeaders });
    if (pageRes.status === 429) {
      const err = new Error('Spotify tracks page rate limited');
      err.status = 429;
      err.retryAfterSec = parseRetryAfterSeconds(pageRes.headers.get('retry-after'), 60);
      throw err;
    }
    if (!pageRes.ok) break;

    const pageJson = await pageRes.json();
    const pageItems = Array.isArray(pageJson?.items) ? pageJson.items : [];
    for (const item of pageItems) {
      const mapped = mapTrackItem(item, tracks.length);
      if (mapped) tracks.push(mapped);
    }
    nextUrl = sanitizeHttpsUrl(pageJson?.next);
    pagesFetched += 1;
  }

  // Fetch official owner avatar ONLY if Spotify API exposes it
  const ownerId = typeof playlistJson?.owner?.id === 'string' ? playlistJson.owner.id.trim() : '';
  const ownerDisplayName = typeof playlistJson?.owner?.display_name === 'string'
    ? playlistJson.owner.display_name.trim()
    : '';
  const ownerProfileUrl = sanitizeSpotifyOpenUrl(playlistJson?.owner?.external_urls?.spotify);
  let ownerAvatarUrl = null;

  if (ownerId && /^[A-Za-z0-9._-]+$/.test(ownerId)) {
    try {
      const ownerRes = await fetchWithTimeout(
        `https://api.spotify.com/v1/users/${encodeURIComponent(ownerId)}`,
        { headers: authHeaders },
        5_000
      );
      if (ownerRes.ok) {
        const ownerJson = await ownerRes.json();
        ownerAvatarUrl = pickBestImage(ownerJson?.images);
      }
    } catch {
      ownerAvatarUrl = null;
    }
  }

  const playlistUrl = sanitizeSpotifyOpenUrl(playlistJson?.external_urls?.spotify)
    || `https://open.spotify.com/playlist/${playlistId}`;
  const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`;

  return {
    mode: 'api',
    source: 'web_api',
    reason: null,
    playlistId,
    playlistUrl,
    embedUrl,
    name: typeof playlistJson?.name === 'string' ? normalizeWhitespace(playlistJson.name) : '',
    description: typeof playlistJson?.description === 'string' ? normalizeWhitespace(playlistJson.description) : '',
    coverUrl: pickBestImage(playlistJson?.images),
    owner: ownerDisplayName
      ? {
          displayName: ownerDisplayName,
          avatarUrl: ownerAvatarUrl,
          profileUrl: ownerProfileUrl,
        }
      : null,
    totalTracks: typeof playlistJson?.tracks?.total === 'number'
      ? Math.max(playlistJson.tracks.total, tracks.length)
      : tracks.length,
    tracks,
    fetchedAt: new Date().toISOString(),
    retryAfterSec: 90,
  };
}

async function fetchEmbedHydratedWithRetry(playlistId) {
  try {
    return await fetchEmbedHydratedPlaylist(playlistId);
  } catch (firstErr) {
    const st = typeof firstErr?.status === 'number' ? firstErr.status : 0;
    if (st === 404 || st === 401 || st === 403) throw firstErr;
    return await fetchEmbedHydratedPlaylist(playlistId);
  }
}

async function fetchOEmbedPreviewMeta(playlistId) {
  const playlistUrl = `https://open.spotify.com/playlist/${playlistId}`;
  const oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(playlistUrl)}`;
  let res;
  try {
    res = await fetchWithTimeout(oembedUrl, { headers: { Accept: 'application/json' } });
  } catch (networkErr) {
    const err = new Error('Spotify oEmbed request failed');
    err.status = networkErr?.name === 'AbortError' ? 504 : 502;
    throw err;
  }
  if (!res.ok) {
    const err = new Error(`Spotify oEmbed request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  const json = await res.json();
  const title = typeof json?.title === 'string' ? normalizeWhitespace(json.title) : '';
  const coverUrl = sanitizeHttpsUrl(json?.thumbnail_url);
  if (!title) {
    const err = new Error('Spotify playlist metadata unavailable');
    err.status = 502;
    throw err;
  }
  return {
    mode: 'embed',
    source: 'oembed',
    reason: null,
    playlistId,
    playlistUrl,
    embedUrl: `https://open.spotify.com/embed/playlist/${playlistId}`,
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

function jsonError(status, errorCode, message) {
  return new Response(
    JSON.stringify({
      error: message,
      errorCode,
    }),
    {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    }
  );
}

function mapSpotifyErrorCode(status) {
  if (status === 404) return { httpStatus: 404, errorCode: 'not_found', message: 'Playlist tidak ditemukan atau bersifat privat.' };
  if (status === 401 || status === 403) return { httpStatus: 403, errorCode: 'private_or_forbidden', message: 'Playlist tidak dapat diakses (mungkin privat atau dibatasi).' };
  if (status === 429) return { httpStatus: 429, errorCode: 'rate_limited', message: 'Terlalu banyak permintaan ke Spotify. Coba lagi sebentar.' };
  if (status === 408 || status === 504) return { httpStatus: 504, errorCode: 'spotify_timeout', message: 'Koneksi ke Spotify terlalu lama. Silakan coba klik Pratinjau lagi.' };
  return { httpStatus: 502, errorCode: 'spotify_unavailable', message: 'Metadata playlist Spotify sedang tidak dapat dimuat. Silakan coba lagi.' };
}

export default async function handler(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'content-type': 'application/json; charset=utf-8', allow: 'GET, HEAD' },
    });
  }

  let requestedPlaylistId = '';
  let isPreview = false;
  try {
    const reqUrl = new URL(request.url, 'http://localhost');
    const rawId = (reqUrl.searchParams.get('playlistId') || '').trim();
    if (rawId) {
      if (!PLAYLIST_ID_RE.test(rawId)) {
        return jsonError(400, 'invalid_playlist_id', 'ID playlist Spotify tidak valid.');
      }
      requestedPlaylistId = rawId;
    }
    const previewFlag = (reqUrl.searchParams.get('preview') || '').trim();
    isPreview = previewFlag === '1' || previewFlag === 'true';
  } catch {
    return jsonError(400, 'invalid_request', 'Permintaan playlist tidak valid.');
  }

  const playlistId = requestedPlaylistId || getConfiguredPlaylistId();
  const clientId = typeof process.env.SPOTIFY_CLIENT_ID === 'string'
    ? process.env.SPOTIFY_CLIENT_ID.trim()
    : '';
  const clientSecret = typeof process.env.SPOTIFY_CLIENT_SECRET === 'string'
    ? process.env.SPOTIFY_CLIENT_SECRET.trim()
    : '';
  const cacheKey = `${playlistId}:${clientId && clientSecret ? 'api' : 'hydrated'}:${isPreview ? 'preview' : 'full'}`;
  const now = Date.now();

  const cached = getCachedResponse(cacheKey);
  if (cached) {
    return new Response(JSON.stringify(cached.payload), {
      status: 200,
      headers: getCacheHeaders(Math.max(10, Math.floor((cached.expiresAt - now) / 1000))),
    });
  }

  if (now < rateLimitUntil && !isPreview) {
    const fallbackCached = getCachedResponse(`${playlistId}:api:full`) || getCachedResponse(`${playlistId}:hydrated:full`);
    if (fallbackCached) {
      return new Response(JSON.stringify(fallbackCached.payload), {
        status: 200,
        headers: getCacheHeaders(Math.max(15, Math.ceil((rateLimitUntil - now) / 1000))),
      });
    }
  }

  if (!clientId || !clientSecret) {
    try {
      const hydrated = await fetchEmbedHydratedWithRetry(playlistId);
      setCachedResponse(cacheKey, hydrated, API_CACHE_TTL_MS * 2);
      return new Response(JSON.stringify(hydrated), {
        status: 200,
        headers: getCacheHeaders(120),
      });
    } catch (hydrateErr) {
      if (isPreview) {
        try {
          const oembedPreview = await fetchOEmbedPreviewMeta(playlistId);
          setCachedResponse(cacheKey, oembedPreview, OEMBED_CACHE_TTL_MS);
          return new Response(JSON.stringify(oembedPreview), {
            status: 200,
            headers: getCacheHeaders(60),
          });
        } catch (oembedErr) {
          const mapped = mapSpotifyErrorCode(
            typeof oembedErr?.status === 'number'
              ? oembedErr.status
              : typeof hydrateErr?.status === 'number'
                ? hydrateErr.status
                : hydrateErr?.name === 'AbortError'
                  ? 504
                  : 502
          );
          return jsonError(mapped.httpStatus, mapped.errorCode, mapped.message);
        }
      }
      const fallback = await fetchOEmbedFallback(playlistId, 'not_configured', 90);
      setCachedResponse(cacheKey, fallback, OEMBED_CACHE_TTL_MS);
      return new Response(JSON.stringify(fallback), {
        status: 200,
        headers: getCacheHeaders(60),
      });
    }
  }

  try {
    const accessToken = await getSpotifyAccessToken(clientId, clientSecret);
    let payload = await fetchFullPlaylist(playlistId, accessToken);
    if (payload.tracks.length === 0) {
      try {
        const hydrated = await fetchEmbedHydratedWithRetry(playlistId);
        if (hydrated.tracks.length > 0) {
          payload = {
            ...hydrated,
            name: payload.name || hydrated.name,
            description: payload.description || hydrated.description,
            coverUrl: payload.coverUrl || hydrated.coverUrl,
            owner: payload.owner || hydrated.owner,
            totalTracks: Math.max(payload.totalTracks, hydrated.tracks.length),
          };
        }
      } catch {
        // Keep the valid Web API metadata payload when embed hydration is unavailable.
      }
    }
    setCachedResponse(cacheKey, payload, API_CACHE_TTL_MS);
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: getCacheHeaders(60),
    });
  } catch (err) {
    const status = typeof err?.status === 'number' ? err.status : 0;
    const retrySec = typeof err?.retryAfterSec === 'number' ? err.retryAfterSec : 60;
    if (status === 429) {
      rateLimitUntil = Date.now() + retrySec * 1000;
    }

    if (isPreview && (status === 404 || status === 401 || status === 403)) {
      const mapped = mapSpotifyErrorCode(status);
      return jsonError(mapped.httpStatus, mapped.errorCode, mapped.message);
    }

    try {
      const hydrated = await fetchEmbedHydratedWithRetry(playlistId);
      setCachedResponse(cacheKey, hydrated, Math.max(API_CACHE_TTL_MS, retrySec * 1000));
      return new Response(JSON.stringify(hydrated), {
        status: 200,
        headers: getCacheHeaders(120),
      });
    } catch (hydrateErr) {
      if (isPreview) {
        try {
          const oembedPreview = await fetchOEmbedPreviewMeta(playlistId);
          setCachedResponse(cacheKey, oembedPreview, OEMBED_CACHE_TTL_MS);
          return new Response(JSON.stringify(oembedPreview), {
            status: 200,
            headers: getCacheHeaders(60),
          });
        } catch (oembedErr) {
          const mapped = mapSpotifyErrorCode(
            typeof oembedErr?.status === 'number'
              ? oembedErr.status
              : status ||
                  (typeof hydrateErr?.status === 'number'
                    ? hydrateErr.status
                    : hydrateErr?.name === 'AbortError'
                      ? 504
                      : 502)
          );
          return jsonError(mapped.httpStatus, mapped.errorCode, mapped.message);
        }
      }
      const reason = status === 429
        ? 'rate_limited'
        : status === 401 || status === 403
          ? 'unauthorized'
          : 'api_error';
      const fallback = await fetchOEmbedFallback(playlistId, reason, retrySec);
      setCachedResponse(cacheKey, fallback, Math.min(retrySec * 1000, OEMBED_CACHE_TTL_MS));
      return new Response(JSON.stringify(fallback), {
        status: 200,
        headers: getCacheHeaders(30),
      });
    }
  }
}

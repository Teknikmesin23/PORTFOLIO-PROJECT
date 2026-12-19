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

let responseCache = {
  key: '',
  expiresAt: 0,
  payload: null,
};

let rateLimitUntil = 0;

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
    reason: null,
    playlistId,
    playlistUrl,
    embedUrl,
    name: typeof playlistJson?.name === 'string' ? playlistJson.name.trim() : '',
    description: typeof playlistJson?.description === 'string' ? playlistJson.description.trim() : '',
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

export default async function handler(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'content-type': 'application/json; charset=utf-8', allow: 'GET, HEAD' },
    });
  }

  const playlistId = getConfiguredPlaylistId();
  const clientId = typeof process.env.SPOTIFY_CLIENT_ID === 'string'
    ? process.env.SPOTIFY_CLIENT_ID.trim()
    : '';
  const clientSecret = typeof process.env.SPOTIFY_CLIENT_SECRET === 'string'
    ? process.env.SPOTIFY_CLIENT_SECRET.trim()
    : '';
  const cacheKey = `${playlistId}:${clientId && clientSecret ? 'api' : 'embed'}`;
  const now = Date.now();

  if (responseCache.key === cacheKey && responseCache.payload && now < responseCache.expiresAt) {
    return new Response(JSON.stringify(responseCache.payload), {
      status: 200,
      headers: getCacheHeaders(Math.max(10, Math.floor((responseCache.expiresAt - now) / 1000))),
    });
  }

  if (now < rateLimitUntil && responseCache.payload) {
    return new Response(JSON.stringify(responseCache.payload), {
      status: 200,
      headers: getCacheHeaders(Math.max(15, Math.ceil((rateLimitUntil - now) / 1000))),
    });
  }

  if (!clientId || !clientSecret) {
    const fallback = await fetchOEmbedFallback(playlistId, 'not_configured', 90);
    responseCache = {
      key: cacheKey,
      expiresAt: now + OEMBED_CACHE_TTL_MS,
      payload: fallback,
    };
    return new Response(JSON.stringify(fallback), {
      status: 200,
      headers: getCacheHeaders(60),
    });
  }

  try {
    const accessToken = await getSpotifyAccessToken(clientId, clientSecret);
    const payload = await fetchFullPlaylist(playlistId, accessToken);
    responseCache = {
      key: cacheKey,
      expiresAt: now + API_CACHE_TTL_MS,
      payload,
    };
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
    const reason = status === 429
      ? 'rate_limited'
      : status === 401 || status === 403
        ? 'unauthorized'
        : 'api_error';
    const fallback = await fetchOEmbedFallback(playlistId, reason, retrySec);
    responseCache = {
      key: cacheKey,
      expiresAt: now + Math.min(retrySec * 1000, OEMBED_CACHE_TTL_MS),
      payload: fallback,
    };
    return new Response(JSON.stringify(fallback), {
      status: 200,
      headers: getCacheHeaders(30),
    });
  }
}

export const SPOTIFY_WEB_PLAYBACK_SDK_URL = 'https://sdk.scdn.co/spotify-player.js';
export const SPOTIFY_ACCOUNTS_AUTH_URL = 'https://accounts.spotify.com/authorize';
export const SPOTIFY_ACCOUNTS_TOKEN_URL = 'https://accounts.spotify.com/api/token';
export const SPOTIFY_WEB_API_BASE = 'https://api.spotify.com/v1';

export const SPOTIFY_PKCE_SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-modify-playback-state',
  'user-read-playback-state',
].join(' ');

export const SPOTIFY_SDK_SESSION_KEY = 'daffa_spotify_sdk_session_v1';
export const SPOTIFY_PKCE_VERIFIER_KEY = 'daffa_spotify_pkce_verifier_v1';
export const SPOTIFY_PKCE_STATE_KEY = 'daffa_spotify_pkce_state_v1';
export const SPOTIFY_FIXED_LOCAL_VOLUME = 1;

export interface SpotifySdkSession {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number;
  scope: string;
}

export type SpotifyAuthErrorCode =
  | 'cancelled'
  | 'state_mismatch'
  | 'missing_verifier'
  | 'token_exchange_failed'
  | 'network';

export interface SpotifyPkceCallbackResult {
  handled: boolean;
  session: SpotifySdkSession | null;
  error?: SpotifyAuthErrorCode;
}

export interface SpotifyTokenLookupResult {
  token: string | null;
  expired: boolean;
}

export interface SpotifySdkTrackMeta {
  uri: string;
  name: string;
  duration_ms: number;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    images: Array<{ url: string }>;
  };
}

export interface SpotifySdkPlaybackState {
  paused: boolean;
  position: number;
  duration: number;
  loading?: boolean;
  track_window?: {
    current_track?: SpotifySdkTrackMeta;
  };
}

export interface SpotifyPlayerInstance {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  addListener: (event: string, cb: (payload: unknown) => void) => boolean;
  removeListener: (event: string, cb?: (payload: unknown) => void) => boolean;
  getCurrentState: () => Promise<SpotifySdkPlaybackState | null>;
  setName: (name: string) => Promise<void>;
  getVolume: () => Promise<number>;
  setVolume: (volume: number) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  togglePlay: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  previousTrack: () => Promise<void>;
  nextTrack: () => Promise<void>;
  activateElement?: () => Promise<void>;
}

interface SpotifyPlayerConstructorOptions {
  name: string;
  getOAuthToken: (cb: (token: string) => void) => void;
  volume?: number;
}

declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady?: () => void;
    Spotify?: {
      Player: new (options: SpotifyPlayerConstructorOptions) => SpotifyPlayerInstance;
    };
  }
}

export function getSpotifyPublicClientId(): string {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const raw = metaEnv?.VITE_SPOTIFY_CLIENT_ID ?? '';
  return raw.trim();
}

export function getSpotifyRedirectUri(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/`;
}

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generateRandomString(byteLength = 48): string {
  const buffer = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(buffer);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      buffer[i] = Math.floor(Math.random() * 256);
    }
  }
  return base64UrlEncode(buffer);
}

export async function generateCodeChallenge(codeVerifier: string): Promise<string> {
  const encoded = new TextEncoder().encode(codeVerifier);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return base64UrlEncode(new Uint8Array(digest));
}

export function readStoredSdkSession(): SpotifySdkSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SPOTIFY_SDK_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SpotifySdkSession>;
    if (!parsed || typeof parsed.accessToken !== 'string' || !parsed.accessToken) return null;
    if (typeof parsed.expiresAt !== 'number' || !Number.isFinite(parsed.expiresAt)) return null;
    return {
      accessToken: parsed.accessToken,
      refreshToken: typeof parsed.refreshToken === 'string' ? parsed.refreshToken : null,
      expiresAt: parsed.expiresAt,
      scope: typeof parsed.scope === 'string' ? parsed.scope : '',
    };
  } catch {
    return null;
  }
}

export function saveSdkSession(session: SpotifySdkSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SPOTIFY_SDK_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function clearSdkSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SPOTIFY_SDK_SESSION_KEY);
    window.sessionStorage.removeItem(SPOTIFY_PKCE_VERIFIER_KEY);
    window.sessionStorage.removeItem(SPOTIFY_PKCE_STATE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isSessionExpired(session: SpotifySdkSession, bufferMs = 60_000): boolean {
  return Date.now() >= session.expiresAt - bufferMs;
}

export interface SpotifyLoginStartResult {
  ok: boolean;
  reason?: 'missing_client_id' | 'crypto_unavailable' | 'storage_blocked';
}

export async function startSpotifyPkceLogin(clientId: string): Promise<SpotifyLoginStartResult> {
  if (typeof window === 'undefined' || !clientId) {
    return { ok: false, reason: 'missing_client_id' };
  }
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return { ok: false, reason: 'crypto_unavailable' };
  }
  const verifier = generateRandomString(48);
  const state = generateRandomString(24);
  let challenge: string;
  try {
    challenge = await generateCodeChallenge(verifier);
  } catch {
    return { ok: false, reason: 'crypto_unavailable' };
  }
  const redirectUri = getSpotifyRedirectUri();

  try {
    window.sessionStorage.setItem(SPOTIFY_PKCE_VERIFIER_KEY, verifier);
    window.sessionStorage.setItem(SPOTIFY_PKCE_STATE_KEY, state);
  } catch {
    return { ok: false, reason: 'storage_blocked' };
  }

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
    scope: SPOTIFY_PKCE_SCOPES,
  });

  window.location.assign(`${SPOTIFY_ACCOUNTS_AUTH_URL}?${params.toString()}`);
  return { ok: true };
}

export async function exchangeSpotifyPkceCallback(
  clientId: string
): Promise<SpotifyPkceCallbackResult> {
  if (typeof window === 'undefined' || !clientId) {
    return { handled: false, session: null };
  }
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (!code && !error) {
    return { handled: false, session: null };
  }

  let expectedState: string | null = null;
  let verifier: string | null = null;
  try {
    expectedState = window.sessionStorage.getItem(SPOTIFY_PKCE_STATE_KEY);
    verifier = window.sessionStorage.getItem(SPOTIFY_PKCE_VERIFIER_KEY);
  } catch {
    return { handled: true, session: null, error: 'state_mismatch' };
  }

  // Clean callback query params immediately without reloading
  url.searchParams.delete('code');
  url.searchParams.delete('state');
  url.searchParams.delete('error');
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);

  try {
    window.sessionStorage.removeItem(SPOTIFY_PKCE_VERIFIER_KEY);
    window.sessionStorage.removeItem(SPOTIFY_PKCE_STATE_KEY);
  } catch {
    // ignore
  }

  // Only consume callbacks that match our stored PKCE state
  if (!expectedState || !returnedState || returnedState !== expectedState) {
    return { handled: true, session: null, error: 'state_mismatch' };
  }

  if (error) {
    return { handled: true, session: null, error: 'cancelled' };
  }

  if (!code || !verifier) {
    return { handled: true, session: null, error: 'missing_verifier' };
  }

  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'authorization_code',
    code,
    redirect_uri: getSpotifyRedirectUri(),
    code_verifier: verifier,
  });

  try {
    const res = await fetch(SPOTIFY_ACCOUNTS_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) {
      return { handled: true, session: null, error: 'token_exchange_failed' };
    }
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
    };
    if (!data.access_token || !data.expires_in) {
      return { handled: true, session: null, error: 'token_exchange_failed' };
    }
    const session: SpotifySdkSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? null,
      expiresAt: Date.now() + data.expires_in * 1000,
      scope: data.scope ?? SPOTIFY_PKCE_SCOPES,
    };
    saveSdkSession(session);
    return { handled: true, session };
  } catch {
    return { handled: true, session: null, error: 'network' };
  }
}

export async function refreshSpotifySdkToken(
  clientId: string,
  session: SpotifySdkSession
): Promise<SpotifySdkSession | null> {
  if (!clientId || !session.refreshToken) return null;
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'refresh_token',
    refresh_token: session.refreshToken,
  });

  try {
    const res = await fetch(SPOTIFY_ACCOUNTS_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
    };
    if (!data.access_token || !data.expires_in) return null;
    const updated: SpotifySdkSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
      scope: data.scope ?? session.scope,
    };
    saveSdkSession(updated);
    return updated;
  } catch {
    return null;
  }
}

export async function getValidSpotifySdkTokenResult(
  clientId: string
): Promise<SpotifyTokenLookupResult> {
  const session = readStoredSdkSession();
  if (!session) return { token: null, expired: false };
  if (!isSessionExpired(session)) return { token: session.accessToken, expired: false };
  const refreshed = await refreshSpotifySdkToken(clientId, session);
  if (refreshed) return { token: refreshed.accessToken, expired: false };
  clearSdkSession();
  return { token: null, expired: true };
}

export async function getValidSpotifySdkToken(clientId: string): Promise<string | null> {
  const result = await getValidSpotifySdkTokenResult(clientId);
  return result.token;
}

// Only load the official SDK when a connected listener requires it. Share in-flight loads;
// remove an unsuccessful script so a network/CSP interruption can be retried without a reload.
let sdkLoadPromise: Promise<boolean> | null = null;

export function loadSpotifyWebPlaybackSdk(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Spotify?.Player) return Promise.resolve(true);
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise<boolean>((resolve) => {
    let settled = false;
    const previousReady = window.onSpotifyWebPlaybackSDKReady;
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SPOTIFY_WEB_PLAYBACK_SDK_URL}"]`
    );
    const script = existing ?? document.createElement('script');
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      script.removeEventListener('error', onError);
      script.removeEventListener('load', onLoad);
      if (window.onSpotifyWebPlaybackSDKReady === onReady) {
        window.onSpotifyWebPlaybackSDKReady = previousReady;
      }
      if (!ok) script.remove();
      resolve(ok);
    };
    const onError = () => finish(false);
    const onLoad = () => { if (window.Spotify?.Player) finish(true); };
    const onReady = () => {
      try { previousReady?.(); } finally { finish(Boolean(window.Spotify?.Player)); }
    };
    const timer = window.setTimeout(() => finish(false), 15_000);
    window.onSpotifyWebPlaybackSDKReady = onReady;
    script.addEventListener('error', onError);
    script.addEventListener('load', onLoad);
    if (!existing) {
      script.src = SPOTIFY_WEB_PLAYBACK_SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  }).finally(() => { sdkLoadPromise = null; });

  return sdkLoadPromise;
}

export async function startSdkPlaybackOnDevice(params: {
  accessToken: string;
  deviceId: string;
  trackUri: string;
  playlistUri?: string;
  positionMs?: number;
}): Promise<{ ok: boolean; status: number }> {
  const { accessToken, deviceId, trackUri, playlistUri, positionMs = 0 } = params;
  const body = playlistUri
    ? {
        context_uri: playlistUri,
        offset: { uri: trackUri },
        position_ms: Math.max(0, Math.floor(positionMs)),
      }
    : {
        uris: [trackUri],
        position_ms: Math.max(0, Math.floor(positionMs)),
      };

  try {
    const res = await fetch(
      `${SPOTIFY_WEB_API_BASE}/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );
    return { ok: res.ok || res.status === 204, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

export async function transferSdkPlaybackToDevice(params: {
  accessToken: string;
  deviceId: string;
  play?: boolean;
}): Promise<{ ok: boolean; status: number }> {
  const { accessToken, deviceId, play = false } = params;
  try {
    const res = await fetch(`${SPOTIFY_WEB_API_BASE}/me/player`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        device_ids: [deviceId],
        play,
      }),
    });
    return { ok: res.ok || res.status === 204, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

export function computeEffectivePlayableDurationMs(params: {
  isSdkActive: boolean;
  reportedDurationMs: number;
  trackDurationMs: number;
}): number {
  const { isSdkActive, reportedDurationMs, trackDurationMs } = params;
  if (isSdkActive && reportedDurationMs > 0) {
    return reportedDurationMs;
  }
  return Math.max(0, trackDurationMs);
}

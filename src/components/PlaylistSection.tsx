import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useLocale } from '@/src/context/PreferencesContext';
import type { SupportedLanguage } from '@/src/utils/portfolio';
import {
  SPOTIFY_ICON_URL,
  SPOTIFY_IFRAME_API_URL,
  SPOTIFY_PLAYLIST_EMBED_URL,
  SPOTIFY_PLAYLIST_ID,
  SPOTIFY_PLAYLIST_URL,
  formatDurationMs,
  formatTotalDurationMs,
  normalizeSpotifyOEmbedPayload,
  normalizeSpotifyPlaylistPayload,
  parseSpotifyEmbedPlaybackUpdate,
  resolveTrackByUri,
  shouldPollMetadata,
  type SpotifyPlaybackState,
  type SpotifyPlaylistPayload,
  type SpotifyTrackItem,
} from '@/src/utils/spotifyPlaylist';

interface SpotifyEmbedController {
  loadUri: (uri: string, options?: { preferVideo?: boolean; startAt?: number }) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  destroy: () => void;
  addListener: (eventName: string, cb: (event: unknown) => void) => void;
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number; theme?: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIFrameAPI) => void;
    __spotifyIframeApi?: SpotifyIFrameAPI;
  }
}

const PLAYLIST_COPY: Record<
  SupportedLanguage,
  {
    eyebrow: string;
    fallbackHeading: string;
    descriptionEmbed: string;
    descriptionApi: string;
    note: string;
    nowPlaying: string;
    tracksHeader: string;
    previewLabel: string;
    trackLengthLabel: string;
    manualPlayTag: string;
    readyStatus: string;
    playingStatus: string;
    bufferingStatus: string;
    playAria: string;
    pauseAria: string;
    prevAria: string;
    nextAria: string;
    seekAria: string;
    playlistLinkAria: string;
  }
> = {
  en: {
    eyebrow: '09 · Spotify Playlist',
    fallbackHeading: 'Spotify Playlist',
    descriptionEmbed:
      'Live playlist loaded directly from Spotify. Play tracks manually inside this single panel.',
    descriptionApi:
      'Live tracks synchronized directly from Spotify. Select any row to play inside this panel.',
    note: 'Manual Playback',
    nowPlaying: 'Now Playing',
    tracksHeader: 'Playlist Tracks',
    previewLabel: 'Playable preview',
    trackLengthLabel: 'Track length',
    manualPlayTag: 'MANUAL PLAY',
    readyStatus: 'Select a track or press play',
    playingStatus: 'Playing',
    bufferingStatus: 'Buffering…',
    playAria: 'Play track',
    pauseAria: 'Pause track',
    prevAria: 'Previous track',
    nextAria: 'Next track',
    seekAria: 'Seek playback position',
    playlistLinkAria: 'View playlist on Spotify',
  },
  id: {
    eyebrow: '09 · Playlist Spotify',
    fallbackHeading: 'Playlist Spotify',
    descriptionEmbed:
      'Playlist langsung dari Spotify. Putar lagu secara manual di dalam panel ini.',
    descriptionApi:
      'Daftar lagu tersinkron langsung dari Spotify. Pilih lagu untuk memutar di panel ini.',
    note: 'Putar Manual',
    nowPlaying: 'Sedang Diputar',
    tracksHeader: 'Daftar Lagu',
    previewLabel: 'Cuplikan tersedia',
    trackLengthLabel: 'Durasi penuh',
    manualPlayTag: 'PUTAR MANUAL',
    readyStatus: 'Pilih lagu atau tekan putar',
    playingStatus: 'Memutar',
    bufferingStatus: 'Memuat…',
    playAria: 'Putar lagu',
    pauseAria: 'Jeda lagu',
    prevAria: 'Lagu sebelumnya',
    nextAria: 'Lagu berikutnya',
    seekAria: 'Geser posisi pemutaran',
    playlistLinkAria: 'Lihat playlist di Spotify',
  },
  'zh-CN': {
    eyebrow: '09 · Spotify 播放列表',
    fallbackHeading: 'Spotify 播放列表',
    descriptionEmbed:
      '直接来自 Spotify 的实时播放列表，可在此面板内手动播放。',
    descriptionApi:
      '实时同步自 Spotify 的曲目列表，点击任意曲目即可在此面板内播放。',
    note: '手动播放',
    nowPlaying: '正在播放',
    tracksHeader: '播放列表曲目',
    previewLabel: '可播试听',
    trackLengthLabel: '完整时长',
    manualPlayTag: '手动播放',
    readyStatus: '选择曲目或点击播放',
    playingStatus: '正在播放',
    bufferingStatus: '缓冲中…',
    playAria: '播放曲目',
    pauseAria: '暂停曲目',
    prevAria: '上一首',
    nextAria: '下一首',
    seekAria: '拖动播放进度',
    playlistLinkAria: '在 Spotify 上查看播放列表',
  },
  ja: {
    eyebrow: '09 · Spotify プレイリスト',
    fallbackHeading: 'Spotify プレイリスト',
    descriptionEmbed:
      'Spotify から直接読み込まれたプレイリストです。このパネル内で手動再生できます。',
    descriptionApi:
      'Spotify とリアルタイム同期された曲目です。曲を選ぶとこのパネル内で再生されます。',
    note: '手動再生',
    nowPlaying: '再生中',
    tracksHeader: 'プレイリスト曲目',
    previewLabel: '再生可能な試聴',
    trackLengthLabel: 'フル尺',
    manualPlayTag: '手動再生',
    readyStatus: '曲を選ぶか再生を押してください',
    playingStatus: '再生中',
    bufferingStatus: '読み込み中…',
    playAria: '再生',
    pauseAria: '一時停止',
    prevAria: '前の曲',
    nextAria: '次の曲',
    seekAria: '再生位置を移動',
    playlistLinkAria: 'Spotify でプレイリストを見る',
  },
  ko: {
    eyebrow: '09 · Spotify 플레이리스트',
    fallbackHeading: 'Spotify 플레이리스트',
    descriptionEmbed:
      'Spotify에서 직접 불러온 플레이리스트입니다. 이 패널 안에서 수동으로 재생하세요.',
    descriptionApi:
      'Spotify와 실시간으로 동기화된 트랙입니다. 곡을 선택하면 이 패널에서 재생됩니다.',
    note: '수동 재생',
    nowPlaying: '지금 재생 중',
    tracksHeader: '플레이리스트 트랙',
    previewLabel: '재생 가능 미리듣기',
    trackLengthLabel: '전체 길이',
    manualPlayTag: '수동 재생',
    readyStatus: '곡을 선택하거나 재생을 누르세요',
    playingStatus: '재생 중',
    bufferingStatus: '버퍼링 중…',
    playAria: '재생',
    pauseAria: '일시정지',
    prevAria: '이전 곡',
    nextAria: '다음 곡',
    seekAria: '재생 위치 이동',
    playlistLinkAria: 'Spotify에서 플레이리스트 보기',
  },
  ru: {
    eyebrow: '09 · Плейлист Spotify',
    fallbackHeading: 'Плейлист Spotify',
    descriptionEmbed:
      'Плейлист загружен напрямую из Spotify. Запускайте треки вручную в этой панели.',
    descriptionApi:
      'Список треков синхронизируется с Spotify. Выберите трек для воспроизведения в этой панели.',
    note: 'Ручной запуск',
    nowPlaying: 'Сейчас играет',
    tracksHeader: 'Треки плейлиста',
    previewLabel: 'Доступный фрагмент',
    trackLengthLabel: 'Полная длина',
    manualPlayTag: 'РУЧНОЙ ЗАПУСК',
    readyStatus: 'Выберите трек или нажмите воспроизведение',
    playingStatus: 'Играет',
    bufferingStatus: 'Буферизация…',
    playAria: 'Воспроизвести трек',
    pauseAria: 'Пауза',
    prevAria: 'Предыдущий трек',
    nextAria: 'Следующий трек',
    seekAria: 'Перемотать воспроизведение',
    playlistLinkAria: 'Открыть плейлист в Spotify',
  },
};

function loadSpotifyIFrameApi(): Promise<SpotifyIFrameAPI | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.__spotifyIframeApi) return Promise.resolve(window.__spotifyIframeApi);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (api: SpotifyIFrameAPI | null) => {
      if (settled) return;
      settled = true;
      resolve(api);
    };

    const timer = window.setTimeout(() => finish(null), 4000);
    const prevReady = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.__spotifyIframeApi = IFrameAPI;
      if (typeof prevReady === 'function') prevReady(IFrameAPI);
      window.clearTimeout(timer);
      finish(IFrameAPI);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SPOTIFY_IFRAME_API_URL}"]`
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = SPOTIFY_IFRAME_API_URL;
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timer);
        finish(null);
      };
      document.head.appendChild(script);
    }
  });
}

async function fetchPlaylistMetadata(signal?: AbortSignal): Promise<SpotifyPlaylistPayload | null> {
  // 1. Primary path: server-side Netlify function / dev middleware (/api/spotify-playlist)
  try {
    const res = await fetch('/api/spotify-playlist', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const json: unknown = await res.json();
      const normalized = normalizeSpotifyPlaylistPayload(json);
      if (normalized) return normalized;
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null;
  }

  // 2. Fallback for static-only hosting without serverless endpoint: official Spotify oEmbed
  try {
    const oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(SPOTIFY_PLAYLIST_URL)}`;
    const res = await fetch(oembedUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (res.ok) {
      const json: unknown = await res.json();
      return normalizeSpotifyOEmbedPayload(json, SPOTIFY_PLAYLIST_ID);
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null;
  }

  return null;
}

const INITIAL_PLAYBACK: SpotifyPlaybackState = {
  isPaused: true,
  isBuffering: false,
  positionMs: 0,
  durationMs: 0,
  playingUri: null,
};

export default function PlaylistSection() {
  const { language } = useLocale();
  const copy = PLAYLIST_COPY[language] ?? PLAYLIST_COPY.en;

  const [payload, setPayload] = useState<SpotifyPlaylistPayload | null>(null);
  const [metadataSettled, setMetadataSettled] = useState(false);
  const [selectedTrackUri, setSelectedTrackUri] = useState<string | null>(null);
  const [playback, setPlayback] = useState<SpotifyPlaybackState>(INITIAL_PLAYBACK);
  const [controllerReady, setControllerReady] = useState(false);
  const [iframeApiFailed, setIframeApiFailed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const embedMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const controllerModeRef = useRef<'api' | 'embed' | null>(null);
  const isMountedRef = useRef(true);
  const lastFetchedAtRef = useRef(0);
  const minIntervalMsRef = useRef(90_000);
  const mountedUriRef = useRef<string | null>(null);
  const inFlightRef = useRef<AbortController | null>(null);
  const isPlayingRef = useRef(false);

  const isApiMode = payload?.mode === 'api' && payload.tracks.length > 0;
  const tracks: SpotifyTrackItem[] = isApiMode && payload ? payload.tracks : [];
  const playlistUrl = payload?.playlistUrl || SPOTIFY_PLAYLIST_URL;
  const playlistTitle = payload?.name || copy.fallbackHeading;
  const playlistCover = payload?.coverUrl || null;
  const owner = payload?.owner || null;

  // Match active track from real Spotify playback URI first, then explicit selection, then first track
  const reportedTrack = resolveTrackByUri(tracks, playback.playingUri);
  const selectedTrack = resolveTrackByUri(tracks, selectedTrackUri);
  const activeTrack = reportedTrack ?? selectedTrack ?? tracks[0] ?? null;
  const activeIndex = activeTrack
    ? Math.max(0, tracks.findIndex((t) => t.uri === activeTrack.uri))
    : 0;
  const isPlaying = !playback.isPaused;
  isPlayingRef.current = isPlaying;

  const refreshMetadata = useCallback(async (force = false) => {
    const now = Date.now();
    if (
      !force &&
      !shouldPollMetadata({
        isVisible: true,
        isTabActive: typeof document === 'undefined' ? true : document.visibilityState === 'visible',
        lastFetchedAt: lastFetchedAtRef.current,
        now,
        minIntervalMs: minIntervalMsRef.current,
      })
    ) {
      return;
    }

    inFlightRef.current?.abort();
    const abortController = new AbortController();
    inFlightRef.current = abortController;

    const next = await fetchPlaylistMetadata(abortController.signal);
    if (!isMountedRef.current || abortController.signal.aborted) return;

    lastFetchedAtRef.current = Date.now();
    if (next) {
      minIntervalMsRef.current = Math.max(60_000, next.retryAfterSec * 1000);
      setPayload((prev) => {
        if (!prev) return next;
        // Preserve existing valid tracks on transient rate-limit/API error or active playback
        if (
          prev.mode === 'api' &&
          prev.tracks.length > 0 &&
          next.mode === 'embed' &&
          (next.reason === 'rate_limited' || isPlayingRef.current)
        ) {
          return prev;
        }
        return next;
      });
    }
    setMetadataSettled(true);
  }, []);

  // Track mount lifetime and initial fetch
  useEffect(() => {
    isMountedRef.current = true;
    void refreshMetadata(true);
    return () => {
      isMountedRef.current = false;
      inFlightRef.current?.abort();
    };
  }, [refreshMetadata]);

  // Observe section visibility for smart polling
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting);
        setIsVisible(visible);
        if (visible) {
          void refreshMetadata(false);
        }
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [refreshMetadata]);

  // Refresh metadata when tab becomes active again or periodically while panel is visible
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshMetadata(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let timer: number | undefined;
    if (isVisible) {
      timer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void refreshMetadata(false);
        }
      }, 90_000);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [isVisible, refreshMetadata]);

  // Mount official Spotify iFrame API controller ONCE inside the single panel.
  // Never recreate or reload on theme change or metadata refresh so playback keeps running!
  const activeMode: 'api' | 'embed' = isApiMode ? 'api' : 'embed';
  const targetHeight = isApiMode ? 152 : 420;
  useEffect(() => {
    if (!metadataSettled || iframeApiFailed) return;
    if (controllerRef.current && controllerModeRef.current === activeMode) return;
    if (controllerRef.current && isPlayingRef.current) return;

    const mountEl = embedMountRef.current;
    if (!mountEl) return;

    if (controllerRef.current && controllerModeRef.current !== activeMode) {
      try {
        controllerRef.current.destroy();
      } catch {
        // ignore
      }
      controllerRef.current = null;
      controllerModeRef.current = null;
      setControllerReady(false);
    }

    let cancelled = false;
    const initialUri = mountedUriRef.current || `spotify:playlist:${SPOTIFY_PLAYLIST_ID}`;

    void loadSpotifyIFrameApi().then((IFrameAPI) => {
      if (cancelled || !isMountedRef.current) return;
      if (!IFrameAPI) {
        setIframeApiFailed(true);
        return;
      }
      const target = embedMountRef.current;
      if (!target) return;

      try {
        IFrameAPI.createController(
          target,
          {
            uri: initialUri,
            width: '100%',
            height: targetHeight,
          },
          (controller) => {
            if (cancelled || !isMountedRef.current) {
              try {
                controller.destroy();
              } catch {
                // ignore
              }
              return;
            }
            controllerRef.current = controller;
            controllerModeRef.current = activeMode;
            mountedUriRef.current = initialUri;
            setControllerReady(true);

            controller.addListener('playback_update', (event) => {
              if (!isMountedRef.current) return;
              const patch = parseSpotifyEmbedPlaybackUpdate(event);
              if (!patch) return;
              setPlayback((prev) => ({
                isPaused: patch.isPaused ?? prev.isPaused,
                isBuffering: patch.isBuffering ?? prev.isBuffering,
                positionMs: patch.positionMs ?? prev.positionMs,
                durationMs: patch.durationMs ?? prev.durationMs,
                playingUri: patch.playingUri ?? prev.playingUri,
              }));
              if (patch.playingUri && patch.playingUri.startsWith('spotify:track:')) {
                setSelectedTrackUri(patch.playingUri);
              }
            });
          }
        );
      } catch {
        setIframeApiFailed(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeMode, iframeApiFailed, metadataSettled, targetHeight]);

  // Dispose Spotify controller only on section unmount
  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        try {
          controllerRef.current.destroy();
        } catch {
          // ignore
        }
        controllerRef.current = null;
      }
    };
  }, []);

  const playTrackByUri = useCallback((track: SpotifyTrackItem) => {
    setSelectedTrackUri(track.uri);
    const controller = controllerRef.current;
    if (!controller) return;
    if (mountedUriRef.current !== track.uri) {
      controller.loadUri(track.uri);
      mountedUriRef.current = track.uri;
    }
    controller.play();
  }, []);

  const handleTogglePlay = useCallback(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    if (!mountedUriRef.current && activeTrack) {
      controller.loadUri(activeTrack.uri);
      mountedUriRef.current = activeTrack.uri;
      controller.play();
      return;
    }
    controller.togglePlay();
  }, [activeTrack]);

  const handleTrackRowClick = useCallback(
    (track: SpotifyTrackItem) => {
      if (mountedUriRef.current === track.uri && controllerRef.current) {
        controllerRef.current.togglePlay();
      } else {
        playTrackByUri(track);
      }
    },
    [playTrackByUri]
  );

  const handlePrev = useCallback(() => {
    if (tracks.length < 2) return;
    const prevIdx = (activeIndex - 1 + tracks.length) % tracks.length;
    const prevTrack = tracks[prevIdx];
    if (prevTrack) playTrackByUri(prevTrack);
  }, [activeIndex, playTrackByUri, tracks]);

  const handleNext = useCallback(() => {
    if (tracks.length < 2) return;
    const nextIdx = (activeIndex + 1) % tracks.length;
    const nextTrack = tracks[nextIdx];
    if (nextTrack) playTrackByUri(nextTrack);
  }, [activeIndex, playTrackByUri, tracks]);

  const handleSeek = useCallback((seconds: number) => {
    const controller = controllerRef.current;
    if (!controller || playback.durationMs <= 0) return;
    const maxSec = playback.durationMs / 1000;
    const clamped = Math.max(0, Math.min(maxSec, seconds));
    controller.seek(clamped);
    setPlayback((prev) => ({ ...prev, positionMs: clamped * 1000 }));
  }, [playback.durationMs]);

  const playableDurationMs =
    playback.durationMs > 0 ? playback.durationMs : (activeTrack?.durationMs ?? 0);
  const isPreviewLimited =
    Boolean(activeTrack && activeTrack.durationMs > 0 && playback.durationMs > 0) &&
    playback.durationMs < (activeTrack?.durationMs ?? 0) - 5000;
  const progressRatio =
    playableDurationMs > 0
      ? Math.min(100, Math.max(0, (playback.positionMs / playableDurationMs) * 100))
      : 0;
  const paddedIndex = tracks.length > 0 ? String(activeIndex + 1).padStart(2, '0') : '00';
  const paddedTotal = String(tracks.length).padStart(2, '0');
  const totalDurationLabel = tracks.length > 0 ? formatTotalDurationMs(tracks) : '';

  return (
    <section
      id="playlist"
      ref={sectionRef}
      aria-labelledby="playlist-heading"
      data-testid="spotify-playlist-section"
      data-sync-mode={isApiMode ? 'api' : 'embed'}
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-16 text-[var(--text-ink)] lg:py-20"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-5 border-b border-[var(--border-line)] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-ea-mono mb-2.5 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {copy.eyebrow}
            </p>
            <div className="flex items-center gap-3">
              <span className="liquid-glass-well grid h-11 w-11 shrink-0 place-items-center rounded-[14px]">
                <img
                  src={SPOTIFY_ICON_URL}
                  alt="Spotify"
                  width={22}
                  height={22}
                  className="h-5.5 w-5.5 object-contain"
                />
              </span>
              <h2
                id="playlist-heading"
                data-testid="spotify-playlist-heading"
                className="font-ea-display text-3xl leading-[0.98] font-black tracking-[-0.03em] sm:text-4xl lg:text-[42px]"
              >
                {playlistTitle}
              </h2>
            </div>
            <p className="mt-3.5 text-[14.5px] leading-[1.68] text-[var(--text-muted)] sm:text-[15.5px]">
              {isApiMode ? copy.descriptionApi : copy.descriptionEmbed}
            </p>
          </div>

          <p className="liquid-glass-pill-btn font-ea-mono inline-flex w-fit shrink-0 self-start items-center gap-2 rounded-full px-3.5 py-1.5 text-[10.5px] font-medium tracking-[0.14em] text-[#15803d] dark:text-[#1ed760] uppercase tabular-nums lg:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" aria-hidden="true" />
            {copy.note}
          </p>
        </div>

        {/* Single Unified Liquid Glass Music Panel */}
        <div
          data-testid="spotify-playlist-panel"
          className={`liquid-glass-card mt-7 overflow-hidden rounded-[22px] sm:rounded-[28px] ${
            isApiMode ? 'p-3.5 sm:p-6' : 'p-1.5 sm:p-5'
          }`}
        >
          {isApiMode ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left Column: Now Playing */}
              <div
                data-testid="spotify-now-playing-card"
                className="liquid-glass-subcard flex flex-col justify-between rounded-[22px] p-5 sm:p-6 lg:col-span-5"
              >
                {/* Header: Dynamic Playlist Identity + Spotify Attribution Logo */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <a
                      href={playlistUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={copy.playlistLinkAria}
                      className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-[var(--border-line)] bg-[var(--bg-muted)]"
                    >
                      {playlistCover ? (
                        <img
                          src={playlistCover}
                          alt={playlistTitle}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Disc3 className="h-5 w-5 text-[#1DB954]" aria-hidden="true" />
                      )}
                    </a>
                    <div className="min-w-0">
                      <a
                        href={playlistUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-ea-display block truncate text-[15px] leading-tight font-bold tracking-[-0.015em] text-[var(--text-ink)] hover:text-[#15803d] dark:hover:text-[#1ed760]"
                      >
                        {playlistTitle}
                      </a>
                      {owner && (
                        <div className="mt-0.5 flex items-center gap-1.5">
                          {owner.avatarUrl && (
                            <img
                              src={owner.avatarUrl}
                              alt={owner.displayName}
                              className="h-4 w-4 shrink-0 rounded-full object-cover"
                            />
                          )}
                          <span
                            data-testid="spotify-owner-name"
                            className="truncate text-[12px] text-[var(--text-muted)]"
                          >
                            {owner.displayName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className="liquid-glass-well grid h-9 w-9 shrink-0 place-items-center rounded-full"
                    title="Spotify"
                  >
                    <img
                      src={SPOTIFY_ICON_URL}
                      alt="Spotify"
                      width={18}
                      height={18}
                      className="h-4.5 w-4.5 object-contain"
                    />
                  </span>
                </div>

                {/* Square Now Playing Album Artwork */}
                <div className="mt-5">
                  <div className="mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-[20px] border border-[var(--border-line)] bg-[var(--bg-muted)] shadow-[0_22px_44px_-18px_rgba(0,0,0,0.42)]">
                    {activeTrack?.albumCoverUrl ? (
                      activeTrack.spotifyUrl ? (
                        <a
                          href={activeTrack.spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${activeTrack.title} — ${activeTrack.artists}`}
                          className="block h-full w-full"
                        >
                          <img
                            data-testid="spotify-now-playing-cover"
                            src={activeTrack.albumCoverUrl}
                            alt={`${activeTrack.title} — ${activeTrack.artists}`}
                            className="h-full w-full object-cover"
                          />
                        </a>
                      ) : (
                        <img
                          data-testid="spotify-now-playing-cover"
                          src={activeTrack.albumCoverUrl}
                          alt={`${activeTrack.title} — ${activeTrack.artists}`}
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <div className="grid h-full w-full place-items-center">
                        <Disc3 className="h-10 w-10 text-[#1DB954]/70" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  {/* Active Track Title & Artists */}
                  <div className="mt-5 text-center">
                    <p className="font-ea-mono mb-1 text-[10.5px] font-semibold tracking-[0.18em] text-[#15803d] dark:text-[#1ed760] uppercase">
                      {copy.nowPlaying}
                    </p>
                    {activeTrack?.spotifyUrl ? (
                      <a
                        href={activeTrack.spotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="spotify-now-playing-title"
                        className="font-ea-display block truncate text-[20px] leading-snug font-bold tracking-[-0.02em] text-[var(--text-ink)] hover:text-[#15803d] dark:hover:text-[#1ed760]"
                      >
                        {activeTrack.title}
                      </a>
                    ) : (
                      <p
                        data-testid="spotify-now-playing-title"
                        className="font-ea-display truncate text-[20px] leading-snug font-bold tracking-[-0.02em] text-[var(--text-ink)]"
                      >
                        {activeTrack?.title || playlistTitle}
                      </p>
                    )}
                    <p
                      data-testid="spotify-now-playing-artist"
                      className="mt-0.5 truncate text-[13.5px] text-[var(--text-muted)]"
                    >
                      {activeTrack?.artists}
                    </p>
                    <p className="font-ea-mono mt-2 text-[10.5px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase tabular-nums">
                      {paddedIndex} / {paddedTotal}
                      {activeTrack && activeTrack.durationMs > 0
                        ? ` · ${isPreviewLimited ? `${copy.previewLabel} ${formatDurationMs(playback.durationMs)} · ${copy.trackLengthLabel} ${formatDurationMs(activeTrack.durationMs)}` : formatDurationMs(playableDurationMs)}`
                        : ''}
                    </p>
                  </div>
                </div>

                {/* Live Synced Controls (only active when Spotify iFrame API controller is ready) */}
                {controllerReady && (
                  <div className="mt-5">
                    {playback.durationMs > 0 && (
                      <div className="mb-4">
                        <input
                          type="range"
                          min={0}
                          max={Math.max(1, playback.durationMs / 1000)}
                          step={0.5}
                          value={Math.min(playback.positionMs / 1000, playback.durationMs / 1000)}
                          onChange={(e) => handleSeek(Number(e.target.value))}
                          aria-label={copy.seekAria}
                          data-testid="spotify-seek-bar"
                          style={{
                            background: `linear-gradient(to right, #1DB954 0%, #1DB954 ${progressRatio}%, var(--border-line) ${progressRatio}%, var(--border-line) 100%)`,
                          }}
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[#1DB954]"
                        />
                        <div className="font-ea-mono mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
                          <span>{formatDurationMs(playback.positionMs)}</span>
                          <span>{formatDurationMs(playback.durationMs)}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-3">
                      {tracks.length > 1 && (
                        <button
                          type="button"
                          data-testid="spotify-prev-btn"
                          onClick={handlePrev}
                          aria-label={copy.prevAria}
                          className="liquid-glass-pill-btn grid h-10 w-10 place-items-center rounded-full text-[var(--text-ink)] transition-colors duration-150 hover:text-[#1DB954]"
                        >
                          <SkipBack className="h-4 w-4 fill-current" aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        data-testid="spotify-play-btn"
                        onClick={handleTogglePlay}
                        aria-pressed={isPlaying}
                        aria-label={isPlaying ? copy.pauseAria : copy.playAria}
                        className="grid h-12 w-12 place-items-center rounded-full bg-[#1DB954] text-[#08150c] shadow-[0_12px_26px_-10px_rgba(29,185,84,0.72)] transition-transform duration-150 hover:bg-[#1ed760] active:scale-95"
                      >
                        {isPlaying ? (
                          <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                        )}
                      </button>

                      {tracks.length > 1 && (
                        <button
                          type="button"
                          data-testid="spotify-next-btn"
                          onClick={handleNext}
                          aria-label={copy.nextAria}
                          className="liquid-glass-pill-btn grid h-10 w-10 place-items-center rounded-full text-[var(--text-ink)] transition-colors duration-150 hover:text-[#1DB954]"
                        >
                          <SkipForward className="h-4 w-4 fill-current" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Official Spotify iFrame API player inside the same Now Playing card */}
                <div className="mt-5 overflow-hidden rounded-[14px] border border-[var(--border-line)] bg-[#121212]">
                  <div ref={embedMountRef} data-testid="spotify-embed-mount" />
                  {iframeApiFailed && (
                    <iframe
                      data-testid="spotify-embed-iframe"
                      title={playlistTitle}
                      src={SPOTIFY_PLAYLIST_EMBED_URL}
                      width="100%"
                      height="152"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="block h-[152px] w-full border-0"
                    />
                  )}
                </div>
              </div>

              {/* Right Column: Scrollable Real Playlist Tracks */}
              <div
                data-testid="spotify-tracklist-card"
                className="liquid-glass-subcard flex flex-col justify-between overflow-hidden rounded-[22px] lg:col-span-7"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border-line)] px-5 py-4">
                  <h3 className="font-ea-display text-[14px] font-bold tracking-[-0.01em] text-[var(--text-ink)]">
                    {copy.tracksHeader}
                  </h3>
                  <span className="font-ea-mono text-[11px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase tabular-nums">
                    {paddedIndex} / {paddedTotal}
                    {totalDurationLabel ? ` · ${totalDurationLabel}` : ''}
                  </span>
                </div>

                <div className="max-h-[500px] flex-1 space-y-2 overflow-y-auto p-3.5 sm:p-5">
                  {tracks.map((track, idx) => {
                    const isActive = activeTrack?.uri === track.uri;
                    return (
                      <button
                        key={`${track.id}-${idx}`}
                        type="button"
                        data-testid={`spotify-track-row-${idx}`}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => handleTrackRowClick(track)}
                        className={`group flex w-full items-center gap-3.5 rounded-[16px] border px-3.5 py-2.5 text-left transition-colors duration-150 sm:px-4 ${
                          isActive
                            ? 'liquid-glass-pill-btn border-[#1DB954]/55 shadow-[0_12px_28px_-16px_rgba(29,185,84,0.45)]'
                            : 'border-transparent hover:border-[var(--border-line)] hover:bg-[var(--bg-surface)]/75'
                        }`}
                      >
                        <span
                          className={`font-ea-mono w-6 shrink-0 text-[12px] font-semibold tabular-nums ${
                            isActive
                              ? 'text-[#15803d] dark:text-[#1ed760]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-[var(--border-line)] bg-[var(--bg-muted)]">
                          {track.albumCoverUrl ? (
                            <img
                              src={track.albumCoverUrl}
                              alt={`${track.title} — ${track.artists}`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center">
                              <Disc3 className="h-4.5 w-4.5 text-[var(--text-muted)]" aria-hidden="true" />
                            </div>
                          )}
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 grid place-items-center bg-black/42 text-white"
                            >
                              {isPlaying ? (
                                <Pause className="h-4 w-4 fill-current" />
                              ) : (
                                <Play className="ml-0.5 h-4 w-4 fill-current" />
                              )}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-[14px] font-semibold ${
                              isActive
                                ? 'text-[#15803d] dark:text-[#1ed760]'
                                : 'text-[var(--text-ink)]'
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="truncate text-[12.5px] text-[var(--text-muted)]">
                            {track.artists}
                          </p>
                        </div>

                        <span className="font-ea-mono shrink-0 text-[12px] text-[var(--text-muted)] tabular-nums">
                          {track.durationMs > 0 ? formatDurationMs(track.durationMs) : '--:--'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[var(--border-line)] px-5 py-3.5 text-[12px] text-[var(--text-muted)]">
                  <span data-testid="spotify-status-text" className="truncate">
                    {playback.isBuffering
                      ? copy.bufferingStatus
                      : isPlaying && activeTrack
                        ? `${copy.playingStatus} · ${activeTrack.title}`
                        : copy.readyStatus}
                  </span>
                  <span className="font-ea-mono shrink-0 text-[10.5px] font-semibold tracking-[0.14em] uppercase">
                    {copy.manualPlayTag}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Single Unified Panel Fallback: One Official Spotify Embed (no bottom box, no demo songs) */
            <div data-testid="spotify-embed-panel" className="space-y-3">
              <div className="flex items-center justify-between gap-3 px-1.5 pt-0.5">
                <a
                  href={playlistUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.playlistLinkAria}
                  className="inline-flex min-w-0 items-center gap-2.5 text-[12px] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[#15803d] dark:hover:text-[#1ed760]"
                >
                  <img
                    src={SPOTIFY_ICON_URL}
                    alt="Spotify"
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 shrink-0 object-contain"
                  />
                  <span className="truncate font-semibold tracking-[-0.01em] text-[var(--text-ink)]">
                    Spotify
                  </span>
                  {playlistCover && (
                    <img
                      src={playlistCover}
                      alt={playlistTitle}
                      className="h-5 w-5 shrink-0 rounded-[5px] border border-[var(--border-line)] object-cover"
                    />
                  )}
                </a>

                <span className="font-ea-mono shrink-0 text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
                  {copy.manualPlayTag}
                </span>
              </div>

              <div className="overflow-hidden rounded-[14px] border border-[var(--border-line)] bg-[#121212] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)] sm:rounded-[16px]">
                <div ref={embedMountRef} data-testid="spotify-embed-mount" />
                {iframeApiFailed && (
                  <iframe
                    data-testid="spotify-embed-iframe"
                    title={playlistTitle}
                    src={SPOTIFY_PLAYLIST_EMBED_URL}
                    width="100%"
                    height="420"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block h-[380px] w-full border-0 sm:h-[420px]"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

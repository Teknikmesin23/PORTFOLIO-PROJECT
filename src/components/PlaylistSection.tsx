import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Disc3,
  LogOut,
  Pause,
  Play,
  Repeat,
  Shuffle,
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
import {
  SPOTIFY_FIXED_LOCAL_VOLUME,
  clearSdkSession,
  computeEffectivePlayableDurationMs,
  exchangeSpotifyPkceCallback,
  getSpotifyPublicClientId,
  getValidSpotifySdkToken,
  loadSpotifyWebPlaybackSdk,
  startSdkPlaybackOnDevice,
  startSpotifyPkceLogin,
  type SpotifyPlayerInstance,
  type SpotifySdkPlaybackState,
} from '@/src/utils/spotifyWebPlayback';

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

type SdkConnectionStatus =
  | 'unconfigured'
  | 'disconnected'
  | 'connecting'
  | 'ready'
  | 'premium_required'
  | 'error';

const PORTFOLIO_HEADER_LOGO_URL =
  'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';

const PLAYLIST_COPY: Record<
  SupportedLanguage,
  {
    eyebrow: string;
    fallbackHeading: string;
    descriptionEmbed: string;
    descriptionApi: string;
    descriptionFull: string;
    note: string;
    nowPlaying: string;
    tracksHeader: string;
    fullPlaybackTag: string;
    manualPlayTag: string;
    readyStatus: string;
    playingStatus: string;
    pausedStatus: string;
    bufferingStatus: string;
    loadingTracks: string;
    playAria: string;
    pauseAria: string;
    prevAria: string;
    nextAria: string;
    shuffleAria: string;
    repeatAria: string;
    seekAria: string;
    playlistLinkAria: string;
    tracksCountSuffix: string;
    audioErrorStatus: string;
    connectSpotify: string;
    disconnectSpotify: string;
    connectingSpotify: string;
    fullUnavailableNoApp: string;
    fullUnavailableConnect: string;
    premiumRequiredStatus: string;
    sdkErrorStatus: string;
    profileDescription: string;
    spotifyProfileAria: string;
  }
> = {
  en: {
    eyebrow: '09 · Spotify Playlist',
    fallbackHeading: 'Spotify Playlist',
    descriptionEmbed:
      'Live playlist loaded directly from Spotify. Play tracks manually inside this single panel.',
    descriptionApi:
      'Live tracks and album covers synchronized from Spotify. Connect Spotify Premium for full-length playback.',
    descriptionFull:
      'Live tracks and album covers synchronized from Spotify. Full-length Web Playback SDK active.',
    note: 'Manual Playback',
    nowPlaying: 'Now Playing',
    tracksHeader: 'Playlist Tracks',
    fullPlaybackTag: 'Full Track',
    manualPlayTag: 'SPOTIFY SDK',
    readyStatus: 'Ready · Select a track or press play',
    playingStatus: 'Playing',
    pausedStatus: 'Paused',
    bufferingStatus: 'Buffering…',
    loadingTracks: 'Loading playlist tracks…',
    playAria: 'Play track',
    pauseAria: 'Pause track',
    prevAria: 'Previous track',
    nextAria: 'Next track',
    shuffleAria: 'Toggle shuffle',
    repeatAria: 'Toggle repeat track',
    seekAria: 'Seek playback position',
    playlistLinkAria: 'View playlist on Spotify',
    tracksCountSuffix: 'tracks',
    audioErrorStatus: 'Full-length playback unavailable for this track',
    connectSpotify: 'Connect Spotify',
    disconnectSpotify: 'Disconnect',
    connectingSpotify: 'Connecting…',
    fullUnavailableNoApp:
      'Full-length playback is not available yet — Spotify Client ID (Web Playback SDK) and a Spotify Premium session are required.',
    fullUnavailableConnect:
      'Connect your Spotify Premium account to play full-length tracks.',
    premiumRequiredStatus:
      'Spotify Premium is required for full-length playback.',
    sdkErrorStatus:
      'Spotify Web Playback SDK session is currently unavailable.',
    profileDescription:
      'Music keeps me company while working, building projects, and unwinding. In this playlist, I gather favorite songs I keep coming back to.',
    spotifyProfileAria: 'Spotify profile',
  },
  id: {
    eyebrow: '09 · Playlist Spotify',
    fallbackHeading: 'Playlist Spotify',
    descriptionEmbed:
      'Playlist langsung dari Spotify. Putar lagu secara manual di dalam panel ini.',
    descriptionApi:
      'Daftar lagu dan sampul album tersinkron langsung dari Spotify. Hubungkan Spotify Premium untuk pemutaran durasi penuh.',
    descriptionFull:
      'Daftar lagu dan sampul album tersinkron langsung dari Spotify. Pemutaran durasi penuh Web Playback SDK aktif.',
    note: 'Putar Manual',
    nowPlaying: 'Sedang Diputar',
    tracksHeader: 'Daftar Lagu',
    fullPlaybackTag: 'Durasi Penuh',
    manualPlayTag: 'SPOTIFY SDK',
    readyStatus: 'Siap · Pilih lagu atau tekan putar',
    playingStatus: 'Memutar',
    pausedStatus: 'Dijeda',
    bufferingStatus: 'Memuat…',
    loadingTracks: 'Memuat daftar lagu…',
    playAria: 'Putar lagu',
    pauseAria: 'Jeda lagu',
    prevAria: 'Lagu sebelumnya',
    nextAria: 'Lagu berikutnya',
    shuffleAria: 'Acak lagu',
    repeatAria: 'Ulangi lagu',
    seekAria: 'Geser posisi pemutaran',
    playlistLinkAria: 'Lihat playlist di Spotify',
    tracksCountSuffix: 'lagu',
    audioErrorStatus: 'Pemutaran durasi penuh belum tersedia untuk lagu ini',
    connectSpotify: 'Hubungkan Spotify',
    disconnectSpotify: 'Putuskan',
    connectingSpotify: 'Menghubungkan…',
    fullUnavailableNoApp:
      'Pemutaran durasi penuh belum tersedia — diperlukan Client ID Spotify (Web Playback SDK) dan akun Spotify Premium.',
    fullUnavailableConnect:
      'Hubungkan akun Spotify Premium Anda untuk memutar lagu berdurasi penuh.',
    premiumRequiredStatus:
      'Akun Spotify Premium diperlukan untuk pemutaran durasi penuh.',
    sdkErrorStatus:
      'Sesi Spotify Web Playback SDK belum tersedia saat ini.',
    profileDescription:
      'Musik menemani saya saat bekerja, mengerjakan proyek, dan bersantai. Di playlist ini, saya mengumpulkan lagu-lagu favorit yang sering saya putar kembali.',
    spotifyProfileAria: 'Profil Spotify',
  },
  'zh-CN': {
    eyebrow: '09 · Spotify 播放列表',
    fallbackHeading: 'Spotify 播放列表',
    descriptionEmbed:
      '直接来自 Spotify 的实时播放列表，可在此面板内手动播放。',
    descriptionApi:
      '曲目与专辑封面实时同步自 Spotify。连接 Spotify Premium 即可播放完整时长。',
    descriptionFull:
      '曲目与专辑封面实时同步自 Spotify。完整时长 Web Playback SDK 已启用。',
    note: '手动播放',
    nowPlaying: '正在播放',
    tracksHeader: '播放列表曲目',
    fullPlaybackTag: '完整播放',
    manualPlayTag: 'SPOTIFY SDK',
    readyStatus: '就绪 · 选择曲目或点击播放',
    playingStatus: '正在播放',
    pausedStatus: '已暂停',
    bufferingStatus: '缓冲中…',
    loadingTracks: '正在加载曲目…',
    playAria: '播放曲目',
    pauseAria: '暂停曲目',
    prevAria: '上一首',
    nextAria: '下一首',
    shuffleAria: '切换随机播放',
    repeatAria: '单曲循环',
    seekAria: '拖动播放进度',
    playlistLinkAria: '在 Spotify 上查看播放列表',
    tracksCountSuffix: '首曲目',
    audioErrorStatus: '此曲目暂无法完整播放',
    connectSpotify: '连接 Spotify',
    disconnectSpotify: '断开连接',
    connectingSpotify: '正在连接…',
    fullUnavailableNoApp:
      '完整播放暂不可用 — 需要配置 Spotify Client ID（Web Playback SDK）和 Spotify Premium 账号。',
    fullUnavailableConnect:
      '连接您的 Spotify Premium 账号以播放完整曲目。',
    premiumRequiredStatus: '完整播放需要 Spotify Premium 账号。',
    sdkErrorStatus: 'Spotify Web Playback SDK 会话暂不可用。',
    profileDescription:
      '工作、做项目和放松时，音乐一直陪伴着我。在这个歌单里，我收藏了常常反复聆听的心爱曲目。',
    spotifyProfileAria: 'Spotify 个人资料',
  },
  ja: {
    eyebrow: '09 · Spotify プレイリスト',
    fallbackHeading: 'Spotify プレイリスト',
    descriptionEmbed:
      'Spotify から直接読み込まれたプレイリストです。このパネル内で手動再生できます。',
    descriptionApi:
      'Spotify と同期した曲目とジャケット写真です。Spotify Premium 接続でフル再生できます。',
    descriptionFull:
      'Spotify と同期した曲目とジャケット写真です。Web Playback SDK フル再生が有効です。',
    note: '手動再生',
    nowPlaying: '再生中',
    tracksHeader: 'プレイリスト曲目',
    fullPlaybackTag: 'フル再生',
    manualPlayTag: 'SPOTIFY SDK',
    readyStatus: '準備完了 · 曲を選ぶか再生を押してください',
    playingStatus: '再生中',
    pausedStatus: '一時停止',
    bufferingStatus: '読み込み中…',
    loadingTracks: '曲目を読み込み中…',
    playAria: '再生',
    pauseAria: '一時停止',
    prevAria: '前の曲',
    nextAria: '次の曲',
    shuffleAria: 'シャッフル',
    repeatAria: 'リピート',
    seekAria: '再生位置を移動',
    playlistLinkAria: 'Spotify でプレイリストを見る',
    tracksCountSuffix: '曲',
    audioErrorStatus: 'この曲のフル再生は利用できません',
    connectSpotify: 'Spotify を接続',
    disconnectSpotify: '接続解除',
    connectingSpotify: '接続中…',
    fullUnavailableNoApp:
      'フル再生はまだ利用できません — Spotify Client ID（Web Playback SDK）と Spotify Premium アカウントが必要です。',
    fullUnavailableConnect:
      'Spotify Premium アカウントを接続するとフル再生できます。',
    premiumRequiredStatus: 'フル再生には Spotify Premium が必要です。',
    sdkErrorStatus: 'Spotify Web Playback SDK セッションを利用できません。',
    profileDescription:
      '仕事やプロジェクト、リラックスする時間にいつも音楽が寄り添っています。このプレイリストには繰り返し聴くお気に入りの曲を集めました。',
    spotifyProfileAria: 'Spotify プロフィール',
  },
  ko: {
    eyebrow: '09 · Spotify 플레이리스트',
    fallbackHeading: 'Spotify 플레이리스트',
    descriptionEmbed:
      'Spotify에서 직접 불러온 플레이리스트입니다. 이 패널 안에서 수동으로 재생하세요.',
    descriptionApi:
      'Spotify에서 동기화된 트랙과 앨범 커버입니다. Spotify Premium 연결 시 전체 재생이 가능합니다.',
    descriptionFull:
      'Spotify에서 동기화된 트랙과 앨범 커버입니다. Web Playback SDK 전체 재생이 활성화되었습니다.',
    note: '수동 재생',
    nowPlaying: '지금 재생 중',
    tracksHeader: '플레이리스트 트랙',
    fullPlaybackTag: '전체 재생',
    manualPlayTag: 'SPOTIFY SDK',
    readyStatus: '준비됨 · 곡을 선택하거나 재생을 누르세요',
    playingStatus: '재생 중',
    pausedStatus: '일시정지됨',
    bufferingStatus: '버퍼링 중…',
    loadingTracks: '트랙 불러오는 중…',
    playAria: '재생',
    pauseAria: '일시정지',
    prevAria: '이전 곡',
    nextAria: '다음 곡',
    shuffleAria: '셔플 전환',
    repeatAria: '반복 재생',
    seekAria: '재생 위치 이동',
    playlistLinkAria: 'Spotify에서 플레이리스트 보기',
    tracksCountSuffix: '곡',
    audioErrorStatus: '이 트랙은 전체 재생을 사용할 수 없습니다',
    connectSpotify: 'Spotify 연결',
    disconnectSpotify: '연결 해제',
    connectingSpotify: '연결 중…',
    fullUnavailableNoApp:
      '전체 재생을 아직 사용할 수 없습니다 — Spotify Client ID(Web Playback SDK)와 Spotify Premium 계정이 필요합니다.',
    fullUnavailableConnect:
      'Spotify Premium 계정을 연결해 전체 곡을 재생하세요.',
    premiumRequiredStatus: '전체 재생에는 Spotify Premium이 필요합니다.',
    sdkErrorStatus: 'Spotify Web Playback SDK 세션을 사용할 수 없습니다.',
    profileDescription:
      '일하고 프로젝트를 만들고 쉴 때 언제나 음악이 함께합니다. 이 플레이리스트에는 자주 다시 듣는 좋아하는 곡들을 모았습니다.',
    spotifyProfileAria: 'Spotify 프로필',
  },
  ru: {
    eyebrow: '09 · Плейлист Spotify',
    fallbackHeading: 'Плейлист Spotify',
    descriptionEmbed:
      'Плейлист загружен напрямую из Spotify. Запускайте треки вручную в этой панели.',
    descriptionApi:
      'Треки и обложки синхронизируются с Spotify. Подключите Spotify Premium для полного воспроизведения.',
    descriptionFull:
      'Треки и обложки синхронизируются с Spotify. Активен Web Playback SDK (полные треки).',
    note: 'Ручной запуск',
    nowPlaying: 'Сейчас играет',
    tracksHeader: 'Треки плейлиста',
    fullPlaybackTag: 'Полный трек',
    manualPlayTag: 'SPOTIFY SDK',
    readyStatus: 'Готово · Выберите трек или нажмите пуск',
    playingStatus: 'Играет',
    pausedStatus: 'Пауза',
    bufferingStatus: 'Буферизация…',
    loadingTracks: 'Загрузка треков…',
    playAria: 'Воспроизвести трек',
    pauseAria: 'Пауза',
    prevAria: 'Предыдущий трек',
    nextAria: 'Следующий трек',
    shuffleAria: 'Перемешать',
    repeatAria: 'Повтор трека',
    seekAria: 'Перемотать воспроизведение',
    playlistLinkAria: 'Открыть плейлист в Spotify',
    tracksCountSuffix: 'треков',
    audioErrorStatus: 'Полное воспроизведение недоступно для этого трека',
    connectSpotify: 'Подключить Spotify',
    disconnectSpotify: 'Отключить',
    connectingSpotify: 'Подключение…',
    fullUnavailableNoApp:
      'Полное воспроизведение пока недоступно — требуются Spotify Client ID (Web Playback SDK) и аккаунт Spotify Premium.',
    fullUnavailableConnect:
      'Подключите Spotify Premium для воспроизведения полных треков.',
    premiumRequiredStatus: 'Для полных треков требуется Spotify Premium.',
    sdkErrorStatus: 'Сессия Spotify Web Playback SDK недоступна.',
    profileDescription:
      'Музыка сопровождает меня во время работы, проектов и отдыха. В этом плейлисте собраны любимые треки, к которым я часто возвращаюсь.',
    spotifyProfileAria: 'Профиль Spotify',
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

function SpotifyOwnerAvatar({
  displayName,
}: {
  displayName: string | null;
}) {
  return (
    <div
      data-testid="spotify-profile-avatar"
      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[17px] border border-black/10 bg-white/88 p-1.5 shadow-[0_12px_26px_-14px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] sm:h-24 sm:w-24 sm:rounded-[26px] sm:p-2.5 dark:border-white/16 dark:bg-[#14171d]/90 dark:shadow-[0_16px_36px_-14px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.16)]"
    >
      <img
        src={PORTFOLIO_HEADER_LOGO_URL}
        alt={displayName || 'Portfolio'}
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain dark:invert"
      />
    </div>
  );
}

function TrackArtworkThumb({
  src,
  fallbackSrc,
  alt,
  className = '',
  iconClassName = 'h-4.5 w-4.5 text-[var(--text-muted)]',
}: {
  src: string | null;
  fallbackSrc: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
}) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'empty'>(() =>
    src ? 'primary' : fallbackSrc ? 'fallback' : 'empty'
  );

  useEffect(() => {
    setStage(src ? 'primary' : fallbackSrc ? 'fallback' : 'empty');
  }, [src, fallbackSrc]);

  const resolved = stage === 'primary' ? src : stage === 'fallback' ? fallbackSrc : null;

  if (!resolved) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-[#1DB954]/20 via-[var(--bg-muted)] to-[var(--bg-surface)] ${className}`}>
        <Disc3 className={iconClassName} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setStage((prev) => (prev === 'primary' && fallbackSrc && fallbackSrc !== src ? 'fallback' : 'empty'));
      }}
      className={className}
    />
  );
}

export default function PlaylistSection() {
  const { language } = useLocale();
  const copy = PLAYLIST_COPY[language] ?? PLAYLIST_COPY.en;

  const [payload, setPayload] = useState<SpotifyPlaylistPayload | null>(null);
  const [metadataSettled, setMetadataSettled] = useState(false);
  const [selectedTrackUri, setSelectedTrackUri] = useState<string | null>(null);
  const [playback, setPlayback] = useState<SpotifyPlaybackState>(INITIAL_PLAYBACK);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [iframeApiFailed, setIframeApiFailed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const publicClientId = getSpotifyPublicClientId();
  const [sdkStatus, setSdkStatus] = useState<SdkConnectionStatus>(() =>
    publicClientId ? 'disconnected' : 'unconfigured'
  );
  const [sdkDeviceId, setSdkDeviceId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const sdkPlayerRef = useRef<SpotifyPlayerInstance | null>(null);
  const sdkStateTimestampRef = useRef<number>(0);
  const sdkBasePositionMsRef = useRef<number>(0);
  const embedMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const isMountedRef = useRef(true);
  const lastFetchedAtRef = useRef(0);
  const minIntervalMsRef = useRef(90_000);
  const inFlightRef = useRef<AbortController | null>(null);
  const isPlayingRef = useRef(false);
  const shuffleRef = useRef(false);
  const repeatRef = useRef(false);
  const [noticePrompted, setNoticePrompted] = useState(false);

  const isSdkActive = sdkStatus === 'ready' && Boolean(sdkDeviceId && sdkPlayerRef.current);
  const isApiMode = payload?.mode === 'api' && payload.tracks.length > 0;
  const tracks: SpotifyTrackItem[] = isApiMode && payload ? payload.tracks : [];
  const playlistUrl = payload?.playlistUrl || SPOTIFY_PLAYLIST_URL;
  const playlistTitle = payload?.name || copy.fallbackHeading;
  const playlistCover = payload?.coverUrl || null;
  const owner = payload?.owner || null;

  const reportedTrack = resolveTrackByUri(tracks, playback.playingUri);
  const selectedTrack = resolveTrackByUri(tracks, selectedTrackUri);
  const activeTrack = reportedTrack ?? selectedTrack ?? tracks[0] ?? null;
  const activeIndex = activeTrack
    ? Math.max(0, tracks.findIndex((t) => t.uri === activeTrack.uri))
    : 0;
  const isPlaying = isSdkActive && !playback.isPaused;
  isPlayingRef.current = isPlaying;
  shuffleRef.current = shuffleEnabled;
  repeatRef.current = repeatEnabled;

  // Initialize Spotify Web Playback SDK when public PKCE client ID is configured and listener has a session
  const connectSdkPlayer = useCallback(
    async (clientId: string) => {
      if (!clientId || sdkPlayerRef.current) return;
      const token = await getValidSpotifySdkToken(clientId);
      if (!token || !isMountedRef.current) {
        setSdkStatus('disconnected');
        return;
      }

      setSdkStatus('connecting');
      const loaded = await loadSpotifyWebPlaybackSdk();
      if (!loaded || !window.Spotify?.Player || !isMountedRef.current) {
        setSdkStatus('error');
        return;
      }

      const player = new window.Spotify.Player({
        name: 'Portfolio Audio Player',
        getOAuthToken: (cb) => {
          void getValidSpotifySdkToken(clientId).then((fresh) => {
            if (fresh) cb(fresh);
          });
        },
        volume: SPOTIFY_FIXED_LOCAL_VOLUME,
      });

      player.addListener('ready', (raw) => {
        if (!isMountedRef.current) return;
        const deviceId =
          raw && typeof raw === 'object' && 'device_id' in raw
            ? String((raw as { device_id: string }).device_id)
            : '';
        if (deviceId) {
          setSdkDeviceId(deviceId);
          setSdkStatus('ready');
          setAudioError(false);
          void player.setVolume(SPOTIFY_FIXED_LOCAL_VOLUME).catch(() => {
            // ignore if browser blocks before gesture
          });
        }
      });

      player.addListener('not_ready', () => {
        if (!isMountedRef.current) return;
        setSdkDeviceId(null);
        setSdkStatus('disconnected');
      });

      player.addListener('initialization_error', () => {
        if (!isMountedRef.current) return;
        setSdkStatus('error');
      });

      player.addListener('authentication_error', () => {
        if (!isMountedRef.current) return;
        clearSdkSession();
        setSdkDeviceId(null);
        setSdkStatus('disconnected');
      });

      player.addListener('account_error', () => {
        if (!isMountedRef.current) return;
        setSdkDeviceId(null);
        setSdkStatus('premium_required');
      });

      player.addListener('player_state_changed', (raw) => {
        if (!isMountedRef.current || !raw || typeof raw !== 'object') return;
        const state = raw as SpotifySdkPlaybackState;
        const currentTrack = state.track_window?.current_track;
        sdkBasePositionMsRef.current = state.position || 0;
        sdkStateTimestampRef.current = Date.now();
        setPlayback({
          isPaused: state.paused,
          isBuffering: Boolean(state.loading),
          positionMs: state.position || 0,
          durationMs: state.duration || currentTrack?.duration_ms || 0,
          playingUri: currentTrack?.uri ?? null,
        });
        if (currentTrack?.uri) {
          setSelectedTrackUri(currentTrack.uri);
        }
      });

      sdkPlayerRef.current = player;
      const connected = await player.connect();
      if (!connected && isMountedRef.current) {
        sdkPlayerRef.current = null;
        setSdkStatus('error');
      }
    },
    []
  );

  // Handle PKCE OAuth callback & restore existing listener Spotify session
  useEffect(() => {
    if (!publicClientId) return;
    let cancelled = false;
    void (async () => {
      await exchangeSpotifyPkceCallback(publicClientId);
      if (cancelled || !isMountedRef.current) return;
      const token = await getValidSpotifySdkToken(publicClientId);
      if (token && !cancelled && isMountedRef.current) {
        await connectSdkPlayer(publicClientId);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [connectSdkPlayer, publicClientId]);

  // Smooth position progression ticker while Web Playback SDK is actively playing
  useEffect(() => {
    if (!isSdkActive || playback.isPaused) return;
    const id = window.setInterval(() => {
      const elapsed = Date.now() - sdkStateTimestampRef.current;
      setPlayback((prev) => {
        if (prev.isPaused) return prev;
        const nextPos = sdkBasePositionMsRef.current + elapsed;
        const capped = prev.durationMs > 0 ? Math.min(prev.durationMs, nextPos) : nextPos;
        return { ...prev, positionMs: capped };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [isSdkActive, playback.isPaused]);

  const handleConnectSpotify = useCallback(() => {
    if (!publicClientId) return;
    setSdkStatus('connecting');
    void startSpotifyPkceLogin(publicClientId);
  }, [publicClientId]);

  const handleDisconnectSpotify = useCallback(() => {
    if (sdkPlayerRef.current) {
      try {
        sdkPlayerRef.current.disconnect();
      } catch {
        // ignore
      }
      sdkPlayerRef.current = null;
    }
    clearSdkSession();
    setSdkDeviceId(null);
    setSdkStatus(publicClientId ? 'disconnected' : 'unconfigured');
    setPlayback(INITIAL_PLAYBACK);
  }, [publicClientId]);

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

  useEffect(() => {
    isMountedRef.current = true;
    void refreshMetadata(true);
    return () => {
      isMountedRef.current = false;
      inFlightRef.current?.abort();
    };
  }, [refreshMetadata]);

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
        if (visible) void refreshMetadata(false);
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [refreshMetadata]);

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
      }, 120_000);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [isVisible, refreshMetadata]);

  // Play full-length track strictly via official Spotify Web Playback SDK
  const playTrackDirect = useCallback(
    (track: SpotifyTrackItem, startPositionMs = 0) => {
      setSelectedTrackUri(track.uri);
      setAudioError(false);

      if (!isSdkActive || !sdkDeviceId || !sdkPlayerRef.current || !publicClientId) {
        setNoticePrompted(true);
        setPlayback((prev) => ({
          ...prev,
          isPaused: true,
          isBuffering: false,
          positionMs: 0,
          durationMs: track.durationMs,
          playingUri: null,
        }));
        return;
      }

      setNoticePrompted(false);
      setPlayback((prev) => ({
        ...prev,
        isBuffering: true,
        positionMs: startPositionMs,
        durationMs: track.durationMs,
        playingUri: track.uri,
      }));
      void (async () => {
        try {
          await sdkPlayerRef.current?.activateElement?.();
        } catch {
          // ignore on browsers without activateElement
        }
        const token = await getValidSpotifySdkToken(publicClientId);
        if (!token || !isMountedRef.current) {
          setSdkStatus('disconnected');
          return;
        }
        const attempt = await startSdkPlaybackOnDevice({
          accessToken: token,
          deviceId: sdkDeviceId,
          trackUri: track.uri,
          playlistUri: `spotify:playlist:${SPOTIFY_PLAYLIST_ID}`,
          positionMs: startPositionMs,
        });
        if (!attempt.ok) {
          const fallbackAttempt = await startSdkPlaybackOnDevice({
            accessToken: token,
            deviceId: sdkDeviceId,
            trackUri: track.uri,
            positionMs: startPositionMs,
          });
          if (!fallbackAttempt.ok && isMountedRef.current) {
            if (fallbackAttempt.status === 403) {
              setSdkStatus('premium_required');
            } else {
              setAudioError(true);
              setPlayback((prev) => ({ ...prev, isPaused: true, isBuffering: false }));
            }
          }
        }
      })();
    },
    [isSdkActive, publicClientId, sdkDeviceId]
  );

  const pickNextTrack = useCallback(
    (direction: 1 | -1): SpotifyTrackItem | null => {
      if (tracks.length === 0) return null;
      if (tracks.length === 1) return tracks[0];
      if (shuffleRef.current) {
        const candidates = tracks.filter((_, idx) => idx !== activeIndex);
        return candidates[Math.floor(Math.random() * candidates.length)] ?? tracks[0];
      }
      const nextIdx = (activeIndex + direction + tracks.length) % tracks.length;
      return tracks[nextIdx] ?? tracks[0];
    },
    [activeIndex, tracks]
  );

  // Fallback official Spotify embed ONLY when playlist tracks could not be loaded
  useEffect(() => {
    if (!metadataSettled || isApiMode || iframeApiFailed) return;
    const mountEl = embedMountRef.current;
    if (!mountEl || controllerRef.current) return;

    let cancelled = false;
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
            uri: `spotify:playlist:${SPOTIFY_PLAYLIST_ID}`,
            width: '100%',
            height: typeof window !== 'undefined' && window.innerWidth < 640 ? 448 : 420,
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
  }, [iframeApiFailed, isApiMode, metadataSettled]);

  useEffect(() => {
    return () => {
      if (sdkPlayerRef.current) {
        try {
          sdkPlayerRef.current.disconnect();
        } catch {
          // ignore
        }
        sdkPlayerRef.current = null;
      }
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

  const handleTogglePlay = useCallback(() => {
    if (!activeTrack) return;
    if (!isSdkActive || !sdkPlayerRef.current) {
      setNoticePrompted(true);
      setSelectedTrackUri(activeTrack.uri);
      return;
    }
    setNoticePrompted(false);
    if (playback.playingUri !== activeTrack.uri) {
      playTrackDirect(activeTrack, 0);
      return;
    }
    void sdkPlayerRef.current.togglePlay().catch(() => {
      playTrackDirect(activeTrack, playback.positionMs);
    });
  }, [activeTrack, isSdkActive, playTrackDirect, playback.playingUri, playback.positionMs]);

  const handleTrackRowClick = useCallback(
    (track: SpotifyTrackItem) => {
      if (!isSdkActive || !sdkPlayerRef.current) {
        setSelectedTrackUri(track.uri);
        setNoticePrompted(true);
        setPlayback((prev) => ({
          ...prev,
          isPaused: true,
          isBuffering: false,
          positionMs: 0,
          durationMs: track.durationMs,
          playingUri: null,
        }));
        return;
      }
      setNoticePrompted(false);
      if (playback.playingUri === track.uri) {
        void sdkPlayerRef.current.togglePlay().catch(() => {
          playTrackDirect(track, playback.positionMs);
        });
        return;
      }
      playTrackDirect(track);
    },
    [isSdkActive, playTrackDirect, playback.playingUri, playback.positionMs]
  );

  const handlePrev = useCallback(() => {
    if (isSdkActive && playback.positionMs > 3000 && sdkPlayerRef.current) {
      sdkBasePositionMsRef.current = 0;
      sdkStateTimestampRef.current = Date.now();
      void sdkPlayerRef.current.seek(0);
      setPlayback((prev) => ({ ...prev, positionMs: 0 }));
      return;
    }
    const prev = pickNextTrack(-1);
    if (prev) playTrackDirect(prev);
  }, [isSdkActive, pickNextTrack, playTrackDirect, playback.positionMs]);

  const handleNext = useCallback(() => {
    const next = pickNextTrack(1);
    if (next) playTrackDirect(next);
  }, [pickNextTrack, playTrackDirect]);

  const handleSeek = useCallback(
    (seconds: number) => {
      if (!isSdkActive || !sdkPlayerRef.current) return;
      const targetMs = Math.max(0, Math.round(seconds * 1000));
      const maxMs = playback.durationMs > 0 ? playback.durationMs : activeTrack?.durationMs ?? targetMs;
      const clampedMs = Math.min(maxMs, targetMs);
      sdkBasePositionMsRef.current = clampedMs;
      sdkStateTimestampRef.current = Date.now();
      setPlayback((prev) => ({ ...prev, positionMs: clampedMs }));
      void sdkPlayerRef.current.seek(clampedMs);
    },
    [activeTrack?.durationMs, isSdkActive, playback.durationMs]
  );

  const playableDurationMs = computeEffectivePlayableDurationMs({
    isSdkActive,
    reportedDurationMs: playback.durationMs,
    trackDurationMs: activeTrack?.durationMs ?? 0,
  });
  const effectivePositionMs = isSdkActive ? playback.positionMs : 0;
  const progressRatio =
    playableDurationMs > 0
      ? Math.min(100, Math.max(0, (effectivePositionMs / playableDurationMs) * 100))
      : 0;
  const paddedIndex = tracks.length > 0 ? String(activeIndex + 1).padStart(2, '0') : '00';
  const paddedTotal = String(tracks.length).padStart(2, '0');
  const totalDurationLabel = tracks.length > 0 ? formatTotalDurationMs(tracks) : '';
  const remainingMs = Math.max(0, playableDurationMs - effectivePositionMs);
  const statusNoticeMessage =
    sdkStatus === 'premium_required'
      ? copy.premiumRequiredStatus
      : sdkStatus === 'error'
        ? copy.sdkErrorStatus
        : !isSdkActive && publicClientId
          ? copy.fullUnavailableConnect
          : !isSdkActive
            ? copy.fullUnavailableNoApp
            : null;

  return (
    <section
      id="playlist"
      ref={sectionRef}
      aria-labelledby="playlist-heading"
      data-testid="spotify-playlist-section"
      data-sync-mode={isApiMode ? 'api' : 'embed'}
      className="scroll-mt-24 border-t border-[var(--border-line)] bg-[var(--bg-page)] py-16 text-[var(--text-ink)] sm:scroll-mt-28 lg:py-20"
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
              {isSdkActive ? copy.descriptionFull : isApiMode ? copy.descriptionApi : copy.descriptionEmbed}
            </p>
          </div>

          <p className="font-ea-mono inline-flex w-fit shrink-0 self-start items-center gap-2 text-[10.5px] font-medium tracking-[0.14em] text-[#15803d] dark:text-[#1ed760] uppercase tabular-nums lg:self-auto">
            {copy.note}
            {tracks.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-muted)]">
                  {tracks.length} {copy.tracksCountSuffix}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Single Unified Luxury iOS Liquid Glass Music Panel */}
        <div
          data-testid="spotify-playlist-panel"
          className="spotify-ios-shell mt-7 overflow-hidden rounded-[24px] p-2.5 sm:rounded-[32px] sm:p-5 lg:p-6"
        >
          {/* Full-width Spotify Profile Header inside the same Liquid Glass frame */}
          <header
            data-testid="spotify-profile-header"
            className="mb-3.5 flex flex-col gap-3 border-b border-black/[0.08] px-1.5 pt-1.5 pb-4 sm:mb-5 sm:flex-row sm:items-center sm:gap-5 sm:px-2 sm:pt-1 sm:pb-6 dark:border-white/[0.1]"
          >
            <div className="flex items-center gap-3 sm:gap-5">
              {owner?.profileUrl ? (
                <a
                  href={owner.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${owner.displayName} — ${copy.spotifyProfileAria}`}
                  className="shrink-0 transition-transform duration-150 hover:scale-[1.02]"
                >
                  <SpotifyOwnerAvatar displayName={owner.displayName} />
                </a>
              ) : (
                <SpotifyOwnerAvatar displayName={owner?.displayName ?? null} />
              )}

              <div className="min-w-0 flex-1 sm:hidden">
                <div className="flex min-w-0 items-center gap-1.5">
                  <img
                    src={SPOTIFY_ICON_URL}
                    alt="Spotify"
                    width={14}
                    height={14}
                    className="h-3.5 w-3.5 shrink-0 object-contain"
                  />
                  <span
                    data-testid="spotify-header-owner-mobile"
                    className="font-ea-display truncate text-[15.5px] leading-tight font-bold tracking-[-0.02em] text-[var(--text-ink)]"
                  >
                    {owner?.displayName || copy.fallbackHeading}
                  </span>
                </div>
                <p
                  data-testid="spotify-header-playlist-name-mobile"
                  className="mt-0.5 text-[12.5px] leading-snug font-semibold text-[#15803d] text-balance dark:text-[#1ed760]"
                >
                  {playlistTitle}
                </p>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="hidden items-center gap-2 sm:flex">
                <img
                  src={SPOTIFY_ICON_URL}
                  alt="Spotify"
                  width={18}
                  height={18}
                  className="h-4.5 w-4.5 shrink-0 object-contain"
                />
                {owner?.profileUrl ? (
                  <a
                    href={owner.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="spotify-header-owner"
                    className="font-ea-display truncate text-[20px] leading-tight font-extrabold tracking-[-0.025em] text-[var(--text-ink)] transition-colors hover:text-[#15803d] dark:hover:text-[#1ed760]"
                  >
                    {owner.displayName}
                  </a>
                ) : (
                  <h3
                    data-testid="spotify-header-owner"
                    className="font-ea-display truncate text-[20px] leading-tight font-extrabold tracking-[-0.025em] text-[var(--text-ink)]"
                  >
                    {owner?.displayName || copy.fallbackHeading}
                  </h3>
                )}
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span
                  data-testid="spotify-header-playlist-name"
                  className="truncate text-[13.5px] font-semibold text-[#15803d] dark:text-[#1ed760]"
                >
                  {playlistTitle}
                </span>
              </div>

              <p
                data-testid="spotify-profile-description"
                className="text-[13px] leading-[1.58] text-[var(--text-muted)] sm:mt-1.5 sm:max-w-3xl sm:text-[14px] sm:leading-[1.6]"
              >
                {copy.profileDescription}
              </p>
            </div>
          </header>

          {!metadataSettled ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="spotify-ios-pane flex min-h-[460px] flex-col items-center justify-center rounded-[24px] p-6 lg:col-span-5">
                <Disc3 className="h-9 w-9 animate-spin text-[#1DB954]/80" aria-hidden="true" />
                <p className="mt-3 text-[13px] text-[var(--text-muted)]">{copy.loadingTracks}</p>
              </div>
              <div className="spotify-ios-pane flex flex-col gap-2.5 rounded-[24px] p-5 lg:col-span-7">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-14 animate-pulse rounded-[16px] bg-black/[0.045] dark:bg-white/[0.055]"
                  />
                ))}
              </div>
            </div>
          ) : isApiMode ? (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-5 lg:grid-cols-12">
              {/* Left Column: Now Playing Luxury iOS Card */}
              <div
                data-testid="spotify-now-playing-card"
                className="spotify-ios-pane relative flex flex-col justify-between overflow-hidden rounded-[20px] p-4 sm:rounded-[24px] sm:p-6 lg:col-span-5"
              >
                {/* Soft blurred ambient album aura behind artwork */}
                {(activeTrack?.albumCoverUrl || playlistCover) && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full opacity-[0.18] blur-[58px] dark:opacity-[0.28]"
                    style={{
                      backgroundImage: `url(${activeTrack?.albumCoverUrl || playlistCover})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                )}

                {/* Top Header: Playlist Identity + Owner Avatar + Official Spotify Badge */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <a
                      href={playlistUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={copy.playlistLinkAria}
                      className="h-11 w-11 shrink-0 overflow-hidden rounded-[13px] border border-black/10 bg-[var(--bg-muted)] shadow-sm dark:border-white/15"
                    >
                      <TrackArtworkThumb
                        src={playlistCover}
                        fallbackSrc={activeTrack?.albumCoverUrl ?? null}
                        alt={playlistTitle}
                        className="h-full w-full object-cover"
                        iconClassName="h-5 w-5 text-[#1DB954]"
                      />
                    </a>
                    <div className="min-w-0">
                      <a
                        href={playlistUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-ea-display block truncate text-[15px] leading-tight font-bold tracking-[-0.015em] text-[var(--text-ink)] transition-colors hover:text-[#15803d] dark:hover:text-[#1ed760]"
                      >
                        {playlistTitle}
                      </a>
                      {owner && (
                        <div className="mt-1 flex items-center gap-1.5">
                          {owner.avatarUrl && (
                            <img
                              src={owner.avatarUrl}
                              alt={owner.displayName}
                              referrerPolicy="no-referrer"
                              className="h-4 w-4 shrink-0 rounded-full border border-black/10 object-cover dark:border-white/20"
                            />
                          )}
                          <span
                            data-testid="spotify-owner-name"
                            className="truncate text-[12px] font-medium text-[var(--text-muted)]"
                          >
                            {owner.displayName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <a
                    href={playlistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={copy.playlistLinkAria}
                    className="liquid-glass-well grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform duration-150 hover:scale-105"
                    title="Spotify"
                  >
                    <img
                      src={SPOTIFY_ICON_URL}
                      alt="Spotify"
                      width={18}
                      height={18}
                      className="h-4.5 w-4.5 object-contain"
                    />
                  </a>
                </div>

                {/* Center Square Album Cover */}
                <div className="relative z-10 mt-6">
                  <div
                    className={`mx-auto aspect-square w-full max-w-[248px] overflow-hidden rounded-[22px] border border-black/10 bg-[var(--bg-muted)] shadow-[0_26px_48px_-18px_rgba(0,0,0,0.38)] transition-transform duration-300 ease-out dark:border-white/15 dark:shadow-[0_28px_56px_-18px_rgba(0,0,0,0.72)] ${
                      isPlaying ? 'scale-[1.02]' : 'scale-100'
                    }`}
                  >
                    {activeTrack?.spotifyUrl ? (
                      <a
                        href={activeTrack.spotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${activeTrack.title} — ${activeTrack.artists}`}
                        className="block h-full w-full"
                      >
                        <TrackArtworkThumb
                          src={activeTrack.albumCoverUrl}
                          fallbackSrc={playlistCover}
                          alt={`${activeTrack.title} — ${activeTrack.artists}`}
                          className="h-full w-full object-cover"
                          iconClassName="h-12 w-12 text-[#1DB954]/80"
                        />
                      </a>
                    ) : (
                      <TrackArtworkThumb
                        src={activeTrack?.albumCoverUrl ?? null}
                        fallbackSrc={playlistCover}
                        alt={activeTrack ? `${activeTrack.title} — ${activeTrack.artists}` : playlistTitle}
                        className="h-full w-full object-cover"
                        iconClassName="h-12 w-12 text-[#1DB954]/80"
                      />
                    )}
                  </div>

                  {/* Title & Artists */}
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
                        className="font-ea-display block truncate text-[21px] leading-snug font-bold tracking-[-0.025em] text-[var(--text-ink)] transition-colors hover:text-[#15803d] dark:hover:text-[#1ed760]"
                      >
                        {activeTrack.title}
                      </a>
                    ) : (
                      <p
                        data-testid="spotify-now-playing-title"
                        className="font-ea-display truncate text-[21px] leading-snug font-bold tracking-[-0.025em] text-[var(--text-ink)]"
                      >
                        {activeTrack?.title || playlistTitle}
                      </p>
                    )}
                    <p
                      data-testid="spotify-now-playing-artist"
                      className="mt-0.5 truncate text-[13.5px] font-medium text-[var(--text-muted)]"
                    >
                      {activeTrack?.artists}
                    </p>
                    <p
                      data-testid="spotify-playback-mode-meta"
                      className="font-ea-mono mt-1.5 text-[10.5px] font-medium tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums"
                    >
                      {paddedIndex} / {paddedTotal}
                      {activeTrack && activeTrack.durationMs > 0
                        ? ` · ${formatDurationMs(activeTrack.durationMs)}`
                        : ''}
                      {isSdkActive ? ` · ${copy.fullPlaybackTag}` : ''}
                    </p>
                  </div>
                </div>

                {/* iOS Scrubber & Transport Controls (volume UI removed; local SDK volume locked to 100%) */}
                <div className="relative z-10 mt-6 space-y-5 pb-1">
                  {/* Seek Bar (strictly tied to active Web Playback SDK session) */}
                  <div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, playableDurationMs / 1000)}
                      step={0.1}
                      value={Math.min(effectivePositionMs / 1000, playableDurationMs / 1000)}
                      disabled={!isSdkActive}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      aria-label={copy.seekAria}
                      data-testid="spotify-seek-bar"
                      style={{
                        background: `linear-gradient(to right, #1DB954 0%, #1DB954 ${progressRatio}%, rgba(120,120,128,0.22) ${progressRatio}%, rgba(120,120,128,0.22) 100%)`,
                      }}
                      className="spotify-ios-slider block w-full disabled:cursor-not-allowed disabled:opacity-55"
                    />
                    <div className="font-ea-mono mt-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                      <span data-testid="spotify-elapsed-time">{formatDurationMs(effectivePositionMs)}</span>
                      <span data-testid="spotify-remaining-time">-{formatDurationMs(remainingMs)}</span>
                    </div>
                  </div>

                  {/* Primary Transport Controls */}
                  <div className="flex items-center justify-center gap-3.5 sm:gap-4">
                    <button
                      type="button"
                      data-testid="spotify-shuffle-btn"
                      onClick={() => setShuffleEnabled((prev) => !prev)}
                      aria-pressed={shuffleEnabled}
                      aria-label={copy.shuffleAria}
                      className={`grid h-9 w-9 place-items-center rounded-full border transition-colors duration-150 ${
                        shuffleEnabled
                          ? 'border-[#1DB954]/50 bg-[#1DB954]/15 text-[#15803d] dark:text-[#1ed760]'
                          : 'border-transparent text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-ink)] dark:hover:bg-white/10'
                      }`}
                    >
                      <Shuffle className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="spotify-prev-btn"
                      onClick={handlePrev}
                      aria-label={copy.prevAria}
                      className="liquid-glass-pill-btn grid h-10 w-10 place-items-center rounded-full text-[var(--text-ink)] transition-colors duration-150 hover:text-[#1DB954]"
                    >
                      <SkipBack className="h-4 w-4 fill-current" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="spotify-play-btn"
                      onClick={handleTogglePlay}
                      aria-pressed={isPlaying}
                      aria-label={isPlaying ? copy.pauseAria : copy.playAria}
                      className="grid h-14 w-14 place-items-center rounded-full bg-[#1DB954] text-[#051209] shadow-[0_14px_30px_-8px_rgba(29,185,84,0.72),inset_0_1px_0_rgba(255,255,255,0.45)] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#1ed760] active:scale-95"
                    >
                      {isPlaying ? (
                        <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid="spotify-next-btn"
                      onClick={handleNext}
                      aria-label={copy.nextAria}
                      className="liquid-glass-pill-btn grid h-10 w-10 place-items-center rounded-full text-[var(--text-ink)] transition-colors duration-150 hover:text-[#1DB954]"
                    >
                      <SkipForward className="h-4 w-4 fill-current" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="spotify-repeat-btn"
                      onClick={() => setRepeatEnabled((prev) => !prev)}
                      aria-pressed={repeatEnabled}
                      aria-label={copy.repeatAria}
                      className={`grid h-9 w-9 place-items-center rounded-full border transition-colors duration-150 ${
                        repeatEnabled
                          ? 'border-[#1DB954]/50 bg-[#1DB954]/15 text-[#15803d] dark:text-[#1ed760]'
                          : 'border-transparent text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-ink)] dark:hover:bg-white/10'
                      }`}
                    >
                      <Repeat className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Official Spotify Web Playback SDK connection state / honest full-playback notice */}
                  {isSdkActive ? (
                    <div className="flex items-center justify-center gap-2 pt-0.5 text-[11px] text-[#15803d] dark:text-[#1ed760]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" aria-hidden="true" />
                      <span data-testid="spotify-sdk-status">{copy.fullPlaybackTag}</span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                      <button
                        type="button"
                        data-testid="spotify-disconnect-btn"
                        onClick={handleDisconnectSpotify}
                        className="inline-flex cursor-pointer items-center gap-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)]"
                      >
                        <LogOut className="h-3 w-3" aria-hidden="true" />
                        <span>{copy.disconnectSpotify}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-0.5 text-center">
                      {publicClientId && (
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            data-testid="spotify-connect-btn"
                            onClick={handleConnectSpotify}
                            disabled={sdkStatus === 'connecting'}
                            className="liquid-glass-pill-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.02em] text-[var(--text-ink)] transition-colors hover:text-[#15803d] disabled:opacity-60 dark:hover:text-[#1ed760]"
                          >
                            <img
                              src={SPOTIFY_ICON_URL}
                              alt=""
                              width={13}
                              height={13}
                              className="h-3.5 w-3.5 object-contain"
                            />
                            <span>
                              {sdkStatus === 'connecting' ? copy.connectingSpotify : copy.connectSpotify}
                            </span>
                          </button>
                        </div>
                      )}
                      {statusNoticeMessage && (
                        <p
                          data-testid="spotify-full-playback-notice"
                          role="status"
                          className={`mx-auto max-w-[300px] rounded-[14px] border px-3 py-2 text-[11.5px] leading-[1.45] transition-colors ${
                            noticePrompted
                              ? 'border-[#1DB954]/45 bg-[#1DB954]/10 text-[var(--text-ink)]'
                              : 'border-black/[0.08] bg-black/[0.03] text-[var(--text-muted)] dark:border-white/[0.1] dark:bg-white/[0.04]'
                          }`}
                        >
                          {statusNoticeMessage}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Scrollable Playlist Tracks with Per-Track Album Artwork */}
              <div
                data-testid="spotify-tracklist-card"
                className="spotify-ios-pane flex flex-col justify-between overflow-hidden rounded-[24px] lg:col-span-7"
              >
                <div className="flex items-center justify-between gap-3 border-b border-black/[0.07] px-5 py-4 dark:border-white/[0.09]">
                  <h3 className="font-ea-display text-[15px] font-bold tracking-[-0.015em] text-[var(--text-ink)]">
                    {copy.tracksHeader}
                  </h3>
                  <span className="font-ea-mono text-[11px] font-medium tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums">
                    {paddedIndex} / {paddedTotal}
                    {totalDurationLabel ? ` · ${totalDurationLabel}` : ''}
                  </span>
                </div>

                <div className="spotify-tracklist-scroll max-h-[540px] flex-1 space-y-1.5 overflow-y-auto overscroll-y-auto p-2 sm:p-4">
                  {tracks.map((track, idx) => {
                    const isActive = activeTrack?.uri === track.uri;
                    return (
                      <button
                        key={`${track.id}-${idx}`}
                        type="button"
                        data-testid={`spotify-track-row-${idx}`}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => handleTrackRowClick(track)}
                        className={`group flex min-h-[58px] w-full items-center gap-2.5 rounded-[14px] px-2.5 py-2.5 text-left transition-colors duration-150 sm:gap-3.5 sm:rounded-[16px] sm:px-3.5 ${
                          isActive
                            ? 'spotify-ios-row-active'
                            : 'border border-transparent hover:border-black/[0.06] hover:bg-white/60 dark:hover:border-white/[0.08] dark:hover:bg-white/[0.055]'
                        }`}
                      >
                        {/* Index / Active Equalizer */}
                        <span className="flex w-6 shrink-0 items-center justify-center">
                          {isActive && isPlaying ? (
                            <span
                              aria-hidden="true"
                              className="flex h-3.5 items-end gap-[2px]"
                            >
                              <span className="spotify-eq-bar h-full w-[2.5px] rounded-full bg-[#1DB954]" />
                              <span className="spotify-eq-bar h-full w-[2.5px] rounded-full bg-[#1DB954]" />
                              <span className="spotify-eq-bar h-full w-[2.5px] rounded-full bg-[#1DB954]" />
                            </span>
                          ) : (
                            <span
                              className={`font-ea-mono text-[11.5px] font-semibold tabular-nums ${
                                isActive
                                  ? 'text-[#15803d] dark:text-[#1ed760]'
                                  : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          )}
                        </span>

                        {/* Per-Track Real Album Cover / Profile Artwork (always shown) */}
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[11px] border border-black/10 bg-[var(--bg-muted)] shadow-[0_6px_14px_-8px_rgba(0,0,0,0.28)] sm:h-12 sm:w-12 dark:border-white/15">
                          <TrackArtworkThumb
                            src={track.albumCoverUrl}
                            fallbackSrc={playlistCover}
                            alt={`${track.title} — ${track.artists}`}
                            className="h-full w-full object-cover"
                            iconClassName="h-5 w-5 text-[#1DB954]/70"
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute inset-0 grid place-items-center bg-black/45 text-white transition-opacity duration-150 ${
                              isActive
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            {isActive && isPlaying ? (
                              <Pause className="h-4 w-4 fill-current" />
                            ) : (
                              <Play className="ml-0.5 h-4 w-4 fill-current" />
                            )}
                          </span>
                        </div>

                        {/* Title & Artist */}
                        <div className="min-w-0 flex-1">
                          <p
                            className={`line-clamp-2 text-[13.5px] leading-[1.32] font-semibold tracking-[-0.01em] sm:line-clamp-1 sm:text-[14px] ${
                              isActive
                                ? 'text-[#15803d] dark:text-[#1ed760]'
                                : 'text-[var(--text-ink)]'
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="mt-0.5 truncate text-[12px] text-[var(--text-muted)] sm:text-[12.5px]">
                            {track.artists}
                          </p>
                        </div>

                        {/* Duration */}
                        <span className="font-ea-mono shrink-0 whitespace-nowrap text-[11.5px] font-medium text-[var(--text-muted)] tabular-nums sm:text-[12px]">
                          {track.durationMs > 0 ? formatDurationMs(track.durationMs) : '--:--'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Clean Status Footer */}
                <div className="flex items-center justify-between gap-3 border-t border-black/[0.07] px-5 py-3.5 text-[12px] text-[var(--text-muted)] dark:border-white/[0.09]">
                  <span data-testid="spotify-status-text" className="truncate">
                    {audioError
                      ? copy.audioErrorStatus
                      : sdkStatus === 'premium_required'
                        ? copy.premiumRequiredStatus
                        : sdkStatus === 'error'
                          ? copy.sdkErrorStatus
                          : isSdkActive && playback.isBuffering
                            ? copy.bufferingStatus
                            : isPlaying && activeTrack
                              ? `${copy.playingStatus} · ${activeTrack.title}`
                              : isSdkActive && activeTrack && playback.positionMs > 0
                                ? `${copy.pausedStatus} · ${activeTrack.title}`
                                : !isSdkActive && publicClientId
                                  ? copy.fullUnavailableConnect
                                  : !isSdkActive
                                    ? copy.fullUnavailableNoApp
                                    : copy.readyStatus}
                  </span>
                  <span
                    data-testid="spotify-mode-badge"
                    className="font-ea-mono shrink-0 text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    {isSdkActive ? copy.manualPlayTag : 'SPOTIFY'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Single Unified Panel Fallback (official Spotify Embed when API hydration is unavailable) */
            <div data-testid="spotify-embed-panel" className="space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between gap-2.5 px-1.5 pt-0.5 sm:px-2">
                <a
                  href={playlistUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.playlistLinkAria}
                  className="inline-flex min-w-0 items-center gap-2 text-[12px] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[#15803d] sm:gap-2.5 dark:hover:text-[#1ed760]"
                >
                  <img
                    src={SPOTIFY_ICON_URL}
                    alt="Spotify"
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 shrink-0 object-contain"
                  />
                  <span className="shrink-0 font-semibold tracking-[-0.01em] text-[var(--text-ink)]">
                    Spotify
                  </span>
                  {playlistCover && (
                    <img
                      src={playlistCover}
                      alt={playlistTitle}
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 shrink-0 rounded-[5px] border border-[var(--border-line)] object-cover"
                    />
                  )}
                </a>

                <span
                  data-testid="spotify-embed-badge"
                  className="font-ea-mono shrink-0 text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase"
                >
                  {isSdkActive ? copy.manualPlayTag : 'SPOTIFY EMBED'}
                </span>
              </div>

              <div className="w-full overflow-hidden rounded-[18px] border border-[var(--border-line)] bg-[#121212] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]">
                <div ref={embedMountRef} data-testid="spotify-embed-mount" className="w-full" />
                {iframeApiFailed && (
                  <iframe
                    data-testid="spotify-embed-iframe"
                    title={playlistTitle}
                    src={SPOTIFY_PLAYLIST_EMBED_URL}
                    width="100%"
                    height="448"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block h-[448px] w-full border-0 sm:h-[420px]"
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

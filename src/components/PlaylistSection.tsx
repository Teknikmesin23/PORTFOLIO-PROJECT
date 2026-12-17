import { Disc3 } from 'lucide-react';
import { usePreferences } from '@/src/context/PreferencesContext';
import type { SupportedLanguage } from '@/src/utils/portfolio';

const SPOTIFY_PLAYLIST_EMBED_URL =
  'https://open.spotify.com/embed/playlist/3DQEQis2vFIQQRT4VLHa3r';

const PLAYLIST_COPY: Record<
  SupportedLanguage,
  {
    eyebrow: string;
    heading: string;
    description: string;
    note: string;
  }
> = {
  en: {
    eyebrow: '09 · Curated Audio Log',
    heading: 'ZAIN TRADE FX',
    description:
      'Selected studio, focus, and ambient tracks curated directly inside the portfolio. Scroll the tracklist below and press play inside Spotify’s player whenever you want to listen.',
    note: 'Manual Playback · Scrollable Playlist',
  },
  id: {
    eyebrow: '09 · Kurasi Audio & Fokus',
    heading: 'ZAIN TRADE FX',
    description:
      'Daftar putar pilihan untuk menemani sesi teknik, analisis data, dan fokus kerja. Gulir daftar lagu langsung di bawah ini dan tekan tombol Play bawaan Spotify saat ingin mendengarkan.',
    note: 'Putar Manual · Daftar Lagu Dapat Digulir',
  },
  'zh-CN': {
    eyebrow: '09 · 精选音频列表',
    heading: 'ZAIN TRADE FX',
    description:
      '精选用于工程设计与专注研究的播放列表。可在下方播放器内直接滚动曲目列表，并点击 Spotify 内置播放按钮收听。',
    note: '手动播放 · 支持曲目滚动',
  },
  ja: {
    eyebrow: '09 · キュレーション音楽',
    heading: 'ZAIN TRADE FX',
    description:
      '設計作業やリサーチ時の集中用プレイリストです。下のプレイヤー内でトラックリストをスクロールし、Spotify の再生ボタンから手動で再生できます。',
    note: '手動再生 · スクロール対応リスト',
  },
  ko: {
    eyebrow: '09 · 큐레이션 플레이리스트',
    heading: 'ZAIN TRADE FX',
    description:
      '엔지니어링 작업과 집중을 위해 선별한 플레이리스트입니다. 아래 플레이어 내부에서 트랙 목록을 스크롤하고 Spotify 기본 재생 컨트롤로 직접 감상하세요.',
    note: '수동 재생 · 스크롤 지원 목록',
  },
  ru: {
    eyebrow: '09 · Избранный плейлист',
    heading: 'ZAIN TRADE FX',
    description:
      'Подборка треков для инженерной работы и концентрации. Прокручивайте список треков внутри плеера и запускайте воспроизведение встроенной кнопкой Spotify.',
    note: 'Ручной запуск · Прокручиваемый список',
  },
};

export default function PlaylistSection() {
  const { language } = usePreferences();
  const copy = PLAYLIST_COPY[language] ?? PLAYLIST_COPY.en;

  return (
    <section
      id="playlist"
      aria-labelledby="playlist-heading"
      data-testid="zain-trade-fx-section"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-16 text-[var(--text-ink)] transition-colors duration-300 lg:py-20"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-5 border-b border-[var(--border-line)] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-ea-mono mb-2.5 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {copy.eyebrow}
            </p>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[#1DB954]">
                <Disc3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2
                id="playlist-heading"
                className="font-ea-display text-3xl leading-[0.96] font-black tracking-[-0.03em] uppercase sm:text-4xl lg:text-[44px]"
              >
                {copy.heading}
              </h2>
            </div>
            <p className="mt-3.5 text-[14.5px] leading-[1.68] text-[var(--text-muted)] sm:text-[15.5px]">
              {copy.description}
            </p>
          </div>

          <p className="font-ea-mono shrink-0 text-[10.5px] font-medium tracking-[0.16em] text-[var(--accent)] uppercase tabular-nums">
            {copy.note}
          </p>
        </div>

        <div className="mt-7 border border-[var(--border-line)] bg-[var(--bg-surface)] p-3 shadow-[0_20px_48px_-28px_rgba(0,0,0,0.28)] sm:p-5">
          <div className="overflow-hidden rounded-[12px] border border-[var(--border-line)] bg-[#121212]">
            <iframe
              data-testid="zain-trade-fx-iframe"
              title="ZAIN TRADE FX"
              src={SPOTIFY_PLAYLIST_EMBED_URL}
              width="100%"
              height="352"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              style={{
                display: 'block',
                width: '100%',
                height: '352px',
                border: 0,
                borderRadius: '12px',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Copy, Share2, X } from 'lucide-react';
import CeritakuBookCover from '@/src/components/ui/CeritakuBookCover';
import { getBookChapters } from '@/src/data/ceritakuLanguages';
import { useLocale } from '@/src/context/PreferencesContext';
import {
  CERITAKU_BOOK_META,
  countBookWords,
  estimateReadingMinutes,
  type PersonalNoteEntry,
} from '@/src/data/ceritakuBook';
import {
  getBookReaderStrings,
  getLocalizedBookMeta,
  getLocalizedNote,
} from '@/src/data/bookReaderTranslations';

interface PersonalNoteModalProps {
  note: PersonalNoteEntry | null;
  onClose: () => void;
  onOpenChapter: (chapterSlug: string) => void;
}

export function PersonalNoteModal({
  note,
  onClose,
  onOpenChapter,
}: PersonalNoteModalProps) {
  const { language } = useLocale();
  const s = useMemo(() => getBookReaderStrings(language), [language]);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setCopied(false);
    setShared(false);
  }, [note]);

  useEffect(() => {
    if (!note || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [note, onClose]);

  if (!note) return null;

  const loc = getLocalizedNote(note, language);
  const shareText = `“${loc.quote}”\n— ${note.attribution}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore when clipboard API unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/books/ceritaku-belum-selesai#${note.chapterSlug}`
        : '';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${loc.title} — ${CERITAKU_BOOK_META.title}`,
          text: shareText,
          url: shareUrl,
        });
        setShared(true);
        window.setTimeout(() => setShared(false), 2000);
        return;
      } catch {
        // user dismissed or share unavailable — fall through cleanly to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl ? `${shareText}\n${shareUrl}` : shareText);
    } catch {
      // ignore
    }
    setShared(true);
    window.setTimeout(() => setShared(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="personal-note-modal-title"
      data-testid={`personal-note-modal-${note.id}`}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/78 p-4 backdrop-blur-[4px] sm:p-6"
      onClick={onClose}
    >
      <div
        className="liquid-glass-card relative max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-[24px] p-6 text-[var(--text-ink)] sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={s.closeNoteAria}
          className="liquid-glass-pill-btn absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-btn)] hover:text-white sm:top-5 sm:right-5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <p className="font-ea-mono pr-12 text-[11px] font-semibold tracking-[0.2em] text-[var(--accent-text)] uppercase tabular-nums">
          {s.personalNotesTitle} · {s.noteWord} {note.number} / 15
        </p>

        <h2
          id="personal-note-modal-title"
          className="font-ea-display mt-2.5 pr-10 text-2xl leading-[1.12] font-black tracking-[-0.025em] text-[var(--text-ink)] sm:text-[28px]"
        >
          {loc.title}
        </h2>
        <p className="mt-1 font-serif text-[16px] italic text-[var(--text-muted)]">
          {loc.subtitle}
        </p>

        <div className="my-6 border-y border-[var(--border-line)] py-6">
          <blockquote className="font-serif text-[19.5px] leading-[1.68] font-medium text-[var(--text-ink)] sm:text-[21px]">
            “{loc.quote}”
          </blockquote>
          <p className="mt-4 font-ea-mono text-[10.5px] tracking-[0.06em] text-[var(--text-muted)]">
            — {note.attribution}
          </p>
        </div>

        <p className="text-[14px] leading-[1.7] text-[var(--text-ink)]/82">
          {loc.reflection}
        </p>

        <p className="mt-4 text-[12.5px] text-[var(--text-muted)]">
          {s.sourceLabel}:{' '}
          <span className="font-medium text-[var(--text-ink)]">{loc.sourceLabel}</span>
        </p>

        <p className="font-ea-mono mt-1.5 text-[10.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
          {loc.tags.join(' · ')}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid={`personal-note-copy-${note.id}`}
              onClick={() => void handleCopy()}
              className="liquid-glass-pill-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-[11px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-colors hover:text-[var(--accent-text)]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-[#1ed760]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? s.copied : s.copy}</span>
            </button>

            <button
              type="button"
              data-testid={`personal-note-share-${note.id}`}
              onClick={() => void handleShare()}
              className="liquid-glass-pill-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-[11px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-colors hover:text-[var(--accent-text)]"
            >
              {shared ? (
                <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-[#1ed760]" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{shared ? s.shared : s.share}</span>
            </button>
          </div>

          <button
            type="button"
            data-testid={`personal-note-source-link-${note.id}`}
            onClick={() => {
              onClose();
              onOpenChapter(note.chapterSlug);
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--accent-btn)] px-5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_10px_22px_-12px_rgba(255,72,41,0.65)] transition-opacity hover:opacity-92"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{s.openSourceChapter}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Portfolio metadata follows all six site languages; the actual reader stays bilingual.
export const BOOK_PORTFOLIO_COPY = {
  "en": {
    "title": "My Story Is Not Over Yet",
    "synopsis": "An autobiographical novel tracing a life from childhood to the end of 2026. Across twelve chapters, it explores first love, the loss of a mother, education, life abroad, ambition, setbacks, and self-discovery. Amid change and separation, it reflects on maturity, faith, and the courage to accept the past and build a future.",
    "abstract": "Abstract",
    "chapters": "Main Chapters",
    "editions": "Reading Languages",
    "en": "English",
    "id": "Indonesian",
    "default": "Default"
  },
  "id": {
    "title": "Ceritaku Belum Selesai",
    "synopsis": "Novel autobiografis yang menelusuri perjalanan hidup dari masa kanak-kanak hingga akhir 2026. Melalui dua belas bab, kisah ini merangkai cinta pertama, kehilangan Ibu, perjuangan pendidikan, pengalaman di luar negeri, ambisi, kegagalan, dan pencarian jati diri. Di tengah perubahan dan perpisahan, buku ini merefleksikan kedewasaan, iman, serta keberanian menerima masa lalu dan membangun masa depan.",
    "abstract": "Abstrak",
    "chapters": "Bab Utama",
    "editions": "Pilihan Bahasa",
    "en": "Bahasa Inggris",
    "id": "Bahasa Indonesia",
    "default": "Utama"
  },
  "zh-CN": {
    "title": "我的故事尚未结束",
    "synopsis": "这部自传体小说回顾了从童年到2026年末的人生历程。全书共十二章，讲述初恋、失去母亲、求学、海外生活、追求理想、经历挫折与寻找自我的故事。在变化与离别之中，作者思考成长、信仰，以及接纳过去、迈向未来的勇气。",
    "abstract": "内容简介",
    "chapters": "正文篇章",
    "editions": "阅读语言",
    "en": "英语",
    "id": "印度尼西亚语",
    "default": "默认"
  },
  "ja": {
    "title": "私の物語はまだ終わっていない",
    "synopsis": "幼少期から2026年末までの人生をたどる自伝的小説。全十二章を通して、初恋、母との死別、学業、海外生活、向上心、挫折、そして自分自身を見つめ直す過程を描く。変化と別れの中で、成長と信仰、過去を受け入れ未来を築く勇気について考える。",
    "abstract": "あらすじ",
    "chapters": "本編の章数",
    "editions": "読書言語",
    "en": "英語",
    "id": "インドネシア語",
    "default": "既定"
  },
  "ko": {
    "title": "나의 이야기는 아직 끝나지 않았다",
    "synopsis": "어린 시절부터 2026년 말까지의 삶을 돌아보는 자전적 소설이다. 열두 장에 걸쳐 첫사랑, 어머니와의 이별, 학업, 해외 생활, 포부, 좌절과 자아 발견의 여정을 그린다. 변화와 이별 속에서 성숙과 신앙, 과거를 받아들이고 미래를 만들어 갈 용기를 성찰한다.",
    "abstract": "줄거리",
    "chapters": "본편 장 수",
    "editions": "읽기 언어",
    "en": "영어",
    "id": "인도네시아어",
    "default": "기본"
  },
  "ru": {
    "title": "Моя история ещё не окончена",
    "synopsis": "Автобиографический роман о жизненном пути от детства до конца 2026 года. В двенадцати главах раскрываются темы первой любви, потери матери, учёбы, жизни за рубежом, амбиций, неудач и поиска себя. На фоне перемен и расставаний автор размышляет о взрослении, вере и смелости принять прошлое и строить будущее.",
    "abstract": "Аннотация",
    "chapters": "Основные главы",
    "editions": "Языки чтения",
    "en": "Английский",
    "id": "Индонезийский",
    "default": "Основной"
  }
} as const;

interface BookDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReadBook: () => void;
}

export function BookDetailsModal({
  isOpen,
  onClose,
  onReadBook,
}: BookDetailsModalProps) {
  const { language } = useLocale();
  const s = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const englishWords = countBookWords(getBookChapters('en'));
  const indonesianWords = countBookWords(getBookChapters('id'));
  const labels = BOOK_PORTFOLIO_COPY[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-details-modal-title"
      data-testid="book-details-modal"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/78 p-4 backdrop-blur-[4px] sm:p-6"
      onClick={onClose}
    >
      <div
        className="book-detail-panel liquid-glass-card relative max-h-[calc(100dvh-1.5rem)] w-full max-w-[1060px] overflow-y-auto rounded-[28px] p-5 text-[var(--text-ink)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
          @keyframes book-detail-enter { from { opacity: 0; transform: translateY(8px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
          @keyframes book-detail-copy-enter { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
          .book-detail-panel { animation: book-detail-enter 240ms ease-out both; }
          .book-detail-copy { animation: book-detail-copy-enter 360ms ease-out 90ms both; }
          @media (max-width: 639px) {
            .book-detail-panel { padding: 14px; max-height: calc(100dvh - 16px); }
            .book-detail-grid { gap: 10px; }
            .book-detail-aside { flex-direction: row; gap: 12px; padding-right: 28px; }
            .book-detail-cover { width: 66px; flex-shrink: 0; margin: 0; }
            .book-detail-quote { margin: 0; padding: 6px 0; font-size: 12px; line-height: 1.35; }
            #book-details-modal-title { font-size: 23px; line-height: 1.12; }
            .book-detail-meta { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 8px; }
            .book-detail-meta > div { padding: 5px 3px; overflow-wrap: anywhere; }
            .book-detail-meta dt { font-size: 8.5px; letter-spacing: .025em; }
            .book-detail-meta dd { font-size: 10.5px; }
            .book-detail-editions { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
            .book-detail-editions > div { padding: 5px 4px; }
            .book-detail-editions > div > p { font-size: 11px; }
          }
          @media (prefers-reduced-motion: reduce) { .book-detail-panel, .book-detail-copy { animation: none; } }
        `}</style>
        <button
          type="button"
          onClick={onClose}
          aria-label={s.closeDetailsAria}
          className="liquid-glass-pill-btn absolute z-10 top-3 right-3 grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-btn)] hover:text-white sm:top-5 sm:right-5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="book-detail-grid grid grid-cols-1 items-center gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-5">
          <aside className="book-detail-aside flex min-w-0 flex-col items-center lg:border-r lg:border-[var(--border-line)] lg:pr-6">
          <div className="book-detail-cover mx-auto w-[142px] sm:w-[168px] lg:w-[176px]">
            <div className="overflow-hidden rounded-[8px] shadow-lg">
              <CeritakuBookCover compact />
            </div>
          </div>

        <blockquote className="book-detail-quote mt-4 border-y border-[var(--border-line)] py-3 text-center font-serif text-[15px] leading-[1.5] italic text-[var(--text-ink)]">
          “{bookMeta.featuredQuote}”
        </blockquote>

          </aside>
          <div className="min-w-0">
          <div className="min-w-0 text-center">
            <p className="font-ea-mono text-[10.5px] font-semibold tracking-[0.18em] text-[var(--accent-text)] uppercase">
              {s.bookDetailsBadge} · {bookMeta.edition}
            </p>
            <h2
              id="book-details-modal-title"
              className="mt-1.5 font-serif text-[27px] leading-[1.08] font-semibold tracking-[-0.025em] sm:text-[32px] text-[var(--text-ink)]"
            >
              {labels.title}
            </h2>
            <p className="mt-1 font-serif text-[15px] leading-snug italic text-[var(--text-muted)]">
              {bookMeta.subtitle}
            </p>
            <p className="mt-1.5 text-[13px] font-semibold tracking-wide text-[var(--text-ink)]">
              {CERITAKU_BOOK_META.author}
            </p>
            <p className="mt-3 text-left font-ea-mono text-[10.5px] font-semibold tracking-[0.16em] text-[var(--accent-text)] uppercase">{labels.abstract}</p>
            <p className="book-detail-copy mt-1.5 text-left text-[13px] leading-[1.5] text-[var(--text-ink)]/90">
              {labels.synopsis}
            </p>
          </div>
        <dl className="book-detail-meta book-detail-copy mt-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-muted)]/30 p-1.5 text-center text-[12px] sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-line)]/60 px-2 py-2">
                <dt className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                  {s.pubYear}
                </dt>
                <dd className="mt-0.5 font-semibold">{CERITAKU_BOOK_META.publicationYear}</dd>
              </div>
              <div className="rounded-xl border border-[var(--border-line)]/60 px-2 py-2">
                <dt className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                  {s.storyPeriod}
                </dt>
                <dd className="mt-0.5 font-semibold">{CERITAKU_BOOK_META.storyPeriod}</dd>
              </div>
              <div className="rounded-xl border border-[var(--border-line)]/60 px-2 py-2">
                <dt className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                  {s.publisher}
                </dt>
                <dd className="mt-0.5 font-semibold">{bookMeta.publisher}</dd>
              </div>
              <div className="rounded-xl border border-[var(--border-line)]/60 px-2 py-2">
                <dt className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">{labels.chapters}</dt>
                <dd className="mt-0.5 font-semibold">12</dd>
              </div>
              <div className="rounded-xl border border-[var(--border-line)]/60 px-2 py-2">
                <dt className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                  {s.location}
                </dt>
                <dd className="mt-0.5 font-medium">{CERITAKU_BOOK_META.location}</dd>
              </div>
              <div className="rounded-xl border border-[var(--border-line)]/60 px-2 py-2">
                <dt className="font-ea-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                  {s.plannedSigning}
                </dt>
                <dd className="mt-0.5 font-medium">{bookMeta.plannedSigningDate}</dd>
              </div>
            </dl>
            <div className="book-detail-copy mt-3">
              <p className="font-ea-mono mb-1.5 text-center text-[10px] font-semibold tracking-[0.15em] text-[var(--text-muted)] uppercase">{labels.editions}</p>
              <div className="book-detail-editions grid grid-cols-1 gap-2 sm:grid-cols-2">
                {([{ name: labels.en, words: englishWords, primary: true }, { name: labels.id, words: indonesianWords, primary: false }]).map(edition => (
                  <div key={edition.name} className="liquid-glass-subcard rounded-xl px-3 py-2 text-center">
                    <p className="font-semibold text-[14px]">{edition.name} {edition.primary && <span className="ml-1 rounded-full bg-[var(--accent)]/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-text)] uppercase">{labels.default}</span>}</p>
                    <p className="mt-1 text-[12px] tabular-nums text-[var(--text-muted)]">± {estimateReadingMinutes(edition.words)} {s.minReadWord} · {edition.words.toLocaleString(language)} {s.wordsWord}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <p className="font-ea-mono mb-1.5 text-center text-[10px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">{s.genreLabel}</p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {bookMeta.genre.split(/[,·、・]/).map(genre => genre.trim()).filter(Boolean).map(genre => (
                  <span key={genre} className="flex min-h-8 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-muted)]/35 px-2 text-center text-[11px] font-medium leading-tight text-[var(--text-ink)]">{genre}</span>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--border-line)] pt-3">
              <button
                type="button"
                onClick={onClose}
                className="liquid-glass-pill-btn min-h-[42px] rounded-full px-4 text-[11px] font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase hover:text-[var(--text-ink)]"
              >
                {s.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReadBook();
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_10px_22px_-12px_rgba(255,72,41,0.65)] transition-opacity hover:opacity-92"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{s.readBook}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

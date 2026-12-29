import {useAxonDetail} from '@/src/utils/axonEvents';
import { localValue, type ArchiveMetadata } from '@/src/utils/managedArchive';
import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Share2, X } from 'lucide-react';
import CeritakuBookCover from '@/src/components/ui/CeritakuBookCover';
import { getBookChapters } from '@/src/data/ceritakuLanguages';
import { useLocale } from '@/src/context/PreferencesContext';
import {
  CERITAKU_BOOK_META,
  countBookWords,
  estimateReadingMinutes,
  FRAGMENTS_OF_BECOMING_NOTES,
  type PersonalNoteEntry,
} from '@/src/data/ceritakuBook';
import {
  getBookReaderStrings,
  getLocalizedBookMeta,
  getLocalizedNote,
} from '@/src/data/bookReaderTranslations';

interface PersonalNoteModalProps {
  override?: ArchiveMetadata;
  note: PersonalNoteEntry | null;
  onClose: () => void;
}

export function PersonalNoteModal({
  note,
  onClose,
  override,
}: PersonalNoteModalProps) {
  const { language } = useLocale();
  const s = useMemo(() => getBookReaderStrings(language), [language]);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  useAxonDetail(note ? "note-"+note.id : null,true);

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

  const base = getLocalizedNote(note, language);
  const loc = {...base,title:localValue(override?.title,language,base.title),quote:localValue(override?.body,language,localValue(override?.description,language,base.quote))};
  const attribution = override?.author || note.attribution;
  const shareText = `${loc.title}\n\n${loc.quote}\n\n— ${attribution}`;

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
        ? `${window.location.origin}/#journal`
        : '';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${loc.title} — ${s.personalNotesTitle}`,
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
        className="liquid-glass-card relative max-h-[calc(100dvh-2rem)] w-full max-w-[740px] overflow-y-auto overscroll-contain rounded-[26px] p-6 text-[var(--text-ink)] sm:p-9"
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
          {s.personalNotesTitle} · {s.noteWord} {note.number} / {String(FRAGMENTS_OF_BECOMING_NOTES.length).padStart(2, '0')}
        </p>

        <h2
          id="personal-note-modal-title"
          className="mt-3 pr-8 font-serif text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--text-ink)] sm:text-[37px]"
        >
          {loc.title}
        </h2>
        <div className="my-5 h-px w-16 bg-[var(--accent)]/70" aria-hidden="true" />
        <article lang={language} className="font-serif text-[17px] leading-[1.8] text-[var(--text-ink)] sm:text-[20px] sm:leading-[1.82]">
          <p className="break-words hyphens-auto text-justify [text-align-last:start] [text-wrap:pretty] first-letter:font-semibold">{loc.quote}</p>
        </article>
        <p className="mt-5 border-t border-[var(--border-line)] pt-4 text-right font-serif text-[14px] italic text-[var(--text-muted)]">— {attribution}</p>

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

          <button type="button" onClick={onClose} className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[var(--accent-btn)] px-5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-opacity hover:opacity-92">{s.close}</button>
        </div>
      </div>
    </div>
  );
}

import { BOOK_PORTFOLIO_COPY } from '@/src/data/bookPortfolioCopy';
export { BOOK_PORTFOLIO_COPY } from '@/src/data/bookPortfolioCopy';

interface BookDetailsModalProps {
  override?: ArchiveMetadata;
  isOpen: boolean;
  onClose: () => void;
  onReadBook: () => void;
}

export function BookDetailsModal({
  isOpen,
  onClose,
  onReadBook,
  override,
}: BookDetailsModalProps) {
  const { language } = useLocale();
  const s = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);
  useAxonDetail(isOpen?"book-featured":null,true);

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
  const labels = {...BOOK_PORTFOLIO_COPY[language], title:localValue(override?.title,language,BOOK_PORTFOLIO_COPY[language].title),synopsis:localValue(override?.description,language,BOOK_PORTFOLIO_COPY[language].synopsis)};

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
              {override?.author || CERITAKU_BOOK_META.author}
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

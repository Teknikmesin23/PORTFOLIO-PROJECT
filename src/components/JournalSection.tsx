import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Search,
  X,
} from 'lucide-react';
import CeritakuBookCover from '@/src/components/ui/CeritakuBookCover';
import { BookDetailsModal, PersonalNoteModal } from '@/src/components/ui/PersonalNoteModal';
import { useLocale } from '@/src/context/PreferencesContext';
import { BERKSHIRE_LETTERS } from '@/src/data/berkshireLetters';
import {
  CERITAKU_BOOK_META,
  CERITAKU_CHAPTERS,
  FRAGMENTS_OF_BECOMING_META,
  FRAGMENTS_OF_BECOMING_NOTES,
  countBookWords,
  estimateReadingMinutes,
  type PersonalNoteEntry,
} from '@/src/data/ceritakuBook';
import {
  getBookReaderStrings,
  getLocalizedBookMeta,
  getLocalizedNote,
} from '@/src/data/bookReaderTranslations';
import {
  ARCHIVE_CATEGORY_ORDER,
  ARCHIVE_STATIC_DOCUMENTS,
  BERKSHIRE_OFFICIAL_INDEX_URL,
  extractBerkshireFileName,
  formatBerkshireFormatLabel,
  formatBerkshireTitle,
  getArchiveStrings,
  type ArchiveCategory,
} from '@/src/data/readingArchive';
import type { BerkshireLetterEntry } from '@/src/utils/berkshire';
import type { EssayItem } from '@/src/utils/portfolio';

interface JournalSectionProps {
  onSelectEssay?: (essay: EssayItem) => void;
  onSelectBerkshire: (letter: BerkshireLetterEntry) => void;
  onOpenBook?: (chapterSlug?: string | null) => void;
}

export default function JournalSection({
  onSelectBerkshire,
  onOpenBook,
}: JournalSectionProps) {
  const { language, t } = useLocale();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const bookStrings = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);
  const [category, setCategory] = useState<ArchiveCategory>('books');
  const [query, setQuery] = useState('');
  const [showAllBerkshire, setShowAllBerkshire] = useState(false);
  const [selectedNote, setSelectedNote] = useState<PersonalNoteEntry | null>(null);
  const [bookDetailsOpen, setBookDetailsOpen] = useState(false);

  const totalBookWords = useMemo(() => countBookWords(CERITAKU_CHAPTERS), []);
  const bookReadMinutes = useMemo(
    () => estimateReadingMinutes(totalBookWords),
    [totalBookWords]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const sortedBerkshire = useMemo(
    () => [...BERKSHIRE_LETTERS].sort((a, b) => b.fiscalYear - a.fiscalYear),
    []
  );

  const showCeritakuBook = useMemo(() => {
    if (category !== 'all' && category !== 'books') return false;
    if (!normalizedQuery) return true;
    const haystack = [
      CERITAKU_BOOK_META.title,
      CERITAKU_BOOK_META.englishTitle,
      bookMeta.subtitle,
      CERITAKU_BOOK_META.author,
      bookMeta.genre,
      bookMeta.languageName,
      CERITAKU_BOOK_META.publicationYear,
      CERITAKU_BOOK_META.storyPeriod,
      bookMeta.description,
      ...CERITAKU_BOOK_META.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  }, [bookMeta, category, normalizedQuery]);

  const filteredPersonalNotes = useMemo(() => {
    if (category !== 'all' && category !== 'notes') return [];
    return FRAGMENTS_OF_BECOMING_NOTES.filter((note) => {
      if (!normalizedQuery) return true;
      const loc = getLocalizedNote(note, language);
      const haystack = [
        FRAGMENTS_OF_BECOMING_META.title,
        note.code,
        note.number,
        note.englishTitle,
        note.indonesianTitle,
        loc.title,
        loc.subtitle,
        loc.quote,
        loc.reflection,
        loc.sourceLabel,
        note.leadItalic ?? '',
        note.quote,
        note.attribution,
        ...loc.tags,
        ...note.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [category, language, normalizedQuery]);

  // Preserve journal articles verbatim (Articles & Essays and Documents & References removed)
  const filteredDocuments = useMemo(() => {
    return ARCHIVE_STATIC_DOCUMENTS.filter((doc) => {
      if (category !== 'all' && doc.category !== category) return false;
      if (!normalizedQuery) return true;
      const haystack = `${doc.code} ${doc.year} ${doc.title} ${doc.source} ${doc.fileName} ${doc.formatLabel}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [category, normalizedQuery]);

  const filteredBerkshire = useMemo(() => {
    if (category !== 'all' && category !== 'berkshire') return [];
    return sortedBerkshire.filter((letter) => {
      if (!normalizedQuery) return true;
      const localizedTitle = formatBerkshireTitle(language, letter.fiscalYear);
      const enTitle = formatBerkshireTitle('en', letter.fiscalYear);
      const fileName = extractBerkshireFileName(letter.sourceUrl);
      const fmt = formatBerkshireFormatLabel(letter.documentFormat);
      const haystack = `${letter.entryNumber} ${letter.fiscalYear} ${letter.author} ${letter.verifiedPublicationDate} ${localizedTitle} ${enTitle} ${fileName} ${fmt}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [category, language, normalizedQuery, sortedBerkshire]);

  const isSearching = normalizedQuery.length > 0;
  const visibleBerkshire =
    category === 'berkshire' || isSearching || showAllBerkshire
      ? filteredBerkshire
      : filteredBerkshire.slice(0, 3);

  const totalMatches =
    (showCeritakuBook ? 1 : 0) +
    filteredPersonalNotes.length +
    filteredDocuments.length +
    filteredBerkshire.length;

  const hasArchiveRows =
    filteredDocuments.length > 0 || filteredBerkshire.length > 0;

  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-muted)]/40 py-20 text-[var(--text-ink)] lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--border-line)] pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {archive.sectionKicker}
            </p>
            <h2
              id="journal-heading"
              className="font-ea-display text-4xl leading-[0.95] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[50px]"
            >
              {archive.sectionTitle}
            </h2>
            <p className="mt-3 max-w-xl text-[14.5px] leading-[1.6] text-[var(--text-muted)]">
              {archive.sectionSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7 lg:items-end">
            <div className="relative w-full max-w-md">
              <label htmlFor="journal-search" className="sr-only">
                {archive.searchPlaceholder}
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                id="journal-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={archive.searchPlaceholder}
                className="liquid-glass-well font-ea-mono w-full rounded-full py-2.5 pr-9 pl-10 text-[12.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/75 focus:border-[var(--accent)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={archive.clearSearch}
                  className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label={archive.sectionTitle}
              className="flex flex-wrap gap-1.5 lg:justify-end"
            >
              {ARCHIVE_CATEGORY_ORDER.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    data-testid={`journal-filter-${cat}`}
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'bg-[var(--accent-btn)] text-white shadow-[0_8px_18px_-10px_rgba(255,72,41,0.75)]'
                        : 'liquid-glass-pill-btn text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                    }`}
                  >
                    {archive.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Official Berkshire archive bar shown when browsing Berkshire Letters */}
        {category === 'berkshire' && (
          <div className="liquid-glass-subcard mt-6 flex flex-col gap-3 rounded-[18px] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="font-ea-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
              <span className="font-semibold text-[var(--accent-text)]">
                BERKSHIRE HATHAWAY INC.
              </span>
              <span aria-hidden="true">·</span>
              <span>{archive.berkshireOfficialRange(filteredBerkshire.length)}</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="normal-case tracking-normal opacity-90">
                {archive.berkshireOfficialNote}
              </span>
            </div>

            <a
              href={BERKSHIRE_OFFICIAL_INDEX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-ea-mono inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--accent-text)] uppercase underline underline-offset-4 hover:opacity-80"
            >
              <span>{archive.berkshireOfficialIndex}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {totalMatches === 0 ? (
          <div className="liquid-glass-card mt-6 rounded-[24px] py-16 text-center">
            <p className="text-[15.5px] text-[var(--text-muted)]">{archive.emptyTitle}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="liquid-glass-pill-btn mt-4 inline-flex items-center rounded-full px-4 py-2 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] uppercase"
            >
              {archive.emptyReset}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            {/* Books / E-books: Ceritaku Belum Selesai Featured Book Card */}
            {showCeritakuBook && (
              <article
                data-testid="archive-book-ceritaku"
                className="liquid-glass-card relative overflow-hidden rounded-[28px] p-5 sm:p-7 lg:p-8"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--accent)]/[0.06] blur-3xl dark:bg-[var(--accent)]/[0.11]"
                />
                <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(210px,29%)_minmax(0,1fr)] lg:gap-9">
                  <div className="mx-auto w-full max-w-[220px] shrink-0 md:max-w-[300px]">
                    <button
                      type="button"
                      onClick={() => onOpenBook?.(null)}
                      aria-label={`${bookStrings.openBookAria} ${CERITAKU_BOOK_META.title}`}
                      className="group relative block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-[12px]"
                    >
                      {/* Subtle physical page stack edge */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-[5px] -right-[5px] w-[8px] rounded-r-[4px] border-y border-r border-black/10 bg-gradient-to-r from-[#dfd6c6] via-[#f2ece0] to-[#d6ccb8] transition-transform duration-300 group-hover:translate-x-0.5 dark:border-white/10 dark:from-[#26231e] dark:via-[#343028] dark:to-[#1f1c18]"
                      />
                      <div className="relative overflow-hidden rounded-[6px_12px_12px_6px] border border-black/8 shadow-[0_26px_52px_-20px_rgba(0,0,0,0.44),0_2px_6px_rgba(0,0,0,0.1)] transition-transform duration-300 group-hover:-translate-y-1.5 dark:border-white/12 dark:shadow-[0_30px_58px_-16px_rgba(0,0,0,0.78)]">
                        <CeritakuBookCover compact />
                      </div>
                    </button>
                  </div>

                  <div className="min-w-0 w-full">
                    {/* Crisp iOS Liquid Glass Eyebrow Badges */}
                    <div className="grid grid-cols-2 items-stretch gap-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.65fr)_minmax(0,1.65fr)]">
                      <span className="font-ea-mono inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full text-center border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-3 py-1 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] uppercase backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        <span>{archive.categories.books}</span>
                      </span>
                      <span className="liquid-glass-subcard font-ea-mono inline-flex min-h-9 items-center justify-center rounded-full text-center px-2.5 py-1 text-[10.5px] font-medium tracking-[0.1em] text-[var(--text-muted)] uppercase tabular-nums">
                        {CERITAKU_BOOK_META.publicationYear}
                      </span>
                      <span className="liquid-glass-subcard font-ea-mono inline-flex items-center rounded-full px-2.5 py-1 text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase col-span-2 xl:col-span-1">
                        {bookMeta.languageName}
                      </span>
                    </div>

                    <h3 className="font-ea-display mt-4 text-[30px] leading-[1.08] font-bold tracking-[-0.025em] text-[var(--text-ink)] sm:text-[38px] lg:text-[44px]">
                      {CERITAKU_BOOK_META.title}
                    </h3>
                    <p className="mt-1.5 font-serif text-[17px] leading-[1.45] italic text-[var(--text-muted)] sm:text-[19px]">
                      {bookMeta.subtitle}
                    </p>
                    <p className="mt-3 text-[15px] font-semibold tracking-[-0.005em] text-[var(--text-ink)]">
                      {CERITAKU_BOOK_META.author}
                    </p>

                    <p className="mt-4 w-full text-[15px] leading-[1.7] text-[var(--text-ink)]/90 md:text-justify lg:text-[16px]">
                      {bookMeta.description}
                    </p>

                    {/* Clean Liquid Glass Reading Metadata Strip */}
                    <div className="mt-5 grid grid-cols-1 gap-2 text-[12px] font-medium text-[var(--text-ink)]/85 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
                      <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center tabular-nums sm:col-span-2 xl:col-span-1">
                        <Clock className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>
                          ± {bookReadMinutes} {bookStrings.minReadWord} · {totalBookWords.toLocaleString(language === 'id' ? 'id-ID' : 'en-US')} {bookStrings.wordsWord}
                        </span>
                      </span>
                      <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center rounded-full px-3 py-2 text-center">
                        {bookMeta.edition}
                      </span>
                      <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center rounded-full px-3 py-2 text-center tabular-nums">
                        {CERITAKU_BOOK_META.storyPeriod}
                      </span>
                    </div>

                    {/* Subtle Genre Chips */}
                    <div className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
                      {bookMeta.genre
                        .split(/[,·、・]/)
                        .map((item) => item.trim())
                        .filter(Boolean)
                        .map((tag) => (
                          <span
                            key={tag}
                            className="liquid-glass-subcard flex min-h-9 items-center justify-center rounded-full px-2.5 py-2 text-center text-[11.5px] font-medium leading-tight text-[var(--text-muted)] transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none"
                          >
                            {tag}
                          </span>
                        ))}
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-line)] pt-4 sm:grid-cols-2">
                      <button
                        type="button"
                        data-testid="archive-read-book-btn"
                        onClick={() => onOpenBook?.(null)}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-6 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{bookStrings.readBook}</span>
                      </button>

                      <button
                        type="button"
                        data-testid="archive-view-book-details-btn"
                        onClick={() => setBookDetailsOpen(true)}
                        className="liquid-glass-pill-btn inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full px-5 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--accent-text)] active:translate-y-0"
                      >
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{bookStrings.viewDetails}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Personal Notes Collection: Fragments of Becoming (15 Balanced Editorial Entries) */}
            {filteredPersonalNotes.length > 0 && (
              <div data-testid="fragments-of-becoming-section">
                <div className="mb-5 flex flex-col gap-1.5 border-b border-[var(--border-line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-ea-mono text-[10.5px] font-semibold tracking-[0.2em] text-[var(--accent-text)] uppercase">
                      {bookStrings.personalNotesEyebrow} · {FRAGMENTS_OF_BECOMING_NOTES.length} {bookStrings.notesWord}
                    </p>
                    <h3 className="font-ea-display mt-1 text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] sm:text-[26px]">
                      {bookStrings.personalNotesTitle}
                    </h3>
                    <p className="mt-1 font-serif text-[14.5px] italic text-[var(--text-muted)]">
                      {bookStrings.personalNotesSubtitle}
                    </p>
                  </div>
                  <p className="font-ea-mono text-[10.5px] tracking-[0.06em] text-[var(--text-muted)]">
                    {FRAGMENTS_OF_BECOMING_META.attribution}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                  {filteredPersonalNotes.map((note) => {
                    const loc = getLocalizedNote(note, language);
                    return (
                      <button
                        key={note.id}
                        type="button"
                        data-testid={`personal-note-card-${note.id}`}
                        onClick={() => setSelectedNote(note)}
                        className="liquid-glass-card group flex h-full flex-col justify-between rounded-[22px] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/35"
                      >
                        <div className="flex flex-1 flex-col">
                          <div className="font-ea-mono flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase tabular-nums">
                            <span className="text-[var(--accent-text)]">
                              {note.number} / {String(FRAGMENTS_OF_BECOMING_NOTES.length).padStart(2, '0')}
                            </span>
                            <span className="truncate text-[var(--text-muted)]">
                              {loc.sourceLabel.split('—')[0].trim()}
                            </span>
                          </div>

                          <div className="mt-4">
                            <h4 className="font-ea-display text-[17px] leading-[1.22] font-bold tracking-[-0.02em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)]">
                              {loc.title}
                            </h4>
                            <p className="mt-1 font-serif text-[13.5px] italic text-[var(--text-muted)]">
                              {loc.subtitle}
                            </p>
                          </div>

                          <div className="relative mt-4 flex-1 pt-2">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -top-2 -left-1 font-serif text-[34px] leading-none text-[var(--accent)]/25 select-none"
                            >
                              “
                            </span>
                            <blockquote className="relative line-clamp-4 pl-4 font-serif text-[14.5px] leading-[1.68] text-[var(--text-ink)]/90">
                              {loc.quote}
                            </blockquote>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border-line)]/80 pt-3.5">
                          <span className="font-ea-mono truncate text-[10px] tracking-[0.06em] text-[var(--text-muted)]">
                            {loc.tags.slice(0, 2).join(' · ')}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-ea-mono text-[10px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors group-hover:text-[var(--accent-text)]">
                            <span>{archive.readNote}</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Existing Journal Articles, Essays, Notes & Berkshire Letters List */}
            {hasArchiveRows && (
              <div className="liquid-glass-card overflow-hidden rounded-[24px]">
                <ul className="divide-y divide-[var(--border-line)]">
                  {/* Static Journal Articles (verbatim titles, filenames, URLs) */}
                  {filteredDocuments.map((doc) => (
                    <li key={doc.id}>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group grid w-full grid-cols-1 items-baseline gap-3 px-4 py-5 text-left transition-colors hover:bg-[var(--bg-muted)]/45 sm:px-6 md:grid-cols-12 md:gap-6"
                      >
                        <div className="font-ea-mono flex items-center gap-3 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums md:col-span-3">
                          <span className="text-[var(--accent-text)]">{doc.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.year}</span>
                        </div>

                        <div className="min-w-0 md:col-span-6">
                          <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)] sm:text-[20px]">
                            {doc.title}
                          </h3>
                          <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">{doc.source}</p>
                          <p className="font-ea-mono mt-1.5 inline-flex max-w-full items-center gap-1.5 text-[11px] text-[var(--text-muted)]/90">
                            <FileText className="h-3 w-3 shrink-0 text-[var(--accent-text)]/80" aria-hidden="true" />
                            <span className="truncate">{doc.fileName}</span>
                          </p>
                        </div>

                        <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase md:col-span-3 md:justify-end">
                          <span className="text-right">
                            {archive.categories[doc.category]}{' '}
                            <span className="text-[var(--accent-text)]">/</span> {doc.formatLabel}
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)]" />
                        </div>
                      </a>
                    </li>
                  ))}

                  {/* Official Berkshire Hathaway Shareholder Letters (1977–2024): uniform title + official metadata only */}
                  {visibleBerkshire.map((letter) => {
                    const uniformTitle = formatBerkshireTitle(language, letter.fiscalYear);
                    const formatLabel = formatBerkshireFormatLabel(letter.documentFormat);
                    const fileName = extractBerkshireFileName(letter.sourceUrl);
                    return (
                      <li key={letter.id}>
                        <button
                          type="button"
                          data-testid={`berkshire-entry-${letter.fiscalYear}`}
                          onClick={() => onSelectBerkshire(letter)}
                          className="group grid w-full grid-cols-1 items-baseline gap-3 px-4 py-5 text-left transition-colors hover:bg-[var(--bg-muted)]/45 sm:px-6 md:grid-cols-12 md:gap-6"
                        >
                          <div className="font-ea-mono flex flex-col gap-1 md:col-span-3">
                            <div className="flex items-center gap-2.5 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums">
                              <span className="text-[var(--accent-text)]">{letter.entryNumber}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {t.journal.berkshireUi.fiscalYearPrefix} {letter.fiscalYear}
                              </span>
                            </div>
                            {letter.verifiedPublicationDate && (
                              <span className="text-[11px] tracking-[0.06em] text-[var(--text-muted)]/85">
                                {letter.verifiedPublicationDate}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 md:col-span-6">
                            <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)] sm:text-[20px]">
                              {uniformTitle}
                            </h3>
                            <p className="font-ea-mono mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--text-muted)]">
                              <span>{letter.author}</span>
                              <span aria-hidden="true" className="opacity-50">
                                ·
                              </span>
                              <span>{fileName}</span>
                            </p>
                          </div>

                          <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase md:col-span-3 md:justify-end">
                            <span className="text-right">
                              {archive.categories.berkshire}{' '}
                              <span className="text-[var(--accent-text)]">/</span> {formatLabel}
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)]" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {category === 'all' && !isSearching && filteredBerkshire.length > 3 && (
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-line)] px-4 py-4 sm:px-6">
                    <span className="font-ea-mono text-[11px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireOfficialRange(filteredBerkshire.length)}
                    </span>
                    <button
                      type="button"
                      data-testid="berkshire-toggle-all"
                      onClick={() => setShowAllBerkshire((prev) => !prev)}
                      className="liquid-glass-pill-btn font-ea-mono inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent-text)]"
                    >
                      {showAllBerkshire ? (
                        <>
                          <span>{archive.berkshireShowFewer}</span>
                          <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          <span>{archive.berkshireShowAll(filteredBerkshire.length)}</span>
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <PersonalNoteModal
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
        onOpenChapter={(chapterSlug) => onOpenBook?.(chapterSlug)}
      />

      <BookDetailsModal
        isOpen={bookDetailsOpen}
        onClose={() => setBookDetailsOpen(false)}
        onReadBook={() => onOpenBook?.(null)}
      />
    </section>
  );
}

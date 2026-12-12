import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, ExternalLink, FileText, Search, X } from 'lucide-react';
import { usePreferences } from '@/src/context/PreferencesContext';
import { BERKSHIRE_LETTERS } from '@/src/data/berkshireLetters';
import { JOURNAL_ESSAYS } from '@/src/data/portfolioData';
import {
  ARCHIVE_CATEGORY_ORDER,
  ARCHIVE_STATIC_DOCUMENTS,
  BERKSHIRE_OFFICIAL_INDEX_URL,
  ESSAY_ARCHIVE_CATEGORY,
  extractBerkshireFileName,
  formatBerkshireFormatLabel,
  formatBerkshireTitle,
  getArchiveStrings,
  type ArchiveCategory,
} from '@/src/data/readingArchive';
import type { BerkshireLetterEntry } from '@/src/utils/berkshire';
import type { EssayItem } from '@/src/utils/portfolio';

interface JournalSectionProps {
  onSelectEssay: (essay: EssayItem) => void;
  onSelectBerkshire: (letter: BerkshireLetterEntry) => void;
}

export default function JournalSection({
  onSelectEssay,
  onSelectBerkshire,
}: JournalSectionProps) {
  const { language, t } = usePreferences();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const [category, setCategory] = useState<ArchiveCategory>('all');
  const [query, setQuery] = useState('');
  const [showAllBerkshire, setShowAllBerkshire] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const sortedBerkshire = useMemo(
    () => [...BERKSHIRE_LETTERS].sort((a, b) => b.fiscalYear - a.fiscalYear),
    []
  );

  // Preserve original note titles, summaries, filenames, and URLs verbatim
  const filteredDocuments = useMemo(() => {
    return ARCHIVE_STATIC_DOCUMENTS.filter((doc) => {
      if (category !== 'all' && doc.category !== category) return false;
      if (!normalizedQuery) return true;
      const haystack = `${doc.code} ${doc.year} ${doc.title} ${doc.source} ${doc.fileName} ${doc.formatLabel}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [category, normalizedQuery]);

  const filteredEssays = useMemo(() => {
    return JOURNAL_ESSAYS.filter((essay) => {
      const mapped = ESSAY_ARCHIVE_CATEGORY[essay.id] ?? 'essays';
      if (category !== 'all' && mapped !== category) return false;
      if (!normalizedQuery) return true;
      const haystack = `${essay.issue} ${essay.date} ${essay.title} ${essay.summary} ${essay.topic}`.toLowerCase();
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
    filteredDocuments.length + filteredEssays.length + filteredBerkshire.length;

  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-muted)]/40 py-20 text-[var(--text-ink)] transition-colors duration-300 lg:py-28"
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
                className="font-ea-mono w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2.5 pr-9 pl-10 text-[12.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/75 focus:border-[var(--accent)] focus:outline-none"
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
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_8px_18px_-10px_rgba(255,72,41,0.75)]'
                        : 'border-[var(--border-line)] bg-[var(--bg-surface)]/75 text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-ink)]'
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
          <div className="flex flex-col gap-3 border-b border-[var(--border-line)] bg-[var(--bg-surface)]/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-ea-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
              <span className="font-semibold text-[var(--accent)]">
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
              className="font-ea-mono inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--accent)] uppercase underline underline-offset-4 hover:opacity-80"
            >
              <span>{archive.berkshireOfficialIndex}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {totalMatches === 0 ? (
          <div className="border-b border-[var(--border-line)] py-16 text-center">
            <p className="text-[15.5px] text-[var(--text-muted)]">{archive.emptyTitle}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-4 border-b border-[var(--accent)] pb-0.5 text-[12px] font-semibold tracking-[0.12em] text-[var(--accent)] uppercase"
            >
              {archive.emptyReset}
            </button>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-[var(--border-line)] border-b border-[var(--border-line)]">
              {/* Static Journal Articles & Reference Documents (verbatim titles, filenames, URLs) */}
              {filteredDocuments.map((doc) => (
                <li key={doc.id}>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid w-full grid-cols-1 items-baseline gap-3 py-5 text-left transition-colors hover:bg-[var(--bg-surface)] sm:px-3 md:grid-cols-12 md:gap-6"
                  >
                    <div className="font-ea-mono flex items-center gap-3 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums md:col-span-3">
                      <span className="text-[var(--accent)]">{doc.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.year}</span>
                    </div>

                    <div className="min-w-0 md:col-span-6">
                      <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent)] sm:text-[20px]">
                        {doc.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">{doc.source}</p>
                      <p className="font-ea-mono mt-1.5 inline-flex max-w-full items-center gap-1.5 text-[11px] text-[var(--text-muted)]/90">
                        <FileText className="h-3 w-3 shrink-0 text-[var(--accent)]/80" aria-hidden="true" />
                        <span className="truncate">{doc.fileName}</span>
                      </p>
                    </div>

                    <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase md:col-span-3 md:justify-end">
                      <span className="text-right">
                        {archive.categories[doc.category]}{' '}
                        <span className="text-[var(--accent)]">/</span> {doc.formatLabel}
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                    </div>
                  </a>
                </li>
              ))}

              {/* Engineering Articles, Essays & Personal Notes (kept in verbatim original text) */}
              {filteredEssays.map((essay) => {
                const mappedCat = ESSAY_ARCHIVE_CATEGORY[essay.id] ?? 'essays';
                return (
                  <li key={essay.id}>
                    <button
                      type="button"
                      onClick={() => onSelectEssay(essay)}
                      className="group grid w-full grid-cols-1 items-baseline gap-3 py-5 text-left transition-colors hover:bg-[var(--bg-surface)] sm:px-3 md:grid-cols-12 md:gap-6"
                    >
                      <div className="font-ea-mono flex items-center gap-3 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums md:col-span-3">
                        <span className="text-[var(--accent)]">{essay.issue}</span>
                        <span aria-hidden="true">·</span>
                        <span>{essay.date}</span>
                      </div>

                      <div className="min-w-0 md:col-span-6">
                        <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent)] sm:text-[20px]">
                          {essay.title}
                        </h3>
                        <p className="mt-1 text-[14px] leading-[1.58] text-[var(--text-muted)]">
                          {essay.summary}
                        </p>
                      </div>

                      <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase md:col-span-3 md:justify-end">
                        <span>{archive.categories[mappedCat]}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                      </div>
                    </button>
                  </li>
                );
              })}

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
                      className="group grid w-full grid-cols-1 items-baseline gap-3 py-5 text-left transition-colors hover:bg-[var(--bg-surface)] sm:px-3 md:grid-cols-12 md:gap-6"
                    >
                      <div className="font-ea-mono flex flex-col gap-1 md:col-span-3">
                        <div className="flex items-center gap-2.5 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums">
                          <span className="text-[var(--accent)]">{letter.entryNumber}</span>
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
                        <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent)] sm:text-[20px]">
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
                          <span className="text-[var(--accent)]">/</span> {formatLabel}
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {category === 'all' && !isSearching && filteredBerkshire.length > 3 && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-line)] py-4 sm:px-3">
                <span className="font-ea-mono text-[11px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                  {archive.berkshireOfficialRange(filteredBerkshire.length)}
                </span>
                <button
                  type="button"
                  data-testid="berkshire-toggle-all"
                  onClick={() => setShowAllBerkshire((prev) => !prev)}
                  className="font-ea-mono inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-[11px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
          </>
        )}
      </div>
    </section>
  );
}

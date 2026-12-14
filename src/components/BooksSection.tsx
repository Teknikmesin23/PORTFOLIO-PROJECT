import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Eye, FolderCode } from 'lucide-react';
import LiveProjectFrame from '@/src/components/LiveProjectFrame';
import {
  AuthorCoverDays,
  AuthorCoverLamp,
  AuthorCoverPath,
  AuthorCoverSunrise,
} from '@/src/components/ui/elias-author-hero';
import { usePreferences } from '@/src/context/PreferencesContext';
import { PORTFOLIO_WORKS, PROJECT_DEVELOPMENTS } from '@/src/data/portfolioData';
import { getArchiveStrings } from '@/src/data/readingArchive';
import {
  isValidExternalUrl,
  type ProjectDevelopmentItem,
  type WorkItem,
} from '@/src/utils/portfolio';

type Section03Filter = 'All' | 'Publications' | 'Experience' | 'Projects';

const FILTER_OPTIONS: Section03Filter[] = ['All', 'Publications', 'Experience', 'Projects'];

const COVER_MAP = {
  sunrise: AuthorCoverSunrise,
  lamp: AuthorCoverLamp,
  path: AuthorCoverPath,
  days: AuthorCoverDays,
} as const;

function getDisplayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

interface BooksSectionProps {
  onSelectWork: (work: WorkItem) => void;
  onSelectProject?: (project: ProjectDevelopmentItem) => void;
}

export default function BooksSection({ onSelectWork, onSelectProject }: BooksSectionProps) {
  const { language, t } = usePreferences();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const [category, setCategory] = useState<Section03Filter>('All');

  const publicationWorks = PORTFOLIO_WORKS.filter((w) => w.category === 'Publications');
  const experienceWorks = PORTFOLIO_WORKS.filter(
    (w) => w.category === 'Monographs' || w.category === 'Essays'
  );

  const showPublications = category === 'All' || category === 'Publications';
  const showExperience = category === 'All' || category === 'Experience';
  const showProjects = category === 'All' || category === 'Projects';

  const renderWorkCard = (work: WorkItem) => {
    const CoverArt = COVER_MAP[work.art];
    const localized = t.books.items[work.id];
    const catLabel =
      work.category === 'Publications'
        ? t.books.categories.Publications
        : t.books.categories.Experience;
    const title = localized?.title ?? work.title;
    const subtitle = localized?.subtitle ?? work.subtitle;
    const coverLines = localized?.coverLines ?? work.coverLines;
    const topics = localized?.topics ?? work.topics;
    const publisher = localized?.publisher ?? work.publisher;

    return (
      <article
        key={work.id}
        data-testid={`work-card-${work.id}`}
        className="group grid h-full grid-cols-1 overflow-hidden rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] shadow-[0_14px_34px_-26px_rgba(0,0,0,0.45)] transition-colors hover:border-[var(--border-strong)] sm:grid-cols-[210px_1fr]"
      >
        {/* Left Clothbound Dark Linen Book Stage */}
        <button
          type="button"
          onClick={() => onSelectWork(work)}
          aria-label={`${t.books.readExcerpt}: ${title}`}
          className="relative flex flex-col items-center justify-center overflow-hidden border-b border-[var(--border-line)] bg-[var(--bg-muted)]/80 px-5 py-8 text-left sm:border-r sm:border-b-0"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 42%, rgba(255, 92, 61, 0.11), transparent 68%), linear-gradient(to right, var(--border-line) 1px, transparent 1px), linear-gradient(to bottom, var(--border-line) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 22px 22px, 22px 22px',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            <div
              className="relative aspect-[100/140] w-[142px] overflow-hidden rounded-[2px_7px_7px_2px] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[-1.6deg]"
              style={{
                backgroundColor: work.colors.cover,
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.022) 0 1px, transparent 1px 3px), repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0 1px, transparent 1px 3px), linear-gradient(145deg, rgba(255,255,255,0.11) 0%, transparent 45%, rgba(0,0,0,0.38) 100%)',
                borderLeft: `8px solid ${work.colors.spine}`,
                boxShadow:
                  '4px 0 0 var(--book-paper, #ebe5da), 6px 0 0 var(--book-paper-edge, #cfc6b5), 0 22px 34px -14px rgba(0,0,0,0.62)',
              }}
            >
              <CoverArt className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22] mix-blend-screen" />

              {/* Debossed cloth hinge groove */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[6px] bg-gradient-to-r from-black/50 via-white/18 to-transparent"
              />

              {/* Hairline embossed foil border */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[7px] left-[9px] rounded-[1px_3px_3px_1px] border border-[#f5f1ea]/22"
              />

              <div
                className="relative z-10 flex h-full flex-col justify-between p-4 pl-[17px]"
                style={{ color: work.colors.type }}
              >
                <div className="min-w-0">
                  <span className="font-ea-mono block truncate text-[6.5px] font-semibold tracking-[0.2em] uppercase opacity-70">
                    {work.year ?? localized?.label ?? work.label}
                  </span>
                  <p className="font-ea-display mt-2 flex flex-col gap-[2px] text-[11px] leading-[1.02] font-black tracking-[-0.02em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                    {coverLines.map((line) => (
                      <span key={line} className="block truncate whitespace-nowrap">
                        {line}
                      </span>
                    ))}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#f5f1ea]/22 pt-1.5">
                  <span className="font-ea-mono text-[6px] font-semibold tracking-[0.18em] uppercase opacity-80">
                    Daffa Zain
                  </span>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: work.colors.spine }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="mt-3 h-2.5 w-28 rounded-full bg-black/35 blur-[6px] transition-all duration-500 group-hover:w-24 group-hover:opacity-75"
            />
          </div>
        </button>

        {/* Right Editorial Details Column */}
        <div className="flex min-w-0 flex-col justify-between p-6 sm:p-7">
          <div className="min-w-0">
            <div className="font-ea-mono flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.12em] text-[var(--accent)] uppercase tabular-nums">
              <span className="font-semibold">{catLabel}</span>
              {work.year && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">
                    ·
                  </span>
                  <span className="text-[var(--text-muted)]">{work.year}</span>
                </>
              )}
            </div>

            <p className="mt-1.5 text-[12px] leading-snug font-medium text-[var(--text-muted)]">
              {publisher}
            </p>

            <h4 className="font-ea-display mt-3 text-lg leading-[1.18] font-black tracking-[-0.02em] text-balance text-[var(--text-ink)] uppercase sm:text-[19px]">
              {title}
            </h4>

            <p className="mt-2.5 text-[14px] leading-[1.64] text-[var(--text-ink)]/82">
              {subtitle}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3.5 border-t border-[var(--border-line)] pt-4">
            <p className="font-ea-mono text-[11.5px] leading-[1.5] text-[var(--text-muted)]">
              {topics.map((topic, tIdx) => (
                <span key={topic}>
                  {tIdx > 0 && <span className="mx-1.5 text-[var(--accent)]">·</span>}
                  {topic}
                </span>
              ))}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                data-testid={`work-detail-btn-${work.id}`}
                onClick={() => onSelectWork(work)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 py-2 text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.books.readExcerpt}</span>
              </button>

              {work.externalUrl && (
                <a
                  href={work.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-ea-mono inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--accent)] uppercase underline underline-offset-4 transition-opacity hover:opacity-80"
                >
                  <span>{t.books.viewPublication}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      id="books"
      aria-labelledby="books-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-muted)]/45 py-20 text-[var(--text-ink)] transition-colors duration-300 lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-6 border-b border-[var(--border-line)] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {t.books.eyebrow}
            </p>
            <h2
              id="books-heading"
              className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[56px]"
            >
              {t.books.heading}
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter publications, experience, and project development by group"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_OPTIONS.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  data-testid={`works-filter-${item.toLowerCase()}`}
                  aria-pressed={active}
                  onClick={() => setCategory(item)}
                  className={`rounded-full border px-3.5 py-1.5 text-[10.5px] font-semibold tracking-[0.1em] uppercase transition-colors sm:px-4 sm:py-2 sm:text-[11.5px] sm:tracking-[0.11em] ${
                    active
                      ? 'border-[var(--text-ink)] bg-[var(--text-ink)] text-[var(--bg-page)]'
                      : 'border-[var(--border-line)] bg-[var(--bg-surface)]/85 text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  {t.books.categories[item]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 space-y-14">
          {showPublications && (
            <div id="research-publications" data-testid="group-research-publications">
              <div className="mb-6 border-b border-[var(--border-line)] pb-3.5">
                <h3 className="font-ea-display text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]">
                  {t.books.groups.publicationsTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:auto-rows-fr">
                {publicationWorks.map(renderWorkCard)}
              </div>
            </div>
          )}

          {showExperience && (
            <div id="experience-records" data-testid="group-experience-records">
              <div className="mb-6 border-b border-[var(--border-line)] pb-3.5">
                <h3 className="font-ea-display text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]">
                  {t.books.groups.experienceTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:auto-rows-fr">
                {experienceWorks.map(renderWorkCard)}
              </div>
            </div>
          )}

          {showProjects && (
            <div id="project-development" data-testid="group-project-development">
              <div className="mb-6 border-b border-[var(--border-line)] pb-3.5">
                <h3 className="font-ea-display text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]">
                  {t.books.groups.projectsTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:auto-rows-fr">
                {PROJECT_DEVELOPMENTS.map((project) => {
                  const localizedDesc =
                    t.books.groups.projects[project.id]?.description ?? project.description;
                  const hostLabel = getDisplayHost(project.url);

                  return (
                    <article
                      key={project.id}
                      data-testid={`project-card-${project.id}`}
                      className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[0_16px_38px_-28px_rgba(0,0,0,0.48)] transition-all duration-300 hover:border-[var(--border-strong)] sm:p-6"
                    >
                      <div>
                        {/* Interactive clickable live preview matching certificate preview polish */}
                        {isValidExternalUrl(project.url) && (
                          <button
                            type="button"
                            onClick={() => onSelectProject?.(project)}
                            aria-label={`${archive.projectModal.inspectLive}: ${project.title}`}
                            className="relative block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            <LiveProjectFrame
                              url={project.url}
                              title={project.title}
                              className="transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
                            />
                          </button>
                        )}

                        <div className="font-ea-mono mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] tracking-[0.12em] uppercase">
                          <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap text-[var(--accent)]">
                            <FolderCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{t.books.groups.projectsTitle}</span>
                          </span>
                          <span className="truncate text-[var(--text-muted)]">{hostLabel}</span>
                        </div>

                        <h4 className="font-ea-display mt-2.5 text-xl leading-[1.15] font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-[22px]">
                          {project.title}
                        </h4>

                        <p className="mt-2 text-[14px] leading-[1.64] text-[var(--text-ink)]/82">
                          {localizedDesc}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] pt-4">
                        {onSelectProject && isValidExternalUrl(project.url) ? (
                          <button
                            type="button"
                            data-testid={`project-inspect-${project.id}`}
                            onClick={() => onSelectProject(project)}
                            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-muted)]/70 px-4 py-2 text-[11px] font-semibold tracking-[0.11em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{archive.projectModal.inspectLive}</span>
                          </button>
                        ) : (
                          <span className="font-ea-mono truncate text-[11px] text-[var(--text-muted)]">
                            {hostLabel}
                          </span>
                        )}

                        {isValidExternalUrl(project.url) && (
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`project-link-${project.id}`}
                            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 py-2 text-[11px] font-semibold tracking-[0.11em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            <span>{t.books.groups.viewProjectLink}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

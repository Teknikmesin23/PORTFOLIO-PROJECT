import { lazy, Suspense, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Eye, FolderCode, Pencil, Plus,Search } from 'lucide-react';

import LiveProjectFrame from '@/src/components/LiveProjectFrame';
import {
  AuthorCoverDays,
  AuthorCoverLamp,
  AuthorCoverPath,
  AuthorCoverSunrise,
} from '@/src/components/ui/elias-author-hero';
import { useLocale } from '@/src/context/PreferencesContext';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { PORTFOLIO_WORKS, PROJECT_DEVELOPMENTS } from '@/src/data/portfolioData';
import { getArchiveStrings } from '@/src/data/readingArchive';
import { getExperienceAdminLabels } from '@/src/utils/experienceRecords';
import {
  isValidExternalUrl,
  type ProjectDevelopmentItem,
  type WorkItem,
} from '@/src/utils/portfolio';

const ExperienceRecordEditorModal = lazy(() => import('@/src/components/ExperienceRecordEditorModal'));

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
  experienceWorks?: WorkItem[];
  overriddenExperienceIds?: Set<string>;
  isAdminVerified?: boolean;adminOnly?:boolean;
  onSaveExperienceWork?: (work: WorkItem) => Promise<'synced' | 'local-only'>;
  onDeleteExperienceWork?: (id: string) => Promise<void>;
}

export default function BooksSection({
  onSelectWork,
  onSelectProject,
  experienceWorks: externalExperienceWorks,
  overriddenExperienceIds,
  isAdminVerified = false,adminOnly=false,
  onSaveExperienceWork,
  onDeleteExperienceWork,
}: BooksSectionProps) {
  const { language, t } = useLocale();
  const management = usePortfolioManagement();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const adminLabels = useMemo(() => getExperienceAdminLabels(language), [language]);
  const [category, setCategory] = useState<Section03Filter>(adminOnly?'Experience':'All');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingWork, setEditingWork] = useState<WorkItem | null>(null);
  const [recordQuery,setRecordQuery]=useState('');
  const [adminToast, setAdminToast] = useState<string | null>(null);

  const localizeWork = (work: WorkItem): WorkItem => {
    if (work.category !== 'Publications' && overriddenExperienceIds?.has(work.id)) return work;
    // Apply original translations first; admin metadata and locale-specific edits take priority.
    const translated = t.books.items[work.id];
    return translated ? {
      ...work,
      title: translated.title ?? work.title,
      subtitle: translated.subtitle ?? work.subtitle,
      label: translated.label ?? work.label,
      coverLines: translated.coverLines ?? work.coverLines,
      topics: translated.topics ?? work.topics,
      publisher: translated.publisher ?? work.publisher,
      chapterTitle: translated.chapterTitle ?? work.chapterTitle,
      excerpt: translated.excerpt ?? work.excerpt,
      extendedExcerpt: translated.extendedExcerpt ?? work.extendedExcerpt,
      takeaways: translated.takeaways ?? work.takeaways,
    } : work;
  };
  const applyWorkFields = (group: 'publications' | 'experience', work: WorkItem): WorkItem => {
    const field = <T,>(key: string, fallback: T) => management.field(group, work.id, key, fallback);
    return {
      ...work,
      category: group === 'publications' ? 'Publications' : (work.category === 'Essays' ? 'Essays' : 'Monographs'),
      art: work.art && COVER_MAP[work.art] ? work.art : 'sunrise',
      colors: work.colors ?? { cover: '#241918', type: '#f5f1ea', spine: '#e84a2d' },
      title: field('title', work.title ?? ''),
      subtitle: field('subtitle', work.subtitle ?? ''),
      label: field('label', work.label ?? ''),
      coverLines: field('coverLines', work.coverLines ?? []),
      topics: field('topics', work.topics ?? []),
      publisher: field('publisher', work.publisher ?? ''),
      chapter: field('chapter', work.chapter ?? ''),
      chapterTitle: field('chapterTitle', work.chapterTitle ?? ''),
      excerpt: field('excerpt', work.excerpt ?? ''),
      extendedExcerpt: field('extendedExcerpt', work.extendedExcerpt ?? []),
      takeaways: field('takeaways', work.takeaways ?? []),
      year: field('year', work.year),
      externalUrl: isValidExternalUrl(work.externalUrl) ? work.externalUrl : undefined,
    };
  };
  const publicationWorks = management.entries(
    'publications',
    PORTFOLIO_WORKS.filter((w) => w.category === 'Publications').map(localizeWork),
    (work) => work.id,
  ).map((work) => applyWorkFields('publications', work));
  const defaultExperienceWorks = useMemo(
    () => PORTFOLIO_WORKS.filter((w) => w.category === 'Monographs' || w.category === 'Essays'),
    []
  );
  const experienceWorks = management.entries(
    'experience',
    (externalExperienceWorks ?? defaultExperienceWorks).map(localizeWork),
    (work) => work.id,
  ).map((work) => applyWorkFields('experience', work));
  const projects = management.entries(
    'projects',
    PROJECT_DEVELOPMENTS.map((project) => ({
      ...project,
      description: t.books.groups.projects[project.id]?.description ?? project.description,
    })),
    (project) => project.id,
  ).map((project) => ({
    ...project,
    title: management.field('projects', project.id, 'title', project.title),
    description: management.field('projects', project.id, 'description', project.description),
    year: management.field('projects', project.id, 'year', project.year),
    linkLabel: management.field('projects', project.id, 'linkLabel', project.linkLabel),
  }));

  const visibleFilters = FILTER_OPTIONS.filter((item) => item === 'All' || management.enabled(
    item === 'Publications' ? 'publications' : item === 'Experience' ? 'experience' : 'projects'
  ) || (item === 'Experience' && isAdminVerified));
  const activeCategory = visibleFilters.includes(category) ? category : 'All';
  const showPublications = management.enabled('publications') && (activeCategory === 'All' || activeCategory === 'Publications');
  const showExperience = (management.enabled('experience') || isAdminVerified) && (activeCategory === 'All' || activeCategory === 'Experience');
  const showProjects = management.enabled('projects') && (activeCategory === 'All' || activeCategory === 'Projects');
  const legacyExperienceIds = new Set((externalExperienceWorks ?? defaultExperienceWorks).map((work) => work.id));

  const handleOpenAdd = () => {
    setEditingWork(null);
    setEditorOpen(true);
  };

  const handleOpenEdit = (work: WorkItem) => {
    setEditingWork(work);
    setEditorOpen(true);
  };

  const handleSaveBook = async (work: WorkItem): Promise<'synced' | 'local-only'> => {
    if (!onSaveExperienceWork) return 'local-only';
    const outcome = await onSaveExperienceWork(work);
    setAdminToast(outcome === 'synced' ? adminLabels.savedSynced : adminLabels.savedLocal);
    window.setTimeout(() => setAdminToast(null), 3200);
    return outcome;
  };

  const handleDeleteBook = async (id: string) => {
    if (!onDeleteExperienceWork) return;
    await onDeleteExperienceWork(id);
    setAdminToast(adminLabels.deletedNotice);
    window.setTimeout(() => setAdminToast(null), 3200);
  };

  const renderWorkCard = (work: WorkItem) => {
    const isExperience = work.category !== 'Publications';
    const isOverridden = isExperience && Boolean(overriddenExperienceIds?.has(work.id));
    const CoverArt = COVER_MAP[work.art] ?? AuthorCoverSunrise;
    const catLabel =
      work.category === 'Publications'
        ? t.books.categories.Publications
        : t.books.categories.Experience;
    const { title, subtitle, coverLines, topics, publisher } = work;
    const authorMark =
      isOverridden && work.chapter && work.chapter.length <= 28 ? work.chapter : 'Daffa Zain';

    const effectiveWork = work;

    return (
      <article
        key={work.id}
        data-testid={`work-card-${work.id}`}
        className="liquid-glass-card group grid h-full grid-cols-1 overflow-hidden rounded-[24px] sm:grid-cols-[210px_1fr]"
      >
        {/* Left Hardcover Book Stage */}
        <button
          type="button"
          onClick={() => onSelectWork(effectiveWork)}
          className="relative flex flex-col items-center justify-center overflow-hidden border-b border-[var(--border-line)]/80 bg-[var(--bg-muted)]/45 px-5 py-8 text-left sm:border-r sm:border-b-0"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage: isExperience
                ? 'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.08), transparent 68%)'
                : 'radial-gradient(circle at 50% 42%, rgba(255, 92, 61, 0.11), transparent 68%), linear-gradient(to right, var(--border-line) 1px, transparent 1px), linear-gradient(to bottom, var(--border-line) 1px, transparent 1px)',
              backgroundSize: isExperience ? '100% 100%' : '100% 100%, 22px 22px, 22px 22px',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            {isExperience ? (
              /* Plain Luxury Matte Hardcover with smooth 3D "read book" cover opening animation */
              <div
                data-testid={`plain-book-cover-${work.id}`}
                style={{ perspective: '980px' }}
                className="relative aspect-[100/140] w-[142px] transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transform-none"
              >
                {/* Inner Cream Flyleaf & Stacked Pages (revealed as cover opens) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 overflow-hidden rounded-[2px_7px_7px_2px] border border-black/15"
                  style={{
                    backgroundColor: '#f6f1e6',
                    boxShadow:
                      '4px 0 0 var(--book-paper, #ebe5da), 6px 0 0 var(--book-paper-edge, #cfc6b5), 0 22px 34px -14px rgba(0,0,0,0.58)',
                  }}
                >
                  <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/20 via-black/6 to-transparent" />
                  <div className="flex h-full flex-col justify-between p-4 pl-5 text-[#2d2822]">
                    <div className="space-y-2 pt-2">
                      <span className="font-ea-mono block text-[5.5px] font-semibold tracking-[0.2em] uppercase opacity-55">
                        {work.year ?? work.label}
                      </span>
                      <div className="h-[1px] w-9 bg-[#2d2822]/25" />
                      <div className="space-y-1.5 pt-1 opacity-40">
                        <div className="h-[2px] w-full rounded-full bg-[#2d2822]/45" />
                        <div className="h-[2px] w-11/12 rounded-full bg-[#2d2822]/35" />
                        <div className="h-[2px] w-4/5 rounded-full bg-[#2d2822]/35" />
                        <div className="h-[2px] w-full rounded-full bg-[#2d2822]/25" />
                        <div className="h-[2px] w-3/4 rounded-full bg-[#2d2822]/25" />
                      </div>
                    </div>
                    <span className="font-ea-mono text-[5.5px] tracking-[0.18em] uppercase opacity-50">
                      {t.books.readExcerpt}
                    </span>
                  </div>
                </div>

                {/* Hinged Plain Hardcover Front Board */}
                <div
                  className="absolute inset-0 origin-left overflow-hidden rounded-[2px_7px_7px_2px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [backface-visibility:hidden] group-hover:[transform:rotateY(-26deg)] group-focus-visible:[transform:rotateY(-26deg)] motion-reduce:transform-none"
                  style={{
                    backgroundColor: work.colors.cover,
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(255,255,255,0.016) 0 1px, transparent 1px 3px), repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0 1px, transparent 1px 3px), linear-gradient(148deg, rgba(255,255,255,0.085) 0%, transparent 46%, rgba(0,0,0,0.32) 100%)',
                    borderLeft: `8px solid ${work.colors.spine}`,
                    boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.08), 2px 6px 14px -8px rgba(0,0,0,0.45)',
                  }}
                >
                  {/* Debossed cloth hinge groove */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[6px] bg-gradient-to-r from-black/52 via-white/16 to-transparent"
                  />

                  {/* Ultra-minimal embossed foil border */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[8px] left-[10px] rounded-[1px_3px_3px_1px] border border-[#f5f1ea]/24"
                  />

                  <div
                    className="relative z-10 flex h-full flex-col justify-between p-4 pl-[18px]"
                    style={{ color: work.colors.type }}
                  >
                    <div className="min-w-0 pt-0.5">
                      <span className="font-ea-mono block line-clamp-2 text-[5.5px] leading-[1.3] font-semibold tracking-[0.14em] uppercase opacity-72">
                        {work.year ?? work.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-2 block h-[1px] w-7 opacity-35"
                        style={{ backgroundColor: work.colors.type }}
                      />
                      <p className="font-ea-display mt-3 flex flex-col gap-[2.5px] text-[11px] leading-[1.08] font-black tracking-[-0.015em] uppercase">
                        {coverLines.slice(0, 4).map((line, i) => (
                          <span key={`${line}-${i}`} className="block truncate whitespace-nowrap">
                            {line}
                          </span>
                        ))}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#f5f1ea]/22 pt-2">
                      <span className="font-ea-mono truncate text-[6px] font-semibold tracking-[0.18em] uppercase opacity-80">
                        {authorMark}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="relative aspect-[100/140] w-[142px] overflow-hidden rounded-[2px_7px_7px_2px] transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[-1.6deg]"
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
                      {work.year ?? work.label}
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
            )}

            <span
              aria-hidden="true"
              className="mt-3 h-2.5 w-28 rounded-full bg-black/32 blur-[6px] transition-[width,opacity] duration-300 group-hover:w-24 group-hover:opacity-70"
            />
          </div>
        </button>

        {/* Right Editorial Details Column */}
        <div className="flex min-w-0 flex-col justify-between p-6 sm:p-7">
          <div className="min-w-0">
            <div className="font-ea-mono flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.12em] text-[var(--accent-text)] uppercase tabular-nums">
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

            {publisher && (
              <p className="mt-1.5 text-[12px] leading-snug font-medium text-[var(--text-muted)]">
                {publisher}
              </p>
            )}

            <h4 className="font-ea-display mt-3 text-lg leading-[1.18] font-black tracking-[-0.02em] text-balance text-[var(--text-ink)] uppercase sm:text-[19px]">
              {title}
            </h4>

            <p className="mt-2.5 text-[14px] leading-[1.64] text-[var(--text-ink)]/82">
              {subtitle}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3.5 border-t border-[var(--border-line)] pt-4">
            {topics.length > 0 && (
              <p className="font-ea-mono text-[11.5px] leading-[1.5] text-[var(--text-muted)]">
                {topics.map((topic, tIdx) => (
                  <span key={`${topic}-${tIdx}`}>
                    {tIdx > 0 && <span className="mx-1.5 text-[var(--accent)]">·</span>}
                    {topic}
                  </span>
                ))}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid={`work-detail-btn-${work.id}`}
                  onClick={() => onSelectWork(effectiveWork)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 py-2 text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent-btn)] hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.books.readExcerpt}</span>
                </button>

                {isExperience && legacyExperienceIds.has(work.id) && isAdminVerified && onSaveExperienceWork && (
                  <button
                    type="button"
                    data-testid={`work-edit-btn-${work.id}`}
                    onClick={() => handleOpenEdit((externalExperienceWorks ?? defaultExperienceWorks).find((item) => item.id === work.id) ?? effectiveWork)}
                    className="liquid-glass-pill-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{adminLabels.editBook}</span>
                  </button>
                )}
              </div>

              {work.externalUrl && (
                <a
                  href={work.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-ea-mono inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--accent-text)] uppercase underline underline-offset-4 transition-opacity hover:opacity-80"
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

  if(adminOnly){if(!isAdminVerified||!onSaveExperienceWork)return null;const records=(externalExperienceWorks??defaultExperienceWorks).filter(w=>w.category!=='Publications'&&(!recordQuery||[w.title,w.year,w.subtitle].join(' ').toLowerCase().includes(recordQuery.toLowerCase())));
    return <div className="pa-record-manager">{adminToast&&<p role="status" className="pa-record-toast">{adminToast}</p>}{editorOpen?<Suspense fallback={<p>Loading editor…</p>}><ExperienceRecordEditorModal embedded isOpen editingWork={editingWork} language={language} onClose={()=>setEditorOpen(false)} onSave={handleSaveBook} onDelete={onDeleteExperienceWork?handleDeleteBook:undefined}/></Suspense>:<><div className="pa-record-toolbar"><label className="pa-search"><Search size={16}/><input aria-label="Search experience records" placeholder="Search records…" value={recordQuery} onChange={e=>setRecordQuery(e.target.value)}/></label><button className="pa-button pa-primary" onClick={handleOpenAdd}><Plus size={16}/> {adminLabels.addBook}</button></div><div className="pa-record-list">{records.length?records.map(w=><article key={w.id} className="pa-record-row"><span className="pa-record-cover" style={{background:w.colors?.cover||'var(--accent-soft)',color:w.colors?.type||'var(--accent-text)',borderLeftColor:w.colors?.spine||'var(--accent)'}}><BookOpen size={17}/></span><div><strong>{localizeWork(w).title}</strong><small>{[w.year,w.label].filter(Boolean).join(' · ')}</small></div><button className="pa-button pa-icon-action" onClick={()=>handleOpenEdit(w)} aria-label={'Edit '+w.title} title={adminLabels.editBook}><Pencil size={16}/></button></article>):<p className="pa-record-empty">No records found.</p>}</div></>}</div>;
  }
  return (
    <section
      id="books"
      aria-labelledby="books-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-muted)]/45 py-20 text-[var(--text-ink)] lg:py-24"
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
            aria-label={adminLabels.filterAriaLabel}
            className="flex flex-wrap items-center gap-2"
          >
            {visibleFilters.map((item) => {
              const active = activeCategory === item;
              return (
                <button
                  key={item}
                  type="button"
                  data-testid={`works-filter-${item.toLowerCase()}`}
                  aria-pressed={active}
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold tracking-[0.1em] uppercase transition-colors duration-150 sm:px-4 sm:py-2 sm:text-[11.5px] sm:tracking-[0.11em] ${
                    active
                      ? 'bg-[var(--text-ink)] text-[var(--bg-page)] shadow-[0_10px_22px_-12px_rgba(20,18,16,0.45)]'
                      : 'liquid-glass-pill-btn text-[var(--text-muted)] hover:text-[var(--text-ink)]'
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
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-line)] pb-3.5">
                <h3 className="font-ea-display text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]">
                  {t.books.groups.experienceTitle}
                </h3>

                <div className="flex items-center gap-2.5">
                  {adminToast && (
                    <span
                      role="status"
                      data-testid="experience-admin-toast"
                      className="font-ea-mono text-[11px] font-semibold text-[var(--accent)]"
                    >
                      {adminToast}
                    </span>
                  )}

                  {isAdminVerified && onSaveExperienceWork && (
                    <button
                      type="button"
                      data-testid="experience-add-book-btn"
                      onClick={handleOpenAdd}
                      className="liquid-glass-pill-btn inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[11px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{adminLabels.addBook}</span>
                    </button>
                  )}
                </div>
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
                {projects.map((project) => {
                  const localizedDesc = project.description;
                  const hostLabel = getDisplayHost(project.url);

                  return (
                    <article
                      key={project.id}
                      data-testid={`project-card-${project.id}`}
                      className="liquid-glass-card group flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-5 sm:p-6"
                    >
                      <div>
                        {/* Interactive clickable live preview matching certificate preview polish */}
                        {isValidExternalUrl(project.url) && (
                          <button
                            type="button"
                            onClick={() => onSelectProject?.(project)}
                            aria-label={`${project.title} — ${archive.projectModal.inspectLive}`}
                            className="relative block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            <LiveProjectFrame
                              url={project.url}
                              title={project.title}
                              className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
                            />
                          </button>
                        )}

                        <div className="font-ea-mono mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] tracking-[0.12em] uppercase">
                          <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap text-[var(--accent-text)]">
                            {project.iconSrc?<img src={project.iconSrc} alt="" aria-hidden="true" loading="lazy" className="h-3.5 w-3.5 shrink-0 object-contain"/>:<FolderCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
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
                            className="liquid-glass-pill-btn inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.11em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)]"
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
                            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 py-2 text-[11px] font-semibold tracking-[0.11em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent-btn)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            <span>{project.linkLabel || t.books.groups.viewProjectLink}</span>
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

      {isAdminVerified && onSaveExperienceWork && editorOpen && (
        <Suspense fallback={null}><ExperienceRecordEditorModal
          isOpen={editorOpen}
          editingWork={editingWork}
          language={language}
          onClose={() => setEditorOpen(false)}
          onSave={handleSaveBook}
          onDelete={onDeleteExperienceWork ? handleDeleteBook : undefined}
        /></Suspense>
      )}
    </section>
  );
}

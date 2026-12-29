import {educationName} from '@/src/data/educationNames';
import {useAxonDetail} from '@/src/utils/axonEvents';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  FileDown,
  MapPin,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
  Tag,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useLocale, useThemeMode } from '@/src/context/PreferencesContext';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { BERKSHIRE_LETTERS } from '@/src/data/berkshireLetters';
import {
  AUTHOR_PROFILE,
  CERTIFICATES,
  PROJECT_DEVELOPMENTS,
  type GalleryPlateItem
} from '@/src/data/portfolioData';
import {
  BERKSHIRE_OFFICIAL_INDEX_URL,
  extractBerkshireFileName,
  formatBerkshireFormatLabel,
  formatBerkshireTitle,
  getArchiveStrings
} from '@/src/data/readingArchive';
import type { BerkshireLetterEntry } from '@/src/utils/berkshire';
import { getPortfolioLegal } from '@/src/data/portfolioLegal';
import { optimizeCloudinaryImage } from '@/src/utils/cloudinary';
import {
  formatCounter,
  isOpenableDocumentUrl,
  isValidExternalUrl,
  type CertificateItem,
  type EducationMilestone,
  type EssayItem,
  type ProjectDevelopmentItem,
  type WorkItem
} from '@/src/utils/portfolio';

export type ModalState =
  | { type: 'work'; work: WorkItem }
  | { type: 'essay'; essay: EssayItem }
  | { type: 'berkshire'; letter: BerkshireLetterEntry }
  | { type: 'project'; project: ProjectDevelopmentItem }
  | { type: 'credential'; certificate: CertificateItem }
  | { type: 'education'; milestone: EducationMilestone }
  | { type: 'gallery'; index: number; artworks: GalleryPlateItem[] }
  | { type: 'info'; kind: 'privacy' | 'terms'; contactEmail: string }
  | null;

type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface ReaderModalProps {
  modal: ModalState;
  onClose: () => void;
  overriddenExperienceIds?: Set<string>;
  onNavigateGallery?: (nextIndex: number) => void;
  onNavigateBerkshire?: (nextLetter: BerkshireLetterEntry) => void;
  onNavigateCertificate?: (nextCertificate: CertificateItem) => void;
  onNavigateProject?: (nextProject: ProjectDevelopmentItem) => void;
}

const CERT_ZOOM_LEVELS = [75, 100, 125, 150, 200] as const;

export default function ReaderModal({
  modal,
  onClose,
  onNavigateGallery,
  onNavigateBerkshire,
  onNavigateCertificate,
  onNavigateProject
}: ReaderModalProps) {
  const { language, t } = useLocale();
  const legalCopy = getPortfolioLegal(language);
  const management = usePortfolioManagement();
  // Resolve the same public catalog used by the cards so arrow navigation cannot reveal hidden items.
  const projects = management.entries('projects', PROJECT_DEVELOPMENTS.map((project) => ({
    ...project,
    description: t.books.groups.projects[project.id]?.description ?? project.description,
  })), (project) => project.id).map((project) => ({
    ...project,
    title: management.field('projects', project.id, 'title', project.title),
    description: management.field('projects', project.id, 'description', project.description),
    year: management.field('projects', project.id, 'year', project.year),
    linkLabel: management.field('projects', project.id, 'linkLabel', project.linkLabel),
  })).filter((project) => isValidExternalUrl(project.url));
  const certificates = management.entries('certificates', CERTIFICATES, (certificate) => certificate.id).map((certificate) => ({
    ...certificate,
    previewSrc: isOpenableDocumentUrl(certificate.previewSrc) ? certificate.previewSrc : '',
    url: isOpenableDocumentUrl(certificate.url) ? certificate.url : '',
  }));
  const { theme } = useThemeMode();
  const archive = getArchiveStrings(language);
  const [logoFailed, setLogoFailed] = useState(false);
  const [certZoom, setCertZoom] = useState<number>(100);
  const [projectViewport, setProjectViewport] = useState<PreviewViewport>('desktop');
  const [berkshireState, setBerkshireState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    setLogoFailed(false);
    setCertZoom(100);
    setProjectViewport('desktop');
    setBerkshireState('loading');
  }, [modal]);

  // Lock background page scroll while modal is open
  useEffect(() => {
    if (!modal || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [modal]);

  const axonDetail = (() => {
    if (!modal) return null;
    if (modal.type === 'berkshire') return {id:modal.letter.id}
    if (modal.type === 'work') return {id:modal.work.id,title:modal.work.title,text:modal.work.excerpt}
    if (modal.type === 'project') return {id:modal.project.id,title:modal.project.title,text:modal.project.description}
    if (modal.type === 'credential') return {id:modal.certificate.id}
    if (modal.type === 'education') return {id:modal.milestone.id}
    if (modal.type === 'essay') return {id:modal.essay.id}
    if (modal.type === 'gallery') { const g=modal.artworks[modal.index];return g?{id:g.id,title:g.title,text:g.description}:null }
    return null
  })();

  const currentBerkshireYear = modal?.type === 'berkshire' ? modal.letter.fiscalYear : null;
  const currentBerkshireIsPdf =
    modal?.type === 'berkshire' && modal.letter.documentFormat === 'pdf';
  const currentBerkshireIdx =
    currentBerkshireYear !== null
      ? BERKSHIRE_LETTERS.findIndex((item) => item.fiscalYear === currentBerkshireYear)
      : -1;
  // Sorted descending (2024 at idx 0 -> 1977 at idx 47)
  const newerLetter =
    currentBerkshireIdx > 0 ? BERKSHIRE_LETTERS[currentBerkshireIdx - 1] : null;
  const olderLetter =
    currentBerkshireIdx >= 0 && currentBerkshireIdx < BERKSHIRE_LETTERS.length - 1
      ? BERKSHIRE_LETTERS[currentBerkshireIdx + 1]
      : null;

  // Verify the same-origin Berkshire proxy responds cleanly (avoids broken browser error frames on offline/static hosts)
  useEffect(() => {
    if (currentBerkshireYear === null) return;
    let cancelled = false;
    setBerkshireState('loading');
    const proxyCheckUrl = `/api/berkshire-letter?year=${currentBerkshireYear}&theme=${theme}`;
    fetch(proxyCheckUrl, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        const valid = res.ok && (currentBerkshireIsPdf ? ct.includes('pdf') : ct.includes('html'));
        setBerkshireState(valid ? 'ready' : 'error');
      })
      .catch(() => {
        if (!cancelled) setBerkshireState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [currentBerkshireYear, currentBerkshireIsPdf, theme]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (modal.type === 'gallery' && onNavigateGallery) {
        const total = modal.artworks.length;
        if (!total) return;
        if (event.key === 'ArrowLeft') {
          onNavigateGallery((modal.index - 1 + total) % total);
        } else if (event.key === 'ArrowRight') {
          onNavigateGallery((modal.index + 1) % total);
        }
      }
      if (modal.type === 'berkshire' && onNavigateBerkshire) {
        if (event.key === 'ArrowLeft' && olderLetter) {
          onNavigateBerkshire(olderLetter);
        } else if (event.key === 'ArrowRight' && newerLetter) {
          onNavigateBerkshire(newerLetter);
        }
      }
      if (modal.type === 'credential' && onNavigateCertificate && certificates.length > 1) {
        const currentIdx = certificates.findIndex((c) => c.id === modal.certificate.id);
        if (currentIdx >= 0) {
          if (event.key === 'ArrowLeft') {
            onNavigateCertificate(certificates[(currentIdx - 1 + certificates.length) % certificates.length]);
          } else if (event.key === 'ArrowRight') {
            onNavigateCertificate(certificates[(currentIdx + 1) % certificates.length]);
          }
        }
      }
      if (modal.type === 'project' && onNavigateProject && projects.length > 1) {
        const currentIdx = projects.findIndex((p) => p.id === modal.project.id);
        if (currentIdx >= 0) {
          if (event.key === 'ArrowLeft') {
            onNavigateProject(
              projects[
                (currentIdx - 1 + projects.length) % projects.length
              ]
            );
          } else if (event.key === 'ArrowRight') {
            onNavigateProject(projects[(currentIdx + 1) % projects.length]);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    modal,
    onClose,
    onNavigateGallery,
    onNavigateBerkshire,
    onNavigateCertificate,
    onNavigateProject,
    olderLetter,
    newerLetter,
    projects,
    certificates,
  ]);

  const inaccessible =
    modal?.type === 'project' ? (!management.enabled('projects') || !projects.some((item) => item.id === modal.project.id)) :
    modal?.type === 'credential' ? (!management.enabled('certificates') || !certificates.some((item) => item.id === modal.certificate.id)) :
    modal?.type === 'work' ? (!management.visible(modal.work.category === 'Publications' ? 'publications' : 'experience', modal.work.id)) :
    modal?.type === 'education' ? !management.visible('education', modal.milestone.id) :
    modal?.type === 'gallery' ? !modal.artworks.length : false;
  useEffect(() => {
    if (modal && inaccessible) onClose();
  }, [modal, inaccessible, onClose]);

  useAxonDetail(inaccessible?null:axonDetail?.id??null,true,undefined,axonDetail?.title,axonDetail?.text);
  if (!modal || inaccessible) return null;

  const isGalleryModal = modal.type === 'gallery';
  const isBerkshireModal = modal.type === 'berkshire';
  const isCredentialModal = modal.type === 'credential';
  const isProjectModal = modal.type === 'project';
  const isLegalModal = modal.type === 'info';
  const hasCustomHeaderClose = isCredentialModal || isProjectModal || isLegalModal;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-modal-title"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/78 p-3.5 backdrop-blur-[4px] sm:p-6"
      onClick={onClose}
    >
      <div
        className={`liquid-glass-card relative w-full rounded-[24px] text-[var(--text-ink)] ${
          isGalleryModal
            ? 'max-h-[90svh] max-w-5xl overflow-y-auto p-0'
            : isCredentialModal || isProjectModal
              ? 'flex max-h-[92svh] max-w-6xl flex-col overflow-hidden p-0'
              : isBerkshireModal
                ? 'flex h-[90svh] max-h-[92svh] max-w-5xl flex-col overflow-hidden p-0'
                : isLegalModal
                  ? 'flex max-h-[90svh] max-w-3xl flex-col overflow-hidden p-0'
                  : 'max-h-[90svh] max-w-2xl overflow-y-auto p-6 sm:p-10'
        }`}
        style={isLegalModal ? { backdropFilter: 'blur(24px) saturate(150%)', WebkitBackdropFilter: 'blur(24px) saturate(150%)' } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        {!hasCustomHeaderClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.nav.close}
            className={`liquid-glass-pill-btn absolute top-4 right-4 z-20 grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white sm:top-5 sm:right-5 ${
              isGalleryModal ? 'shadow-md' : ''
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {modal.type === 'berkshire' && (() => {
          const letter = modal.letter;
          const displayTitle = formatBerkshireTitle(language, letter.fiscalYear);
          const formatLabel = formatBerkshireFormatLabel(letter.documentFormat);
          const fileName = extractBerkshireFileName(letter.sourceUrl);
          const hasSeparatePdf = Boolean(letter.pdfUrl && letter.pdfUrl !== letter.sourceUrl);
          const totalLetters = BERKSHIRE_LETTERS.length;

          return (
            <>
              {/* Official Berkshire Hathaway Letter Header */}
              <header className="liquid-glass-chrome shrink-0 px-5 pt-4 pb-4 sm:px-7 sm:pt-5">
                <p
                  data-testid="berkshire-modal-meta"
                  className="font-ea-mono pr-12 text-[11px] font-medium tracking-[0.18em] text-[var(--accent)] uppercase"
                >
                  {letter.entryNumber} · {archive.categories.berkshire} · {letter.fiscalYear}
                </p>

                <h2
                  id="reader-modal-title"
                  className="font-ea-display mt-1.5 pr-12 text-lg leading-[1.08] font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-2xl"
                >
                  {displayTitle}
                </h2>

                {/* Official Metadata Grid */}
                <dl className="liquid-glass-subcard mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 rounded-[14px] px-3.5 py-2.5 sm:grid-cols-5">
                  <div>
                    <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireFiscalYear}
                    </dt>
                    <dd className="font-ea-mono mt-0.5 text-[12px] font-semibold text-[var(--text-ink)] tabular-nums">
                      {letter.fiscalYear}
                    </dd>
                  </div>
                  <div className="col-span-1">
                    <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireAuthorLabel}
                    </dt>
                    <dd className="mt-0.5 truncate text-[12px] font-medium text-[var(--text-ink)]">
                      {letter.author}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireLetterDate}
                    </dt>
                    <dd className="font-ea-mono mt-0.5 text-[11.5px] text-[var(--text-ink)]">
                      {letter.verifiedPublicationDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireFormat}
                    </dt>
                    <dd className="font-ea-mono mt-0.5 text-[11.5px] font-semibold text-[var(--accent)] uppercase">
                      {formatLabel}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireSourceFile}
                    </dt>
                    <dd className="font-ea-mono mt-0.5 truncate text-[11.5px] text-[var(--text-ink)]" title={fileName}>
                      {fileName}
                    </dd>
                  </div>
                </dl>

                {/* Direct Official Links */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <a
                    href={letter.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="berkshire-official-source"
                    style={{ backgroundColor: '#ff4829', color: '#ffffff' }}
                    className="font-ea-mono inline-flex h-8.5 items-center gap-1.5 rounded-full px-4 text-[10.5px] font-semibold tracking-[0.1em] uppercase transition-opacity hover:opacity-90"
                  >
                    <span>{archive.berkshireReadOriginal}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </a>

                  {hasSeparatePdf && letter.pdfUrl && (
                    <a
                      href={letter.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="berkshire-official-pdf"
                      className="font-ea-mono inline-flex h-8.5 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 text-[10.5px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <FileDown className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>{archive.berkshireOfficialPdf}</span>
                    </a>
                  )}

                  <a
                    href={BERKSHIRE_OFFICIAL_INDEX_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="berkshire-official-index"
                    className="font-ea-mono inline-flex h-8.5 items-center gap-1.5 rounded-full border border-[var(--border-line)] px-3.5 text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-ink)]"
                  >
                    <span>{archive.berkshireOfficialIndex}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              </header>

              {/* Scrollable Same-Origin Berkshire Reader Frame (strict flex bounds — zero footer overlap) */}
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--bg-muted)]/55 px-3 pt-3 pb-2.5 sm:px-5 sm:pt-4 sm:pb-3">
                <div className="relative flex min-h-[260px] flex-1 overflow-hidden rounded-[14px] border border-[var(--border-line)] bg-[var(--bg-page)] shadow-inner">
                  {berkshireState === 'loading' && (
                    <div
                      data-testid="berkshire-loading-state"
                      className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
                    >
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent)]"
                      />
                      <p className="font-ea-mono text-[11.5px] text-[var(--text-muted)]">
                        {archive.berkshireLoading}
                      </p>
                    </div>
                  )}

                  {berkshireState === 'error' && (
                    <div
                      data-testid="berkshire-fallback-state"
                      className="flex h-full w-full flex-col items-center justify-center gap-3.5 p-6 text-center"
                    >
                      <p className="font-ea-display text-base font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-lg">
                        {archive.berkshireFallbackTitle}
                      </p>
                      <p className="max-w-md text-[13.5px] leading-[1.6] text-[var(--text-muted)]">
                        {archive.berkshireFallbackBody}
                      </p>
                      <a
                        href={letter.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ backgroundColor: '#ff4829', color: '#ffffff' }}
                        className="font-ea-mono mt-1 inline-flex h-9 items-center gap-1.5 rounded-full px-5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-opacity hover:opacity-90"
                      >
                        <span>{archive.berkshireReadOriginal}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </div>
                  )}

                  {berkshireState === 'ready' && (() => {
                    const proxySrc = `/api/berkshire-letter?year=${letter.fiscalYear}&theme=${theme}`;
                    const isPdf = letter.documentFormat === 'pdf';
                    if (isPdf) {
                      return (
                        <object
                          key={`${proxySrc}-pdf`}
                          data={proxySrc}
                          type="application/pdf"
                          aria-label={displayTitle}
                          data-testid="berkshire-official-iframe"
                          className="h-full w-full flex-1 bg-white"
                        >
                          <div className="flex h-full w-full flex-col items-center justify-center gap-3.5 bg-[var(--bg-page)] p-6 text-center">
                            <p className="font-ea-display text-base font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-lg">
                              {archive.berkshireFallbackTitle}
                            </p>
                            <p className="max-w-md text-[13.5px] leading-[1.6] text-[var(--text-muted)]">
                              {archive.berkshireFallbackBody}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                              <a
                                href={proxySrc}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ backgroundColor: '#ff4829', color: '#ffffff' }}
                                className="font-ea-mono inline-flex h-9 items-center gap-1.5 rounded-full px-5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-opacity hover:opacity-90"
                              >
                                <FileDown className="h-3.5 w-3.5 shrink-0" />
                                <span>{archive.berkshireOfficialPdf}</span>
                              </a>
                              <a
                                href={letter.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-ea-mono inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 text-[11px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                              >
                                <span>{archive.berkshireReadOriginal}</span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                              </a>
                            </div>
                          </div>
                        </object>
                      );
                    }
                    return (
                      <iframe
                        key={`${proxySrc}-html`}
                        src={proxySrc}
                        title={displayTitle}
                        referrerPolicy="no-referrer"
                        sandbox="allow-popups allow-popups-to-escape-sandbox"
                        data-testid="berkshire-official-iframe"
                        className={`h-full w-full flex-1 border-0 ${
                          theme === 'dark' ? 'bg-[#141519]' : 'bg-white'
                        }`}
                      />
                    );
                  })()}
                </div>

                <div className="mt-2 flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-1">
                  <p className="font-ea-mono text-center text-[10px] leading-[1.4] text-[var(--text-muted)] sm:text-[10.5px]">
                    {archive.berkshireEmbedNote}
                  </p>
                  {letter.documentFormat === 'pdf' && (
                    <a
                      href={letter.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-ea-mono inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.06em] text-[var(--accent)] uppercase underline underline-offset-2 sm:hidden"
                    >
                      <span>{archive.berkshireOpenPdfMobile}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
              </div>

              {/* Dynamic Previous / Next Year Navigation */}
              {onNavigateBerkshire && (
                <footer className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--border-line)] bg-[var(--bg-page)]/90 px-4 py-3 sm:gap-3 sm:px-7">
                  <button
                    type="button"
                    data-testid="berkshire-prev-letter"
                    disabled={!olderLetter}
                    onClick={() => olderLetter && onNavigateBerkshire(olderLetter)}
                    className="liquid-glass-pill-btn font-ea-mono inline-flex h-8.5 items-center gap-1.5 rounded-full px-3 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] disabled:pointer-events-none disabled:opacity-35 sm:gap-2 sm:px-3.5 sm:text-[10.5px] sm:tracking-[0.1em]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {archive.berkshirePrev}
                      {olderLetter ? ` (${olderLetter.fiscalYear})` : ''}
                    </span>
                  </button>

                  <span className="font-ea-mono hidden text-[11px] tracking-[0.14em] text-[var(--text-muted)] uppercase tabular-nums sm:inline">
                    {currentBerkshireIdx >= 0 ? totalLetters - currentBerkshireIdx : 1} / {totalLetters}
                  </span>

                  <button
                    type="button"
                    data-testid="berkshire-next-letter"
                    disabled={!newerLetter}
                    onClick={() => newerLetter && onNavigateBerkshire(newerLetter)}
                    className="liquid-glass-pill-btn font-ea-mono inline-flex h-8.5 items-center gap-1.5 rounded-full px-3 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] disabled:pointer-events-none disabled:opacity-35 sm:gap-2 sm:px-3.5 sm:text-[10.5px] sm:tracking-[0.1em]"
                  >
                    <span>
                      {archive.berkshireNext}
                      {newerLetter ? ` (${newerLetter.fiscalYear})` : ''}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                </footer>
              )}
            </>
          );
        })()}

        {modal.type === 'project' && (() => {
          const project = projects.find((item) => item.id === modal.project.id) ?? modal.project;
          if (!isValidExternalUrl(project.url)) return null;
          const totalProjects = projects.length;
          const projIdx = Math.max(
            0,
            projects.findIndex((item) => item.id === project.id)
          );
          const prevProject = projects[(projIdx - 1 + totalProjects) % totalProjects];
          const nextProject = projects[(projIdx + 1) % totalProjects];
          const { title, description } = project;
          const frameWidth =
            projectViewport === 'mobile'
              ? '390px'
              : projectViewport === 'tablet'
                ? '768px'
                : '100%';
          const viewportButtons: Array<{
            id: PreviewViewport;
            label: string;
            icon: typeof Monitor;
          }> = [
            { id: 'desktop', label: archive.projectModal.desktop, icon: Monitor },
            { id: 'tablet', label: archive.projectModal.tablet, icon: Tablet },
            { id: 'mobile', label: archive.projectModal.mobile, icon: Smartphone }
          ];

          return (
            <div
              data-testid={`project-modal-${project.id}`}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              {/* Live Project Inspector Toolbar */}
              <header className="liquid-glass-chrome grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2.5 px-4 py-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3.5">
                <div className="min-w-0 sm:order-1 sm:flex-1">
                  <p className="font-ea-mono truncate text-[10px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                    {archive.projectModal.modalKicker}
                    {project.year ? ` · ${project.year}` : ''}
                  </p>
                  <h2
                    id="reader-modal-title"
                    className="font-ea-display mt-0.5 truncate text-base leading-tight font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-xl"
                  >
                    {title}
                  </h2>
                </div>

                <button
                  type="button"
                  data-testid="project-modal-close"
                  onClick={onClose}
                  aria-label={t.nav.close}
                  className="liquid-glass-pill-btn grid h-9 w-9 shrink-0 place-items-center justify-self-end rounded-full text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white sm:order-3"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 sm:order-2 sm:col-span-1 sm:shrink-0 sm:justify-end">
                  {/* Responsive Viewport Switcher */}
                  <div
                    role="group"
                    aria-label="Preview viewport"
                    className="liquid-glass-well inline-flex h-9 items-center gap-0.5 rounded-full p-0.5"
                  >
                    {viewportButtons.map(({ id, label, icon: IconComp }) => {
                      const active = projectViewport === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          data-testid={`project-viewport-${id}`}
                          aria-pressed={active}
                          onClick={() => setProjectViewport(id)}
                          style={
                            active
                              ? { backgroundColor: '#ff4829', color: '#ffffff' }
                              : undefined
                          }
                          className={`font-ea-mono inline-flex h-full items-center gap-1.5 rounded-full px-2.5 text-[10px] font-semibold tracking-[0.08em] uppercase transition-colors ${
                            active
                              ? ''
                              : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                          }`}
                        >
                          <IconComp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="hidden sm:inline">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="project-modal-open-live"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--text-ink)] px-3 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white sm:px-3.5 sm:text-[10.5px] sm:tracking-[0.1em]"
                  >
                    <span>{archive.projectModal.openNewTab}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </header>

              {/* Browser Stage */}
              <div className="flex min-h-[380px] flex-1 flex-col items-center overflow-auto bg-[#0f1116] p-3 sm:p-5">
                <div
                  data-testid="project-modal-frame-shell"
                  style={{ width: frameWidth, maxWidth: '100%' }}
                  className="flex h-[64vh] min-h-[400px] flex-col overflow-hidden rounded-[10px] border border-white/15 bg-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)] transition-[width] duration-150 ease-out"
                >
                  <div className="flex h-8 shrink-0 items-center gap-2 border-b border-black/10 bg-[#f2f0ec] px-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" aria-hidden="true" />
                    <span className="font-ea-mono ml-2 truncate rounded bg-white/85 px-2.5 py-0.5 text-[10px] text-[#4b4640]">
                      {project.url.replace(/^https?:\/\//, '')}
                    </span>
                  </div>
                  <iframe
                    key={project.url}
                    src={project.url}
                    title={title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                    data-testid="project-modal-iframe"
                    className="h-full w-full flex-1 border-0 bg-white"
                  />
                </div>
                <p className="font-ea-mono mt-2.5 max-w-2xl text-center text-[10.5px] leading-[1.45] text-white/60">
                  {archive.projectModal.embedHint}
                </p>
              </div>

              {/* Project Footer Summary & Prev/Next Switcher */}
              <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] px-4 py-3 sm:px-6">
                <p className="min-w-0 flex-1 truncate text-[12.5px] text-[var(--text-muted)]">
                  <span className="font-ea-mono mr-2.5 text-[11px] font-semibold text-[var(--text-ink)] tabular-nums">
                    {formatCounter(projIdx, totalProjects)}
                  </span>
                  {description}
                </p>

                {onNavigateProject && totalProjects > 1 && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      data-testid="project-modal-prev"
                      onClick={() => onNavigateProject(prevProject)}
                      className="liquid-glass-pill-btn font-ea-mono inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{archive.projectModal.previous}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="project-modal-next"
                      onClick={() => onNavigateProject(nextProject)}
                      className="liquid-glass-pill-btn font-ea-mono inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)]"
                    >
                      <span>{archive.projectModal.next}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </footer>
            </div>
          );
        })()}

        {modal.type === 'work' && (() => {
          const work = modal.work;
          // BooksSection passes an already localized, managed record.
          const catLabel =
            work.category === 'Publications' ||
            work.category === 'Monographs' ||
            work.category === 'Essays'
              ? t.books.categories[work.category]
              : work.category;
          const { title, subtitle, publisher, excerpt, takeaways } = work;
          const sectionTitle = work.chapterTitle;
          const extendedParagraphs = work.extendedExcerpt;
          const metaLine = [work.year, catLabel, publisher]
            .filter((part): part is string => Boolean(part && part.trim().length > 0))
            .join(' · ');
          const showLeadParagraph = excerpt.trim() !== subtitle.trim();

          return (
            <div>
              <p
                data-testid="reader-modal-meta"
                className="font-ea-mono pr-12 text-[11px] font-medium tracking-[0.2em] text-[var(--accent)] uppercase"
              >
                {metaLine}
              </p>
              <h2
                id="reader-modal-title"
                className="font-ea-display mt-3 pr-10 text-2xl leading-[1.04] font-black tracking-[-0.03em] uppercase sm:text-3xl"
              >
                {title}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.6] font-light text-[var(--text-muted)]">
                {subtitle}
              </p>

              <div className="my-7 border-y border-[var(--border-line)] py-6">
                <p className="font-ea-mono text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase">
                  {sectionTitle}
                </p>
                <div className="mt-4 space-y-4 text-[15.5px] leading-[1.75] text-[var(--text-ink)]/90">
                  {showLeadParagraph && (
                    <p className="font-medium text-[var(--text-ink)]">{excerpt}</p>
                  )}
                  {extendedParagraphs.map((paragraph) => (
                    <p key={paragraph} className="font-light">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-ea-mono text-[11px] font-semibold tracking-[0.2em] text-[var(--text-muted)] uppercase">
                  {t.books.keyHighlightsLabel}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {takeaways.map((note, idx) => (
                    <li
                      key={note}
                      className="flex items-baseline gap-3 text-[14px] text-[var(--text-ink)]/85"
                    >
                      <span className="font-ea-mono text-[11px] text-[var(--accent)]">
                        0{idx + 1}
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isValidExternalUrl(work.externalUrl) && (
                <div className="mt-7 border-t border-[var(--border-line)] pt-5">
                  <a
                    href={work.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--text-ink)] px-4.5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white"
                  >
                    <span>{t.books.viewPublication}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          );
        })()}

        {modal.type === 'essay' && (() => {
          const localizedEssay = t.journal.essays[modal.essay.id];
          const title = localizedEssay?.title ?? modal.essay.title;
          const date = localizedEssay?.date ?? modal.essay.date;
          const readTime = localizedEssay?.readTime ?? modal.essay.readTime;
          const pullQuote = localizedEssay?.pullQuote ?? modal.essay.pullQuote;
          const body = localizedEssay?.body ?? modal.essay.body;
          const topicLabel = t.journal.topics[modal.essay.topic];

          return (
            <div>
              <p className="font-ea-mono pr-12 text-[11px] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
                {modal.essay.issue} · {date} · {topicLabel} · {readTime}
              </p>
              <h2
                id="reader-modal-title"
                className="font-ea-display mt-3 pr-10 text-3xl leading-[1.02] font-black tracking-[-0.03em] uppercase sm:text-4xl"
              >
                {title}
              </h2>

              <blockquote className="font-ea-mono my-6 border-y border-[var(--border-line)] py-4 text-[15px] leading-[1.6] text-[var(--text-ink)]">
                “{pullQuote}”
              </blockquote>

              <div className="space-y-4 text-[16px] leading-[1.75] font-light text-[var(--text-ink)]/90">
                {body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          );
        })()}

        {modal.type === 'credential' && (() => {
          const cert = certificates.find((item) => item.id === modal.certificate.id) ?? modal.certificate;
          const totalCerts = certificates.length;
          const certIdx = Math.max(
            0,
            certificates.findIndex((item) => item.id === cert.id)
          );
          const prevCert = certificates[(certIdx - 1 + totalCerts) % totalCerts];
          const nextCert = certificates[(certIdx + 1) % totalCerts];
          const localized = t.certificates.items[cert.id];
          const displayTitle = management.field('certificates', cert.id, 'displayTitle', localized?.displayTitle ?? cert.officialTitle);
          const categoryLabel = management.field('certificates', cert.id, 'categoryLabel',
            localized?.categoryLabel ??
            (cert.category === 'accreditation'
              ? t.certificates.accreditationBadge
              : t.certificates.credentialBadge));
          const showOfficialReference =
            language !== 'en' && displayTitle.trim() !== cert.officialTitle.trim();
          const canOpenOriginal = isOpenableDocumentUrl(cert.url);
          const zoomIdx = CERT_ZOOM_LEVELS.indexOf(certZoom as (typeof CERT_ZOOM_LEVELS)[number]);
          const metaSubline = [
            cert.issuer,
            cert.issuedDate ?? cert.year,
            cert.score ? `${t.certificates.scoreLabel}: ${cert.score}` : undefined,
            cert.certificateNo ? `${t.certificates.certNoLabel}: ${cert.certificateNo}` : undefined
          ]
            .filter(Boolean)
            .join(' · ');

          return (
            <div
              data-testid={`certificate-modal-${cert.id}`}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              {/* Top Document Viewer Toolbar */}
              <header className="liquid-glass-chrome grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2.5 px-4 py-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2.5 sm:order-1 sm:flex-1 sm:gap-3">
                  <div className="liquid-glass-well grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-[var(--accent)]">
                    {cert.category === 'accreditation' ? (
                      <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Award className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2
                      id="reader-modal-title"
                      className="font-ea-display truncate text-base leading-tight font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-lg"
                    >
                      {displayTitle}
                    </h2>
                    <p className="font-ea-mono mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                      {showOfficialReference ? `${cert.officialTitle} · ` : ''}
                      {metaSubline}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="certificate-modal-close"
                  onClick={onClose}
                  aria-label={t.nav.close}
                  className="liquid-glass-pill-btn grid h-9 w-9 shrink-0 place-items-center justify-self-end rounded-full text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white sm:order-3"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 sm:order-2 sm:col-span-1 sm:shrink-0 sm:justify-end">
                  {/* Zoom Toolbar */}
                  <div
                    role="group"
                    aria-label="Zoom controls"
                    className="liquid-glass-well inline-flex h-9 items-center rounded-full px-1"
                  >
                    <button
                      type="button"
                      data-testid="certificate-zoom-out"
                      onClick={() => {
                        const nextIdx = Math.max(0, (zoomIdx === -1 ? 1 : zoomIdx) - 1);
                        setCertZoom(CERT_ZOOM_LEVELS[nextIdx]);
                      }}
                      disabled={certZoom <= CERT_ZOOM_LEVELS[0]}
                      aria-label="Zoom out"
                      className="grid h-full w-8 place-items-center text-[var(--text-ink)] transition-colors hover:text-[var(--accent)] disabled:opacity-35"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-ea-mono min-w-[40px] text-center text-[11px] font-semibold text-[var(--text-ink)] tabular-nums sm:min-w-[46px]">
                      {certZoom}%
                    </span>
                    <button
                      type="button"
                      data-testid="certificate-zoom-in"
                      onClick={() => {
                        const nextIdx = Math.min(
                          CERT_ZOOM_LEVELS.length - 1,
                          (zoomIdx === -1 ? 1 : zoomIdx) + 1
                        );
                        setCertZoom(CERT_ZOOM_LEVELS[nextIdx]);
                      }}
                      disabled={certZoom >= CERT_ZOOM_LEVELS[CERT_ZOOM_LEVELS.length - 1]}
                      aria-label="Zoom in"
                      className="grid h-full w-8 place-items-center text-[var(--text-ink)] transition-colors hover:text-[var(--accent)] disabled:opacity-35"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      data-testid="certificate-zoom-reset"
                      onClick={() => setCertZoom(100)}
                      aria-label={t.certificates.zoomResetLabel}
                      title={t.certificates.zoomResetLabel}
                      className="grid h-full w-8 place-items-center border-l border-[var(--border-line)] text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>

                  {canOpenOriginal && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="certificate-modal-open-original"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--text-ink)] px-3 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white sm:px-3.5 sm:text-[11px] sm:tracking-[0.1em]"
                    >
                      <span>{t.certificates.openOriginalBtn}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </header>

              {/* Center Dark Exhibition Stage */}
              <div className="relative flex min-h-[280px] flex-1 overflow-hidden bg-[#0f1116] sm:min-h-[420px]">
                {onNavigateCertificate && totalCerts > 1 && (
                  <>
                    <button
                      type="button"
                      data-testid="certificate-modal-prev"
                      onClick={() => onNavigateCertificate(prevCert)}
                      aria-label={t.gallery.previousButton}
                      className="absolute top-1/2 left-4 z-20 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] md:grid"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      data-testid="certificate-modal-next"
                      onClick={() => onNavigateCertificate(nextCert)}
                      aria-label={t.gallery.nextButton}
                      className="absolute top-1/2 right-4 z-20 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] md:grid"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                <div className="flex min-h-full w-full flex-1 overflow-auto p-5 sm:p-8 md:px-16">
                  <img
                    src={cert.previewSrc || undefined}
                    alt={displayTitle}
                    referrerPolicy="no-referrer"
                    style={
                      certZoom === 100
                        ? undefined
                        : { width: `${certZoom}%`, maxWidth: 'none' }
                    }
                    className={`m-auto rounded-[4px] border border-white/10 bg-white shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] select-none ${
                      certZoom === 100 ? 'h-auto max-h-[62svh] w-auto max-w-full object-contain' : 'h-auto'
                    }`}
                  />
                </div>
              </div>

              {/* Bottom Exhibition Status & Navigation Bar */}
              <footer className="font-ea-mono flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] px-4 py-2.5 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase sm:px-6">
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-semibold text-[var(--text-ink)]">
                    {formatCounter(certIdx, totalCerts)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryLabel}</span>
                </div>

                <div className="flex items-center gap-3">
                  {cert.category === 'accreditation' && (
                    <a
                      href={AUTHOR_PROFILE.jrmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--accent)] underline underline-offset-4 hover:opacity-80"
                    >
                      <span>{t.certificates.modalPublicationLinkLabel}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  )}

                  {onNavigateCertificate && (
                    <div className="flex items-center gap-1.5 md:hidden">
                      <button
                        type="button"
                        onClick={() => onNavigateCertificate(prevCert)}
                        aria-label={t.gallery.previousButton}
                        className="grid h-7 w-7 place-items-center rounded-full border border-[var(--border-strong)] text-[var(--text-ink)]"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateCertificate(nextCert)}
                        aria-label={t.gallery.nextButton}
                        className="grid h-7 w-7 place-items-center rounded-full border border-[var(--border-strong)] text-[var(--text-ink)]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <span className="hidden sm:inline">{t.certificates.keyboardHint}</span>
                </div>
              </footer>
            </div>
          );
        })()}

        {modal.type === 'education' && (() => {
          const milestone = modal.milestone;
          const localized = t.education.timelineOverrides[milestone.id];
          const primaryEntry = t.education.primaryEntries.find((e) => e.id === milestone.id);
          const earlierEntry = t.education.earlierEntries.find((e) => e.id === milestone.id);
          const stage = management.field('education', milestone.id, 'stage', localized?.stage ?? milestone.stage);
          const degreeOrLevel = management.field('education', milestone.id, 'title',
            primaryEntry?.degree ?? earlierEntry?.level ?? localized?.title ?? milestone.title);
          const period = management.field('education', milestone.id, 'period',
            primaryEntry?.period ?? earlierEntry?.period ?? localized?.period ?? milestone.period);
          const summary = management.field('education', milestone.id, 'summary',
            primaryEntry?.description ?? localized?.summary ?? milestone.summary);
          const focus = management.field('education', milestone.id, 'focus',
            localized?.focus ?? earlierEntry?.track ?? milestone.focus);
          const locationLabel = management.field('education', milestone.id, 'location',
            localized?.locationLabel ??
            primaryEntry?.locationLabel ??
            earlierEntry?.locationLabel ??
            milestone.location);

          return (
            <div data-testid={`education-modal-${milestone.id}`}>
              <div className="flex flex-col gap-5 pr-10 sm:flex-row sm:items-center">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-black/[0.09] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.28)] sm:h-32 sm:w-32 sm:p-4">
                  {!logoFailed && isOpenableDocumentUrl(milestone.logoUrl) ? (
                    <img
                      src={optimizeCloudinaryImage(milestone.logoUrl, 320)}
                      alt={`${management.field('education', milestone.id, 'institution', milestone.institution)} crest`}
                      referrerPolicy="no-referrer"
                      onError={() => setLogoFailed(true)}
                      className="h-auto max-h-full w-auto max-w-full object-contain select-none"
                    />
                  ) : (
                    <span className="font-ea-display text-lg font-black text-[#171412]">
                      {milestone.badgeCode}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-ea-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                    {stage} · {period}
                  </p>
                  <h2
                    id="reader-modal-title"
                    className="font-ea-display mt-2 text-2xl leading-[1.06] font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]"
                  >
                    {educationName(milestone.id,language,management.field('education', milestone.id, 'institution', milestone.institution))}
                  </h2>

                  <p className="mt-1 text-[14.5px] font-semibold text-[var(--text-ink)]/82">
                    {degreeOrLevel}
                  </p>
                </div>
              </div>

              <div className="my-6 space-y-4 border-y border-[var(--border-line)] py-6">
                <p className="text-[15.5px] leading-[1.72] font-light text-[var(--text-ink)]/90">
                  {summary}
                </p>

                <div className="liquid-glass-subcard grid grid-cols-1 gap-4 rounded-[14px] p-4 sm:grid-cols-2">
                  <div>
                    <p className="font-ea-mono text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
                      {t.education.focusLabel}
                    </p>
                    <p className="mt-1 text-[13.5px] font-medium text-[var(--text-ink)]">
                      {focus}
                    </p>
                  </div>
                  <div>
                    <p className="font-ea-mono text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
                      {t.education.distinctionLabel}
                    </p>
                    <p className="mt-1 text-[13.5px] font-semibold text-[var(--accent)] tabular-nums">
                      {period}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="font-ea-mono text-[11.5px] text-[var(--text-muted)]">
                  {locationLabel}
                </span>
                <a
                  href={isValidExternalUrl(milestone.locationUrl) ? milestone.locationUrl : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--text-ink)] px-4.5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{locationLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })()}

        {modal.type === 'gallery' && (() => {
          const total = modal.artworks.length;
          if (!total) return null;
          const idx = ((modal.index % total) + total) % total;
          const basePlate = modal.artworks[idx];
          const { title, metaType, meta, description } = basePlate;
          const metaLabel =
            metaType === 'location' ? t.gallery.locationLabel : t.gallery.categoryLabel;

          return (
            <div
              data-testid={`gallery-modal-${basePlate.id}`}
              className="grid grid-cols-1 md:grid-cols-12"
            >
              <div className="flex min-h-[260px] items-center justify-center bg-[#0f1116] p-4 sm:min-h-[360px] sm:p-6 md:col-span-7 md:min-h-[460px]">
                <img
                  src={optimizeCloudinaryImage(basePlate.src, 1400)}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="h-auto max-h-[54svh] w-auto max-w-full rounded-[6px] object-contain shadow-[0_22px_54px_-16px_rgba(0,0,0,0.75)] select-none md:max-h-[72svh]"
                />
              </div>

              <div className="flex flex-col justify-between gap-6 border-t border-[var(--border-line)] p-5 sm:p-8 md:col-span-5 md:border-t-0 md:border-l">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 pr-14">
                    <span className="font-ea-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--accent)] tabular-nums">
                      {formatCounter(idx, total)}
                    </span>
                    <span className="font-ea-mono text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
                      {metaLabel}
                    </span>
                  </div>

                  <h2
                    id="reader-modal-title"
                    className="font-ea-display text-2xl leading-[1.06] font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]"
                  >
                    {title}
                  </h2>

                  <div className="liquid-glass-subcard inline-flex items-start gap-2 rounded-[12px] px-3 py-2 text-[12.5px] font-medium text-[var(--text-ink)]/90">
                    {metaType === 'location' ? (
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    ) : (
                      <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    )}
                    <span>{meta}</span>
                  </div>

                  <p className="border-t border-[var(--border-line)] pt-4 text-[15px] leading-[1.72] font-light text-[var(--text-ink)]/90">
                    {description}
                  </p>
                </div>

                {onNavigateGallery && total > 1 && (
                  <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--border-line)] pt-5 sm:gap-3">
                    <button
                      type="button"
                      data-testid="gallery-modal-prev"
                      onClick={() => onNavigateGallery((idx - 1 + total) % total)}
                      className="liquid-glass-pill-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2 text-[10px] font-semibold tracking-[0.06em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] sm:gap-2 sm:px-3 sm:text-[11px] sm:tracking-[0.1em]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.gallery.previousButton}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="gallery-modal-next"
                      onClick={() => onNavigateGallery((idx + 1) % total)}
                      className="liquid-glass-pill-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2 text-[10px] font-semibold tracking-[0.06em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] sm:gap-2 sm:px-3 sm:text-[11px] sm:tracking-[0.1em]"
                    >
                      <span>{t.gallery.nextButton}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {modal.type === 'info' && (
          <>
            <header className="relative shrink-0 border-b border-[var(--border-line)] px-5 py-5 sm:px-8 sm:py-6">
              <button type="button" onClick={onClose} aria-label={t.nav.close} className="liquid-glass-pill-btn absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:text-[var(--accent)] sm:top-5 sm:right-6">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="flex min-w-0 items-center gap-3 pr-12 sm:gap-4">
                <div className="liquid-glass-well grid h-12 w-12 shrink-0 place-items-center rounded-[16px] sm:h-14 sm:w-14">
                  <img src={modal.kind === 'privacy' ? '/icons/studio/privacy-shield.svg' : '/icons/studio/legacy-contract.svg'} alt="" aria-hidden="true" className="h-8 w-8 object-contain sm:h-9 sm:w-9" />
                </div>
                <div className="min-w-0">
                  <h2 id="reader-modal-title" className="font-ea-display text-[24px] leading-[1.1] font-black tracking-[-.035em] text-[var(--text-ink)] break-words sm:text-[30px]">{modal.kind === 'privacy' ? legalCopy.privacyTitle : legalCopy.termsTitle}</h2>
                  <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12px] leading-normal font-medium text-[var(--text-muted)] sm:text-[13px]">
                    <span>{legalCopy.legalUpdated}</span><time dateTime="2026-12-23" className="font-semibold tabular-nums text-[var(--text-ink)]">23/12/2026</time>
                  </p>
                </div>
              </div>
            </header>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-2 sm:px-8 sm:py-3" data-testid="portfolio-legal-scroll" tabIndex={0} role="region" aria-label={modal.kind === 'privacy' ? legalCopy.privacyTitle : legalCopy.termsTitle}>
              {(modal.kind === 'privacy' ? legalCopy.privacySections : legalCopy.termsSections).map((section, index) => (
                <section key={section.heading} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-b border-[var(--border-line)] py-4 last:border-b-0 sm:gap-4 sm:py-5">
                  <span className="font-ea-mono mt-0.5 text-[11px] font-semibold tracking-[.06em] text-[var(--accent-text)]" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold leading-snug text-[var(--text-ink)] sm:text-[16px]">{section.heading}</h3>
                    <p className="mt-2 text-[13.5px] leading-[1.65] text-[var(--text-muted)] break-words sm:text-[15px]">{section.body}</p>
                  </div>
                </section>
              ))}
            </div>
            <footer className="shrink-0 border-t border-[var(--border-line)] bg-[var(--bg-surface)]/35 px-5 py-3 sm:px-8 sm:py-4">
              <a href={`mailto:${modal.contactEmail}`} className="group flex min-w-0 items-center gap-3 rounded-[12px] text-[var(--text-ink)] focus-visible:outline-[var(--accent)]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-[var(--border-line)] bg-[var(--bg-page)] text-[var(--accent-text)]"><img src="/icons/studio/legal-mail.svg" alt="" aria-hidden="true" className="h-6 w-6 object-contain" /></span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium text-[var(--text-muted)]">{legalCopy.legalContact}</span>
                  <span className="block text-[13px] font-semibold break-all group-hover:text-[var(--accent-text)]">{modal.contactEmail}</span>
                </span>
                <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              </a>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

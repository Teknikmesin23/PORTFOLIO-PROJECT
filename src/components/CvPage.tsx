import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  FileText,
  FilePlus2,
  Globe
} from 'lucide-react';
import CustomCvBuilder from '@/src/components/cv/CustomCvBuilder';
import FlagIcon, { LANGUAGE_SHORT_CODE } from '@/src/components/ui/FlagIcon';
import { ThemeToggle } from '@/src/components/ui/theme-toggle';
import { usePreferences } from '@/src/context/PreferencesContext';
import { CUSTOM_CV_TRANSLATIONS } from '@/src/data/customCvTranslations';
import {
  CV_TEMPLATE_IDS,
  buildCvDocument,
  getPublicPortfolioOrigin,
  type CvSectionKey
} from '@/src/data/cvBuilder';
import { LANGUAGE_OPTIONS } from '@/src/data/translations';
import { downloadCvPdf } from '@/src/utils/cvPdf';
import type { CvTemplateId } from '@/src/utils/portfolio';

interface CvPageProps {
  onBackToPortfolio: () => void;
}

export default function CvPage({ onBackToPortfolio }: CvPageProps) {
  const { theme, toggleTheme, language, setLanguage, t } = usePreferences();
  const customCvCopy = CUSTOM_CV_TRANSLATIONS[language];
  const [builderMode, setBuilderMode] = useState<'owner' | 'custom'>('owner');
  const [template, setTemplate] = useState<CvTemplateId>('editorial');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (langPopoverRef.current && !langPopoverRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const cvDoc = useMemo(
    () => buildCvDocument(language, template, getPublicPortfolioOrigin()),
    [language, template]
  );

  const activeLanguageOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      await downloadCvPdf(cvDoc);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : 'Could not generate PDF. Please try again.'
      );
    } finally {
      setDownloading(false);
    }
  };

  const isHarvard = cvDoc.template === 'harvard';
  const isColumbia = cvDoc.template === 'columbia';
  const isCalPoly = cvDoc.template === 'calpoly';
  const isEditorial = cvDoc.template === 'editorial';

  const contactItems = [
    { text: cvDoc.email, href: `mailto:${cvDoc.email}` },
    { text: cvDoc.phone, href: `tel:${cvDoc.phone.replace(/\s+/g, '')}` }
  ];

  const renderSectionHeading = (title: string) => {
    if (isHarvard) {
      return (
        <h2 className="border-b border-[#1c1c1c] pb-1 text-[10.8pt] font-bold tracking-[0.07em] text-[#111111] uppercase">
          {title}
        </h2>
      );
    }
    if (isColumbia) {
      return (
        <h2 className="border-b border-[#c8c5bf] pb-1 text-[10.6pt] font-bold tracking-[0.09em] text-[#141414] uppercase">
          {title}
        </h2>
      );
    }
    if (isEditorial) {
      return (
        <div className="relative border-b border-[#ddd6cb] pb-1.5">
          <h2 className="flex items-center gap-2 text-[10.2pt] font-bold tracking-[0.12em] text-[#171412] uppercase">
            <span className="inline-block h-[6px] w-[6px] shrink-0 bg-[#e23d20]" aria-hidden="true" />
            <span>{title}</span>
          </h2>
          <span
            className="absolute bottom-[-1px] left-0 h-[2px] w-11 bg-[#e23d20]"
            aria-hidden="true"
          />
        </div>
      );
    }
    return (
      <h2 className="flex items-center gap-2 border-b-[1.5px] border-[#141414] pb-1 text-[10.6pt] font-bold tracking-[0.08em] text-[#111111] uppercase">
        <span className="inline-block h-[6px] w-[6px] shrink-0 bg-[#141414]" aria-hidden="true" />
        <span>{title}</span>
      </h2>
    );
  };

  const renderSection = (sectionKey: CvSectionKey) => {
    switch (sectionKey) {
      case 'summary':
        return (
          <section key={sectionKey} data-cv-section="summary" className="mt-[18px]">
            {renderSectionHeading(cvDoc.labels.summary)}
            {isEditorial ? (
              <p className="mt-2.5 border-l-[3px] border-[#e23d20] bg-[#faf8f4] px-4 py-2.5 text-[10.1pt] leading-[1.56] text-[#1f1b18]">
                {cvDoc.summaryText}
              </p>
            ) : (
              <p className="mt-2.5 text-[10.2pt] leading-[1.52] text-[#242424]">
                {cvDoc.summaryText}
              </p>
            )}
          </section>
        );

      case 'education':
        return (
          <section key={sectionKey} data-cv-section="education" className="mt-[18px]">
            {renderSectionHeading(cvDoc.labels.education)}
            <div className="mt-2.5 divide-y divide-[#ece7de]">
              {cvDoc.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className={idx === 0 ? 'pb-3 last:pb-0' : 'py-3 last:pb-0'}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                    <h3 className="text-[10.5pt] font-bold tracking-[-0.01em] text-[#141414]">
                      {edu.institution}
                    </h3>
                    <span
                      className={`text-[9.4pt] tabular-nums text-[#524c45] ${
                        isHarvard ? 'font-normal' : 'font-semibold'
                      }`}
                    >
                      {edu.period}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 text-[10.1pt] ${
                      isEditorial
                        ? 'font-semibold text-[#c9351b]'
                        : isHarvard
                          ? 'italic text-[#444444]'
                          : 'font-semibold text-[#3f3f3f]'
                    }`}
                  >
                    {edu.degree}
                  </p>
                  <p className="mt-1 text-[10pt] leading-[1.5] text-[#2b2724]">
                    {edu.details}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'experience':
      case 'engineeringExperience': {
        const heading =
          sectionKey === 'engineeringExperience'
            ? cvDoc.labels.engineeringExperience
            : cvDoc.labels.experience;

        return (
          <section key={sectionKey} data-cv-section={sectionKey} className="mt-[18px]">
            {renderSectionHeading(heading)}
            <div className={`mt-2.5 ${isEditorial ? 'divide-y divide-[#ece7de]' : isColumbia ? 'space-y-4' : 'space-y-3.5'}`}>
              {cvDoc.experience.map((exp, idx) => (
                <div
                  key={`${exp.role}-${exp.organization}`}
                  className={isEditorial ? (idx === 0 ? 'pb-3.5 last:pb-0' : 'py-3.5 last:pb-0') : ''}
                >
                  {isColumbia ? (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                        <h3 className="text-[10.5pt] font-bold text-[#141414]">
                          {exp.role} · {exp.organization}
                        </h3>
                        <span className="text-[9.4pt] font-semibold tabular-nums text-[#4a4a4a]">
                          {exp.period}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[9.7pt] text-[#5c5c5c]">{exp.location}</p>
                      <p className="mt-1 text-[10.1pt] leading-[1.5] text-[#262626]">
                        {exp.details}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                        <h3 className="text-[10.5pt] font-bold tracking-[-0.01em] text-[#141414]">
                          {exp.role}
                        </h3>
                        <span
                          className={`text-[9.4pt] tabular-nums text-[#524c45] ${
                            isHarvard ? 'font-normal' : 'font-semibold'
                          }`}
                        >
                          {exp.period}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 text-[10pt] ${
                          isEditorial
                            ? 'font-semibold text-[#c9351b]'
                            : isHarvard
                              ? 'italic text-[#444444]'
                              : 'font-semibold text-[#3f3f3f]'
                        }`}
                      >
                        {exp.organization} · {exp.location}
                      </p>
                      <ul className="mt-1.5 space-y-1 pl-4 text-[10pt] leading-[1.5] text-[#262320]">
                        {exp.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className={`list-disc pl-0.5 ${
                              isEditorial ? 'marker:text-[#e23d20]' : 'marker:text-[#141414]'
                            }`}
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'technicalSkills':
        return (
          <section key={sectionKey} data-cv-section="technicalSkills" className="mt-[18px]">
            {renderSectionHeading(cvDoc.labels.technicalSkills)}
            <ul className="mt-2.5 space-y-1.5 pl-4 text-[10pt] leading-[1.48] text-[#262320]">
              {cvDoc.skillCategories.map((cat) => (
                <li
                  key={cat.title}
                  className={`list-disc pl-0.5 ${
                    isEditorial ? 'marker:text-[#e23d20]' : 'marker:text-[#141414]'
                  }`}
                >
                  <span className="font-bold text-[#141414]">{cat.title}: </span>
                  <span>{cat.items.join(', ')}</span>
                </li>
              ))}
            </ul>
          </section>
        );

      case 'publications':
        return (
          <section key={sectionKey} data-cv-section="publications" className="mt-[18px]">
            {renderSectionHeading(cvDoc.labels.publications)}
            <div className={`mt-2.5 ${isEditorial ? 'divide-y divide-[#ece7de]' : isCalPoly ? 'space-y-3.5' : 'space-y-3'}`}>
              {cvDoc.publications.map((pub, idx) => (
                <div
                  key={pub.id}
                  className={isEditorial ? (idx === 0 ? 'pb-3 last:pb-0' : 'py-3 last:pb-0') : ''}
                >
                  <h3 className="text-[10.2pt] leading-[1.44] font-bold text-[#141414]">
                    {pub.title}
                  </h3>
                  <p
                    className={`mt-0.5 text-[9.8pt] text-[#4e4842] ${
                      isHarvard ? 'italic' : 'font-normal'
                    }`}
                  >
                    {pub.journal} ({pub.year})
                    {pub.accreditationNote ? ` · ${pub.accreditationNote}` : ''}
                  </p>
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[9.1pt] break-all text-[#1c3d6e] underline decoration-[#1c3d6e]/40 underline-offset-3 transition-colors hover:text-[#e23d20] hover:decoration-[#e23d20]"
                  >
                    <span>{pub.url}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        );

      case 'certsAndLanguages':
        return (
          <section key={sectionKey} data-cv-section="certsAndLanguages" className="mt-[18px]">
            {renderSectionHeading(cvDoc.labels.certsAndLanguages)}
            <ul className="mt-2.5 space-y-1.5 pl-4 text-[10pt] leading-[1.48] text-[#262320]">
              {cvDoc.certifications.map((cert) => {
                const suffix = [cert.issuer, cert.year, cert.meta].filter(Boolean).join(' · ');
                return (
                  <li
                    key={cert.id}
                    className={`list-disc pl-0.5 ${
                      isEditorial ? 'marker:text-[#e23d20]' : 'marker:text-[#141414]'
                    }`}
                  >
                    <span className="font-bold text-[#141414]">{cert.title}</span>
                    <span className="text-[#4e4842]"> · {suffix}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2.5 border-t border-[#ece7de] pt-2 text-[10pt] leading-[1.48] text-[#262320]">
              <span className="font-bold text-[#141414]">{cvDoc.labels.languages}: </span>
              <span>{cvDoc.languagesValue}</span>
            </p>
          </section>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-ink)] transition-colors duration-150">
      {/* Top Action Bar */}
      <header
        data-testid="cv-topbar"
        className={`cv-print-hide sticky top-0 z-40 border-b border-[var(--border-line)] backdrop-blur-xl transition-colors duration-150 ${
          builderMode === 'custom'
            ? 'bg-[var(--bg-page)]/76'
            : 'bg-[var(--bg-page)]/92'
        }`}
      >
        <div
          className={`mx-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-2.5 sm:px-6 sm:py-3 ${
            builderMode === 'custom' ? 'max-w-[1460px]' : 'max-w-[1040px]'
          }`}
        >
          <button
            type="button"
            data-testid="cv-back-button"
            onClick={onBackToPortfolio}
            className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:gap-2 sm:px-4 sm:text-[11px] sm:tracking-[0.12em]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent)]" />
            {t.cv.backToPortfolio}
          </button>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            {/* Compact 2x3 frosted language popover */}
            <div ref={langPopoverRef} className="relative">
              <button
                type="button"
                data-testid="cv-language-select"
                aria-label={t.controls.languageLabel}
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                title={activeLanguageOption.nativeName}
                onClick={() => setLangMenuOpen((prev) => !prev)}
                className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] sm:px-3"
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <FlagIcon code={language} />
                <span className="font-ea-mono text-[11px] font-semibold">
                  {LANGUAGE_SHORT_CODE[language]}
                </span>
                <ChevronDown
                  className={`h-3 w-3 text-[var(--text-muted)] transition-transform duration-200 ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t.controls.languageLabel}
                  className={`absolute right-0 z-50 mt-2 grid w-[224px] grid-cols-2 gap-1.5 rounded-2xl border p-2 shadow-[0_24px_54px_-12px_rgba(0,0,0,0.45)] ${
                    theme === 'dark'
                      ? 'border-white/18 bg-[#1b1e26]'
                      : 'border-black/14 bg-[#fdfcfa]'
                  }`}
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-testid={`cv-lang-option-${opt.code}`}
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangMenuOpen(false);
                        }}
                        title={opt.nativeName}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'bg-[var(--accent)] text-white shadow-sm'
                            : 'text-[var(--text-ink)] hover:bg-[var(--bg-muted)]'
                        }`}
                      >
                        <FlagIcon
                          code={opt.code}
                          ringClassName={active ? 'ring-white/40' : undefined}
                        />
                        <span className="font-ea-mono text-[11px] font-bold tracking-[0.08em]">
                          {LANGUAGE_SHORT_CODE[opt.code]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <ThemeToggle
              isDark={theme === 'dark'}
              onToggle={toggleTheme}
              ariaLabel={theme === 'light' ? t.controls.darkMode : t.controls.lightMode}
              testId="cv-theme-toggle"
              size="sm"
            />

            {builderMode === 'owner' ? (
              <button
                type="button"
                data-testid="cv-open-custom-builder"
                onClick={() => setBuilderMode('custom')}
                className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--accent)]/60 bg-[var(--accent)]/10 px-3 text-[10px] font-semibold tracking-[0.06em] whitespace-nowrap text-[var(--accent)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white sm:gap-2 sm:px-3.5 sm:text-[11px]"
              >
                <FilePlus2 className="h-3.5 w-3.5 shrink-0" />
                <span>{customCvCopy.entryButton}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="cv-back-to-owner-cv"
                onClick={() => setBuilderMode('owner')}
                className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[10px] font-semibold tracking-[0.06em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:gap-2 sm:px-3.5 sm:text-[11px]"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>{customCvCopy.ownerCvButton}</span>
              </button>
            )}

            {builderMode === 'owner' && (
              <button
                type="button"
                data-testid="cv-download-pdf-button"
                disabled={downloading}
                onClick={handleDownload}
                className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--text-ink)] px-3 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors hover:bg-[var(--accent)] hover:text-white disabled:cursor-wait disabled:opacity-60 sm:gap-2 sm:px-4.5 sm:text-[11px] sm:tracking-[0.12em]"
              >
                <Download className="h-3.5 w-3.5" />
                {downloading ? t.cv.generatingPdf : t.cv.downloadPdf}
              </button>
            )}
          </div>
        </div>
      </header>

      {builderMode === 'custom' ? (
        <CustomCvBuilder />
      ) : (
        <>
      {/* CV Template Switcher Bar */}
      <div className="cv-print-hide border-b border-[var(--border-line)] bg-[var(--bg-surface)]/80">
        <div className="mx-auto flex max-w-[1040px] flex-col gap-3 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-ea-mono flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.18em] text-[var(--text-muted)] uppercase">
              <FileText className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{t.cv.templateLabel}</span>
            </p>
            <p
              className="font-ea-mono text-[10.5px] text-[var(--text-muted)]"
              data-testid="cv-active-filename"
            >
              {cvDoc.filename}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label={t.cv.templateLabel}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {CV_TEMPLATE_IDS.map((tplId) => {
              const active = template === tplId;
              const tplCopy = t.cv.templates[tplId];
              return (
                <button
                  key={tplId}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`cv-template-${tplId}`}
                  onClick={() => setTemplate(tplId)}
                  className={`group flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-all duration-200 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-page)] shadow-[0_8px_22px_-12px_rgba(255,72,41,0.45)]'
                      : 'border-[var(--border-line)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-[13px] font-bold tracking-[-0.01em] ${
                        active ? 'text-[var(--accent)]' : 'text-[var(--text-ink)]'
                      }`}
                    >
                      {tplCopy.name}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-[1.35] text-[var(--text-muted)]">
                      {tplCopy.subtitle}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--border-strong)] text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {downloadError && (
        <div
          role="alert"
          className="cv-print-hide mx-auto mt-4 max-w-[794px] rounded-md border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-2.5 text-[13px] text-[var(--text-ink)]"
        >
          {downloadError}
        </div>
      )}

      {/* A4 Single-Column Sheet Preview (synchronized with exported PDF) */}
      <main className="mx-auto max-w-[850px] px-3.5 py-6 sm:px-6 sm:py-11">
        <article
          data-testid="cv-sheet"
          data-template={cvDoc.template}
          data-language={cvDoc.language}
          className={`mx-auto max-w-[794px] overflow-x-hidden rounded-[2px] border border-black/15 bg-white px-4 py-6 text-[#141414] shadow-[0_28px_72px_-24px_rgba(0,0,0,0.48)] sm:px-[60px] sm:py-[54px] ${
            isHarvard ? 'font-cv-serif' : 'font-cv-sans'
          } ${isEditorial ? 'border-t-[5px] border-t-[#e23d20] text-[#171412]' : ''}`}
        >
          {/* Name & Simplified Contact Header */}
          <header
            data-testid="cv-sheet-header"
            className={`relative pb-4 ${
              isHarvard
                ? 'border-b-[1.5px] border-[#1c1c1c] text-center'
                : isColumbia
                  ? 'border-b-[1.5px] border-[#1c1c1c] text-left'
                  : isEditorial
                    ? '-mx-4 -mt-6 mb-1 border-b border-[#ddd6cb] bg-[#fbf9f5] px-4 pt-6 pb-4 text-left sm:-mx-[60px] sm:-mt-[54px] sm:px-[60px] sm:pt-[44px]'
                    : 'border-b-2 border-[#141414] text-left'
            }`}
          >
            {isEditorial && (
              <span
                className="absolute bottom-[-1px] left-4 h-[2.5px] w-20 bg-[#e23d20] sm:left-[60px]"
                aria-hidden="true"
              />
            )}
            <h1
              className={`leading-[1.08] font-bold ${
                isEditorial
                  ? 'text-[19.5pt] tracking-[-0.025em] text-[#141210]'
                  : isCalPoly
                    ? 'text-[17.5pt] tracking-[-0.02em] text-[#111111] uppercase'
                    : isHarvard
                      ? 'text-[18pt] tracking-[-0.01em] text-[#111111]'
                      : 'text-[18.5pt] tracking-[-0.02em] text-[#111111]'
              }`}
            >
              {cvDoc.fullName}
            </h1>
            <p
              className={`mt-1.5 text-[10.5pt] ${
                isEditorial
                  ? 'font-bold tracking-[0.01em] text-[#c9351b]'
                  : isHarvard
                    ? 'italic text-[#444444]'
                    : isCalPoly
                      ? 'font-bold text-[#3f3f3f]'
                      : 'font-normal text-[#444444]'
              }`}
            >
              {cvDoc.roleSubtitle}
            </p>

            <div
              className={`mt-2.5 space-y-1 text-[9.1pt] leading-[1.42] ${
                isEditorial ? 'text-[#4f4840]' : 'text-[#282828]'
              }`}
            >
              <p
                data-testid="cv-header-address"
                className={isHarvard ? 'text-center' : 'text-left'}
              >
                {cvDoc.address}
              </p>
              <p
                data-testid="cv-header-contact-row"
                className={`flex flex-wrap items-center gap-x-2.5 gap-y-0.5 ${
                  isHarvard ? 'justify-center' : 'justify-start'
                }`}
              >
                {contactItems.map((item, idx) => (
                  <span key={item.href} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <span className="text-[#857d73]" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <a
                      href={item.href}
                      className="font-medium text-[#141210] hover:text-[#e23d20] hover:underline"
                    >
                      {item.text}
                    </a>
                  </span>
                ))}
              </p>
            </div>
          </header>

          {/* Dynamic Template-Ordered Sections */}
          {cvDoc.sectionOrder.map((sectionKey) => renderSection(sectionKey))}
        </article>
      </main>
        </>
      )}
    </div>
  );
}

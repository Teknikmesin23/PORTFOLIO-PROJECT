import { useState } from 'react';
import { ArrowUpRight, BookOpen, Compass, FileText } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePreferences } from '@/src/context/PreferencesContext';
import { AUTHOR_PROFILE } from '@/src/data/portfolioData';
import mechLabWorkbenchImg from '@/src/assets/images/mech_lab_workbench_1796929487705.jpg';
import mechPipingRefineryImg from '@/src/assets/images/mech_piping_refinery_1796929485412.jpg';

interface AboutSectionProps {
  onViewCv: () => void;
}

export default function AboutSection({ onViewCv }: AboutSectionProps) {
  const { t } = usePreferences();
  const shouldReduceMotion = useReducedMotion();
  const [activePillarId, setActivePillarId] = useState(t.about.pillars[0].id);

  const activePillar =
    t.about.pillars.find((pillar) => pillar.id === activePillarId) ?? t.about.pillars[0];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] transition-colors duration-300 lg:py-24"
    >
      <div className="ea-section-wrap">
        {/* Band 1: Full-Width Architectural Header Rail */}
        <div className="flex flex-col gap-6 border-b border-[var(--border-line)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {t.about.eyebrow}
            </p>
            <h2
              id="about-heading"
              className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] text-balance uppercase sm:text-5xl lg:text-[56px]"
            >
              {t.about.heading}
            </h2>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              data-testid="about-view-cv"
              onClick={onViewCv}
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-[var(--text-ink)] px-5 py-2.5 text-[11.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-colors duration-200 hover:bg-[var(--accent)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.about.ctaViewCv}</span>
            </button>

            <a
              href="#books"
              className="group inline-flex min-h-11 items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-[11.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>{t.about.ctaWorks}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Band 2: Strictly Collinear 2-Row × 12-Column Architectural Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* Row 1, Left Rail (Cols 1–5): Biography Monograph + Citation */}
          <article className="flex h-full flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-5 lg:row-start-1">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border-line)] pb-4">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-7 shrink-0 bg-[var(--accent)]" aria-hidden="true" />
                  <span className="font-ea-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--text-ink)] uppercase">
                    {AUTHOR_PROFILE.fullName}
                  </span>
                </div>
                <span className="font-ea-mono shrink-0 text-[10.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase tabular-nums">
                  UMY · CGU
                </span>
              </div>

              <p
                data-testid="about-bio"
                className="mt-5 text-[15px] leading-[1.74] font-light text-[var(--text-ink)]/88"
              >
                {t.about.bio}
              </p>
            </div>

            <div className="mt-6 border-t border-[var(--border-line)] pt-5">
              <a
                href={AUTHOR_PROFILE.polimesinUrl}
                target="_blank"
                rel="noreferrer"
                data-testid="bio-publication-link"
                className="group flex items-center justify-between gap-3 border border-[var(--border-line)] bg-[var(--bg-page)]/75 px-4 py-3.5 transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-ea-mono truncate text-[11.5px] font-medium text-[var(--text-ink)]/90 transition-colors group-hover:text-[var(--accent)]">
                    {t.about.publicationRefLabel}
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </article>

          {/* Row 1, Right Rail (Cols 6–12): Interactive Practice Dossier */}
          <div className="flex h-full flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-7 lg:row-start-1">
            <div>
              <div
                role="tablist"
                aria-label={t.about.dossierAria}
                className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--border-line)] pb-4"
              >
                {t.about.pillars.map((pillar, index) => {
                  const selected = pillar.id === activePillar.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActivePillarId(pillar.id)}
                      className={`relative inline-flex shrink-0 items-center pb-2 text-[11.5px] font-semibold tracking-[0.1em] whitespace-nowrap uppercase transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                        selected
                          ? 'text-[var(--text-ink)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                      }`}
                    >
                      <span className="font-ea-mono mr-2 text-[11px] text-[var(--accent)] tabular-nums">
                        0{index + 1}
                      </span>
                      <span>{pillar.title}</span>
                      {selected && (
                        <motion.span
                          layoutId="about-dossier-underline"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 460, damping: 36 }
                          }
                          className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePillar.id}
                  role="tabpanel"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="pt-6"
                >
                  <h3 className="text-xl leading-[1.24] font-semibold tracking-[-0.02em] text-balance text-[var(--text-ink)] sm:text-[26px]">
                    {activePillar.subtitle}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.68] font-light text-[var(--text-ink)]/82">
                    {activePillar.body}
                  </p>

                  <ul className="mt-6 divide-y divide-[var(--border-line)] border-t border-[var(--border-line)]">
                    {activePillar.highlights.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-baseline gap-4 py-3 text-[14px] leading-[1.5] text-[var(--text-ink)]"
                      >
                        <span className="font-ea-mono shrink-0 text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Row 2, Left Rail (Cols 1–5): Collinear 2×2 Architectural Stats Matrix */}
          <dl className="grid h-full grid-cols-2 grid-rows-2 gap-[1px] border border-[var(--border-line)] bg-[var(--border-line)] lg:col-span-5 lg:col-start-1 lg:row-start-2">
            {t.about.stats.map((stat, idx) => (
              <div
                key={stat.label}
                className="flex h-full flex-col justify-between bg-[var(--bg-surface)] p-5 transition-colors duration-200 hover:bg-[var(--bg-elevated)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <dt className="font-ea-mono text-[10.5px] leading-[1.4] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                    {stat.label}
                  </dt>
                  <span className="font-ea-mono shrink-0 text-[10px] font-semibold text-[var(--accent)] tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <dd className="font-ea-display mt-3 text-3xl font-black tracking-[-0.03em] text-[var(--text-ink)] tabular-nums sm:text-[34px]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Row 2, Right Rail (Cols 6–12): Collinear Dual Field & Lab Visual Proof Strip */}
          <div className="grid h-full grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7 lg:col-start-6 lg:row-start-2">
            <figure className="group flex h-full flex-col justify-between overflow-hidden border border-[var(--border-line)] bg-[var(--bg-surface)] transition-colors duration-200 hover:border-[var(--border-strong)]">
              <div className="relative aspect-[16/9] w-full flex-1 overflow-hidden bg-[var(--bg-muted)]">
                <img
                  src={mechLabWorkbenchImg}
                  alt="Mechanical engineering metrology workbench at UMY"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <figcaption className="font-ea-mono flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border-line)] px-4 py-2.5 text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
                <span className="truncate">UMY Metrology Lab</span>
                <span className="shrink-0 text-[var(--accent)]">Practicum</span>
              </figcaption>
            </figure>

            <figure className="group flex h-full flex-col justify-between overflow-hidden border border-[var(--border-line)] bg-[var(--bg-surface)] transition-colors duration-200 hover:border-[var(--border-strong)]">
              <div className="relative aspect-[16/9] w-full flex-1 overflow-hidden bg-[var(--bg-muted)]">
                <img
                  src={mechPipingRefineryImg}
                  alt="Refinery piping and industrial equipment inspection at RU V Balikpapan"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <figcaption className="font-ea-mono flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border-line)] px-4 py-2.5 text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
                <span className="truncate">Kilang RU V Balikpapan</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[var(--accent)]">
                  <Compass className="h-3 w-3" aria-hidden="true" />
                  <span>RLA & Layout</span>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Band 3: Collinear 4-Card Skills & Technical Competencies Ledger */}
        <div id="skills" className="mt-14 border-t border-[var(--border-line)] pt-12">
          <div className="mb-8 flex flex-col gap-3 border-b border-[var(--border-line)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-ea-display text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]">
              {t.about.skillsHeading}
            </h3>
            <p className="font-ea-mono text-[11px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
              {t.about.skillsSubheading}
            </p>
          </div>

          <div
            data-testid="skills-grid"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 md:auto-rows-fr"
          >
            {t.about.skillGroups.map((group, groupIndex) => (
              <div
                key={group.id}
                data-testid={`skill-group-${group.id}`}
                className="flex h-full flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 transition-colors duration-200 hover:border-[var(--border-strong)] sm:p-7"
              >
                <div>
                  <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-[var(--border-line)] pb-3.5">
                    <h4 className="font-ea-display text-[17px] font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-lg">
                      {group.title}
                    </h4>
                    <span className="font-ea-mono shrink-0 text-[11px] font-semibold tracking-[0.12em] text-[var(--accent)] tabular-nums">
                      0{groupIndex + 1} / 0{t.about.skillGroups.length}
                    </span>
                  </div>

                  <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-baseline gap-2.5 text-[14px] leading-[1.48] text-[var(--text-ink)]/88"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] bg-[var(--accent)]"
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {group.note && (
                  <p className="font-ea-mono mt-6 border-t border-[var(--border-line)] pt-3.5 text-[12px] font-medium text-[var(--accent)]">
                    {group.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

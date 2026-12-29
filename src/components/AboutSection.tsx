import {announceAxonDetail} from '@/src/utils/axonEvents';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  FileText,
  Globe,
  LineChart,
  Terminal,
  Users,
  Wrench,
} from 'lucide-react';
import { useLocale } from '@/src/context/PreferencesContext';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { AUTHOR_PROFILE } from '@/src/data/portfolioData';
import { PORTRAIT_SRC } from '@/src/styles/editorialAssets';
import { buildCloudinarySrcSet, optimizeCloudinaryImage } from '@/src/utils/cloudinary';

interface AboutSectionProps {
  onViewCv: () => void;
}

const SKILL_GROUP_ICONS: Record<string, typeof Wrench> = {
  'mech-lab': Wrench,
  'research-data': LineChart,
  'software-digital': Terminal,
  'comm-leadership': Users,
};

export default function AboutSection({ onViewCv }: AboutSectionProps) {
  const { language, t } = useLocale();
  const managed = usePortfolioManagement();
  const [portraitLoadFailed, setPortraitLoadFailed] = useState(false);

  const portraitUrl=managed.field('biography','profile','portraitSrc',PORTRAIT_SRC)||PORTRAIT_SRC;
  const portraitSrc = useMemo(() => optimizeCloudinaryImage(portraitUrl, 220), [portraitUrl]);
  const portraitSrcSet = useMemo(() => buildCloudinarySrcSet(portraitUrl, [120, 220, 320]), [portraitUrl]);
  useEffect(()=>setPortraitLoadFailed(false),[portraitUrl]);

  const profileName = managed.field('biography', 'profile', 'fullName', AUTHOR_PROFILE.fullName);
  const affiliation = managed.field('biography', 'profile', 'affiliation', 'UMY · CGU');
  const biography = managed.field('biography', 'profile', 'bio', t.about.bio);
  const stats = managed.entries('biographyStats', t.about.stats.map((stat, idx) => ({ ...stat, id: `stat-${idx}` })), stat => stat.id).map(stat => ({
    ...stat,
    label: managed.field('biographyStats', stat.id, 'label', stat.label || ''),
    value: managed.field('biographyStats', stat.id, 'value', stat.value || ''),
  }));
  const pillars = managed.entries('biographyPillars', t.about.pillars, item => item.id).map(item => ({
    ...item,
    title: managed.field('biographyPillars', item.id, 'title', item.title || ''),
    subtitle: managed.field('biographyPillars', item.id, 'subtitle', item.subtitle || ''),
  }));
  const skillGroups = managed.entries('skillGroups', t.about.skillGroups, group => group.id).map(group => ({
    ...group,
    title: managed.field('skillGroups', group.id, 'title', group.title || ''),
    note: managed.field('skillGroups', group.id, 'note', group.note || ''),
    items: managed.entries(`skills:${group.id}`, (Array.isArray(group.items) ? group.items : []).map((name, idx) => ({ id: `skill-${idx}`, name })), item => item.id)
      .map(item => ({ ...item, name: managed.field(`skills:${group.id}`, item.id, 'name', item.name || '') })),
  }));
  const totalSkillCount = skillGroups.reduce((acc, group) => acc + group.items.length, 0);
  const isId = language === 'id';

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] lg:py-24"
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
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--text-ink)] px-5 py-2.5 text-[11.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--bg-page)] uppercase shadow-[0_10px_24px_-12px_rgba(20,18,16,0.45)] transition-colors duration-150 hover:bg-[var(--accent)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.about.ctaViewCv}</span>
            </button>

            <a
              href="#books"
              className="liquid-glass-pill-btn group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[11.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>{t.about.ctaWorks}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Band 2: Spacious, Minimalist Full-Width Editorial Monograph + Redesigned Core Practice */}
        {managed.visible('biography', 'profile') && <article className="liquid-glass-card mt-10 rounded-[24px] p-5 sm:p-10 lg:p-12">
          {/* Identity & Architectural Metrics Header */}
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:gap-7 sm:text-left md:gap-10">
            <div className="relative flex h-28 w-28 shrink-0 items-end justify-center overflow-hidden rounded-full border border-white/85 bg-[radial-gradient(circle_at_50%_28%,var(--bg-elevated)_0%,var(--bg-muted)_100%)] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.9),0_14px_32px_-16px_rgba(0,0,0,0.28)] ring-1 ring-[var(--border-line)] dark:border-white/15 sm:h-32 sm:w-32">
              {portraitLoadFailed ? (
                <div className="font-ea-display flex h-full w-full items-center justify-center text-2xl font-black tracking-tight text-[var(--text-muted)]">
                  DZ
                </div>
              ) : (
                <img
                  src={portraitSrc}
                  srcSet={portraitSrcSet}
                  sizes="(max-width: 639px) 112px, 128px"
                  width={128}
                  height={160}
                  alt={t.hero.portraitAlt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => setPortraitLoadFailed(true)}
                  className="h-full w-full scale-100 object-contain object-bottom px-2 pt-3"
                />
              )}
            </div>

            <div className="w-full min-w-0 flex-1">
              <div className="flex flex-col items-center gap-3 border-b border-[var(--border-line)] pb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:gap-y-2 sm:pb-5">
                <div className="flex min-w-0 flex-col items-center sm:flex-row sm:items-center sm:gap-3.5">
                  <span
                    className="hidden h-[2px] w-7 shrink-0 bg-[var(--accent)] sm:block"
                    aria-hidden="true"
                  />
                  <h3
                    data-testid="about-profile-name"
                    className="font-ea-display text-center text-[clamp(1.18rem,5.4vw,1.45rem)] leading-[1.16] font-black tracking-[-0.015em] text-[var(--text-ink)] uppercase sm:text-left sm:text-[26px] sm:leading-[1.12]"
                  >
                    {profileName.toLowerCase() === 'ananda nur daffa zain' ? (
                      <>
                        <span className="block whitespace-nowrap sm:inline">Ananda Nur</span>
                        <span className="hidden sm:inline"> </span>
                        <span className="block whitespace-nowrap sm:inline">Daffa Zain</span>
                      </>
                    ) : (
                      profileName
                    )}
                  </h3>
                </div>

                <span
                  aria-hidden="true"
                  className="h-[2.5px] w-9 rounded-full bg-[var(--accent)] sm:hidden"
                />

                <span className="font-ea-mono shrink-0 text-[11px] font-medium tracking-[0.18em] text-[var(--text-muted)] uppercase tabular-nums">
                  {affiliation}
                </span>
              </div>

              {/* Clean Full-Span 4-Metric Ledger */}
              <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 text-left sm:grid-cols-4 sm:gap-x-0 sm:divide-x sm:divide-[var(--border-line)]">
                {stats.map((stat, idx) => (
                  <div
                    key={stat.id}
                    className="flex min-w-0 flex-col justify-between sm:px-6 sm:first:pl-0 sm:last:pr-0"
                  >
                    <dt className="font-ea-mono flex items-start gap-1.5 text-[9.5px] leading-[1.4] tracking-[0.1em] text-[var(--text-muted)] uppercase sm:gap-2 sm:text-[10px] sm:tracking-[0.12em]">
                      <span className="shrink-0 font-semibold text-[var(--accent-text)] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 break-words">{stat.label}</span>
                    </dt>
                    <dd className="font-ea-display mt-1.5 text-2xl font-black tracking-[-0.03em] text-[var(--text-ink)] tabular-nums sm:text-[28px]">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Spacious Full-Width Biography Prose */}
          <div className="mt-7 border-t border-[var(--border-line)] pt-7 sm:mt-9 sm:pt-8">
            <p
              data-testid="about-bio"
              className="text-[15.5px] leading-[1.78] font-normal text-[var(--text-ink)]/88 text-pretty sm:text-[17px] sm:leading-[1.82]"
            >
              {biography}
            </p>
          </div>

          {/* Redesigned Core Practice: Minimalist 3-Column Architectural Strip */}
          <div
            data-testid="core-practice"
            className="mt-9 border-t border-[var(--border-line)] pt-8"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <p className="font-ea-mono text-[10.5px] font-medium tracking-[0.2em] text-[var(--text-muted)] uppercase">
                {isId ? 'Fokus Utama' : 'Core Practice'}
              </p>
              <span className="font-ea-mono text-[10.5px] font-medium tracking-[0.16em] text-[var(--accent-text)] tabular-nums">
                {pillars.length > 0 ? `01 — ${String(pillars.length).padStart(2, "0")}` : "00"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[var(--border-line)]">
              {pillars.map((pillar, index) => (
                <div
                  key={pillar.id}
                  onClick={()=>announceAxonDetail({id:"pillar-"+pillar.id})}
                  className="group/pillar flex flex-col justify-between md:px-8 md:first:pl-0 md:last:pr-0"
                >
                  <div>
                    <div className="mb-3.5 flex items-center gap-3">
                      <span className="font-ea-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-text)] tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-6 bg-[var(--border-strong)] transition-[width,background-color] duration-150 group-hover/pillar:w-12 group-hover/pillar:bg-[var(--accent)]"
                      />
                    </div>

                    <h4 className="font-ea-display text-[17px] leading-[1.25] font-bold tracking-[-0.015em] text-[var(--text-ink)]">
                      {pillar.title}
                    </h4>

                    <p className="mt-2 text-[14px] leading-[1.65] text-[var(--text-muted)]">
                      {pillar.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>}

        {/* Band 3: Architectural Skills & Technical Competencies Matrix */}
        {managed.enabled('skills') && <div id="skills" className="mt-14 border-t border-[var(--border-line)] pt-12">
          <div className="mb-8 flex flex-col gap-4 border-b border-[var(--border-line)] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-ea-mono mb-2 text-[10.5px] font-medium tracking-[0.2em] text-[var(--accent-text)] uppercase">
                01.B · {isId ? 'Matriks Kompetensi' : 'Competency Matrix'}
              </p>
              <h3 className="font-ea-display text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[30px]">
                {t.about.skillsHeading}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <p className="font-ea-mono text-[11px] tracking-[0.15em] text-[var(--text-muted)] uppercase">
                {t.about.skillsSubheading}
              </p>
              <span
                aria-hidden="true"
                className="hidden h-3.5 w-[1px] bg-[var(--border-line)] sm:inline-block"
              />
              <span className="font-ea-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--text-ink)] uppercase tabular-nums">
                {String(skillGroups.length).padStart(2, '0')} · {totalSkillCount}
              </span>
            </div>
          </div>

          <div
            data-testid="skills-grid"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 md:auto-rows-fr"
          >
            {skillGroups.map((group, groupIndex) => {
              const Icon = SKILL_GROUP_ICONS[group.id] ?? Wrench;
              return (
                <div
                  key={group.id}
                  data-testid={`skill-group-${group.id}`} onClick={()=>announceAxonDetail({id:"skill-"+group.id})}
                  className="liquid-glass-card group/card relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] p-6 sm:p-7"
                >
                  {/* Top Hairline Accent Rule */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-6 h-[2.5px] w-14 rounded-full bg-[var(--accent)] transition-[width] duration-150 group-hover/card:w-[calc(100%-3rem)]"
                  />

                  <div>
                    {/* Module Header */}
                    <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border-line)] pb-4">
                      <div className="flex items-start gap-3.5">
                        <span className="liquid-glass-well grid h-10 w-10 shrink-0 place-items-center rounded-[12px] text-[var(--accent)] transition-colors duration-150 group-hover/card:border-[var(--accent)]/45">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="font-ea-mono flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase tabular-nums">
                            <span className="text-[var(--accent-text)]">
                              {String(groupIndex + 1).padStart(2, '0')} / {String(skillGroups.length).padStart(2, '0')}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {String(group.items.length).padStart(2, '0')}{' '}
                              {isId ? 'KOMPETENSI' : 'ITEMS'}
                            </span>
                          </div>
                          <h4 className="font-ea-display mt-1 text-[17px] leading-[1.2] font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-[18px]">
                            {group.title}
                          </h4>
                        </div>
                      </div>
                    </div>

                    {/* Indexed Architectural Competency Cells */}
                    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {group.items.map((skill, itemIdx) => (
                        <li
                          key={skill.id}
                          className="liquid-glass-subcard flex items-start gap-2.5 rounded-[12px] px-3 py-2.5 text-[13.5px] leading-[1.42] text-[var(--text-ink)]/92"
                        >
                          <span className="font-ea-mono mt-[1px] shrink-0 text-[10px] font-semibold text-[var(--accent-text)] tabular-nums">
                            {String(itemIdx + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 font-medium">{skill.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {group.note && (
                    <div className="mt-5 flex items-center gap-2.5 border-t border-[var(--border-line)] pt-4">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <p className="font-ea-mono text-[12px] font-medium text-[var(--accent-text)]">
                        {group.note}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>}
      </div>
    </section>
  );
}

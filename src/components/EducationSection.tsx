import {educationName} from '@/src/data/educationNames';
import { useRef, useState } from "react";
import { ArrowUpRight, Info, MapPin } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Timeline, { type TimelineEvent } from "@/src/components/ui/timeline";
import { LocaleProvider } from "@/src/components/ui/timeline-utils/i18n";
import { useLocale } from "@/src/context/PreferencesContext";
import { usePortfolioManagement } from "@/src/context/PortfolioManagementContext";
import { EDUCATION_MILESTONES } from "@/src/data/portfolioData";
import type { EducationMilestone } from "@/src/utils/portfolio";
import { buildCloudinarySrcSet, optimizeCloudinaryImage } from "@/src/utils/cloudinary";

interface EducationSectionProps {
  onSelectMilestone: (milestone: EducationMilestone) => void;
}

function SchoolLogoCrest({
  milestone,
  sizeClass = "h-[76px] w-[76px]",
  imgPadding = "p-3.5",
}: {
  milestone: EducationMilestone;
  sizeClass?: string;
  imgPadding?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-[18px] border border-white/95 bg-white/95 ${imgPadding} shadow-[inset_0_1px_0_rgba(255,255,255,1),0_10px_24px_-12px_rgba(23,20,18,0.22),0_0_0_1px_rgba(20,18,16,0.06)] transition-transform duration-150 ${sizeClass}`}
    >
      {!failed ? (
        <img
          src={optimizeCloudinaryImage(milestone.logoUrl, 160)}
          srcSet={buildCloudinarySrcSet(milestone.logoUrl, [112, 160, 224])}
          sizes="104px"
          width={96}
          height={96}
          alt={`${milestone.institution} logo`}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-auto max-h-full w-auto max-w-full object-contain select-none"
        />
      ) : (
        <span className="font-ea-display text-xs font-black tracking-tight text-[#171412]">
          {milestone.badgeCode}
        </span>
      )}
    </div>
  );
}

function MilestoneCrestStage({ milestone }: { milestone: EducationMilestone }) {
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-[var(--bg-muted)]/90 px-5">
      {/* Subtle architectural drafting crosshairs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(255, 72, 41, 0.14) 0%, transparent 62%), linear-gradient(to right, rgba(23, 20, 18, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(23, 20, 18, 0.04) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 24px 24px, 24px 24px",
        }}
      />

      <div className="relative flex items-center gap-4">
        <SchoolLogoCrest
          milestone={milestone}
          sizeClass="h-24 w-24 sm:h-[104px] sm:w-[104px]"
          imgPadding="p-4"
        />
        <div className="hidden flex-col items-start text-left sm:flex">
          <span className="font-ea-mono text-[10px] font-semibold tracking-[0.18em] text-[var(--accent-text)] uppercase">
            {milestone.badgeCode}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
            {milestone.location}
          </span>
        </div>
      </div>
    </div>
  );
}

// Chronological vertical timeline ordering from most recent international exchange back to primary school
const VERTICAL_CHRONOLOGY_IDS = ["edu-cgu", "edu-umy", "edu-sma", "edu-smp", "edu-sdn"] as const;

export default function EducationSection({ onSelectMilestone }: EducationSectionProps) {
  const managed = usePortfolioManagement();
  const isValid = (m: EducationMilestone) => typeof m.date === "string" && Number.isFinite(Date.parse(m.date));
  const milestones = managed.entries("education", EDUCATION_MILESTONES, (m) => m.id).filter(isValid);
  const verticalDefaults = VERTICAL_CHRONOLOGY_IDS.map((id) => EDUCATION_MILESTONES.find((m) => m.id === id))
    .filter((m): m is EducationMilestone => Boolean(m));
  const chronologicalMilestones = managed.entries("education", verticalDefaults, (m) => m.id).filter(isValid);

  if (!managed.enabled("education") || milestones.length === 0) return null;

  return (
    <EducationContent
      onSelectMilestone={onSelectMilestone}
      milestones={milestones}
      chronologicalMilestones={chronologicalMilestones}
    />
  );
}

function EducationContent({ onSelectMilestone, milestones, chronologicalMilestones }: EducationSectionProps & {
  milestones: EducationMilestone[];
  chronologicalMilestones: EducationMilestone[];
}) {
  const { language, t } = useLocale();
  const managed = usePortfolioManagement();
  const [activeId, setActiveId] = useState(() => milestones.find(m => m.id === "edu-umy")?.id ?? milestones[0].id);
  const field = (m: EducationMilestone, key: keyof EducationMilestone | "locationLabel", fallback: string) =>
    managed.field("education", m.id, key, fallback);
  const schoolName = (m: EducationMilestone) => educationName(m.id,language,field(m, "institution", m.institution));
  const selectMilestone = (m: EducationMilestone) => onSelectMilestone({
    ...m,
    institution: schoolName(m),
    title: field(m, "title", m.title),
    period: field(m, "period", m.period),
    stage: field(m, "stage", m.stage),
    focus: field(m, "focus", m.focus),
    summary: field(m, "summary", m.summary),
    honors: field(m, "honors", m.honors),
    location: field(m, "location", m.location),
  });
  const chronicleRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: chronicleRef,
    offset: ["start 85%", "end 68%"],
  });
  const spineProgress = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const activeIndex = Math.max(
    0,
    milestones.findIndex((m) => m.id === activeId),
  );
  const activeMilestone = milestones[activeIndex];
  const activeOverride = t.education.timelineOverrides[activeMilestone.id];

  const events: TimelineEvent[] = milestones.map((m) => {
    const localized = t.education.timelineOverrides[m.id];
    return {
      id: m.id,
      date: m.date,
      title: field(m, "title", localized?.title ?? m.title),
      media: <MilestoneCrestStage milestone={m} />,
      meta: (
        <>
          <span className="truncate font-semibold text-[var(--text-ink)]/85">{schoolName(m)}</span>
          <span className="font-ea-mono shrink-0 text-[10px] tracking-[0.14em] text-[var(--accent-text)] uppercase tabular-nums">
            {field(m, "period", localized?.period ?? m.period)}
          </span>
        </>
      ),
    };
  });

  const handleOpenDetails = (milestone: EducationMilestone) => {
    setActiveId(milestone.id);
    selectMilestone(milestone);
  };

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-6 border-b border-[var(--border-line)] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {t.education.eyebrow}
            </p>
            <h2
              id="education-heading"
              className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[56px]"
            >
              {t.education.heading}
            </h2>
          </div>
        </div>
      </div>

      {/* Full-bleed responsive suspended cable & ruler timeline */}
      <div className="mt-8 w-full overflow-hidden">
        <LocaleProvider locale={language}>
          <Timeline
            events={events}
            value={activeMilestone.id}
            onValueChange={setActiveId}
            onActiveSelect={(id) => {
              const found = milestones.find((m) => m.id === id);
              if (found) selectMilestone(found);
            }}
            autoPlay={true}
            autoPlayIntervalMs={3200}
            height={440}
            itemWidth={330}
            aria-label="Ananda Nur Daffa Zain education timeline"
          />
        </LocaleProvider>
      </div>

      {/* Synchronized detailed academic spotlight with clickable unclipped crest */}
      <div className="ea-section-wrap mt-6">
        <div className="liquid-glass-card grid grid-cols-1 gap-6 rounded-[22px] p-6 sm:p-7 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:col-span-6">
            <button
              type="button"
              onClick={() => handleOpenDetails(activeMilestone)}
              aria-label={`${t.education.viewSchoolDetail}: ${schoolName(activeMilestone)}`}
              className="group relative shrink-0 self-start rounded-2xl transition-transform duration-150 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <SchoolLogoCrest
                milestone={activeMilestone}
                sizeClass="h-20 w-20 sm:h-24 sm:w-24"
                imgPadding="p-3.5"
              />
            </button>

            <div className="min-w-0">
              <p className="font-ea-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--accent-text)] uppercase">
                {field(activeMilestone, "stage", activeOverride?.stage ?? activeMilestone.stage)} ·{" "}
                {field(activeMilestone, "period", activeOverride?.period ?? activeMilestone.period)}
              </p>
              <h3 className="font-ea-display mt-1.5 text-2xl leading-[1.06] font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[28px]">
                {schoolName(activeMilestone)}
              </h3>
              <p className="mt-1 text-[14px] font-medium text-[var(--text-ink)]/80">
                {field(activeMilestone, "title", activeOverride?.title ?? activeMilestone.title)}
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="font-ea-mono text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
              {t.education.focusLabel}
            </p>
            <p className="mt-1 text-[13.5px] leading-[1.55] font-medium text-[var(--text-ink)]/90">
              {field(activeMilestone, "focus", activeOverride?.focus ?? activeMilestone.focus)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-line)] pt-4 lg:col-span-3 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <button
              type="button"
              data-testid={`edu-spotlight-detail-${activeMilestone.id}`}
              onClick={() => handleOpenDetails(activeMilestone)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--text-ink)] px-4 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--bg-page)] uppercase shadow-[0_10px_22px_-12px_rgba(20,18,16,0.45)] transition-colors hover:bg-[var(--accent)] hover:text-white"
            >
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.education.viewSchoolDetail}</span>
            </button>

            <a
              href={activeMilestone.locationUrl}
              target="_blank"
              rel="noreferrer"
              className="liquid-glass-pill-btn font-ea-mono inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium whitespace-nowrap text-[var(--text-ink)] transition-colors duration-150 hover:text-[var(--accent)]"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <span className="truncate">{field(activeMilestone, "location", activeOverride?.locationLabel ?? activeMilestone.location)}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Luxury Uniform & Collinear Chronological Academic Timeline (2011 - 2026) */}
        <div ref={chronicleRef} className="mt-14">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-line)] pb-4">
            <h3 className="font-ea-mono text-[11px] font-semibold tracking-[0.2em] text-[var(--text-muted)] uppercase">
              {t.education.chronicleHeading}
            </h3>
            <span className="font-ea-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-text)] tabular-nums">
              2011 - 2026
            </span>
          </div>

          <div className="relative pl-7 sm:pl-11">
            {/* Background guide line + scroll-linked animated vermilion progress track */}
            <div
              aria-hidden="true"
              className="absolute top-6 bottom-6 left-[11px] w-[2px] rounded-full bg-[var(--border-line)] sm:left-[13px]"
            />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: spineProgress, transformOrigin: "top" }}
              className="absolute top-6 bottom-6 left-[11px] w-[2px] rounded-full bg-gradient-to-b from-[var(--accent)] via-[var(--accent)] to-[var(--accent)]/40 sm:left-[13px]"
            />

            <ol className="space-y-4 sm:space-y-5">
              {chronologicalMilestones.map((milestone, idx) => {
                const primaryEntry = t.education.primaryEntries.find((e) => e.id === milestone.id);
                const earlierEntry = t.education.earlierEntries.find((e) => e.id === milestone.id);
                const override = t.education.timelineOverrides[milestone.id];
                const isSelected = activeMilestone.id === milestone.id;
                const isPrimary = milestone.id === "edu-umy" || milestone.id === "edu-cgu";

                const period = field(milestone, "period",
                  primaryEntry?.period ?? earlierEntry?.period ?? override?.period ?? milestone.period);
                const degreeOrLevel = field(milestone, "title",
                  primaryEntry?.degree ??
                  (earlierEntry
                    ? `${earlierEntry.level}${earlierEntry.track ? ` · ${earlierEntry.track}` : ""}`
                    : override?.title ?? milestone.title));
                const description = field(milestone, "summary",
                  primaryEntry?.description ?? override?.summary ?? milestone.summary);
                const locationLabel = field(milestone, "location",
                  primaryEntry?.locationLabel ??
                  earlierEntry?.locationLabel ??
                  override?.locationLabel ??
                  milestone.location);

                return (
                  <motion.li
                    key={milestone.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    data-testid={
                      isPrimary ? `edu-primary-${milestone.id}` : `edu-earlier-${milestone.id}`
                    }
                    className="relative"
                  >
                    {/* Precision aligned circular node */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-1/2 -left-7 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 transition-[transform,border-color,background-color] duration-150 sm:-left-11 ${
                        isSelected
                          ? "scale-110 border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_0_5px_rgba(255,72,41,0.16)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          isSelected ? "bg-white" : "bg-[var(--text-muted)]"
                        }`}
                      />
                    </span>

                    <article
                      className={`group relative overflow-hidden rounded-[22px] p-4 transition-transform duration-150 hover:-translate-y-0.5 sm:p-6 ${
                        isSelected
                          ? "liquid-glass-card-accent"
                          : "liquid-glass-card"
                      }`}
                    >
                      {/* Crisp vertical left accent bar when selected or hovered */}
                      <span
                        aria-hidden="true"
                        className={`absolute top-4 bottom-4 left-0 w-[3px] rounded-r-full transition-opacity duration-150 ${
                          isSelected
                            ? "bg-[var(--accent)] opacity-100"
                            : "bg-[var(--accent)] opacity-0 group-hover:opacity-65"
                        }`}
                      />

                      {/* Strict 3-Zone Collinear Grid so badges, text, dividers & buttons align identically */}
                      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[76px_minmax(0,1fr)_428px] lg:items-center lg:gap-7">
                        {/* Zone 1: Identical Square Matte Crest Badge */}
                        <div className="flex items-center gap-4 lg:block">
                          <button
                            type="button"
                            data-testid={`edu-crest-btn-${milestone.id}`}
                            onClick={() => handleOpenDetails(milestone)}
                            aria-label={`${t.education.viewSchoolDetail}: ${schoolName(milestone)}`}
                            className="shrink-0 rounded-2xl transition-transform duration-150 group-hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <SchoolLogoCrest
                              milestone={milestone}
                              sizeClass="h-[76px] w-[76px]"
                              imgPadding="p-3.5"
                            />
                          </button>

                          {/* Mobile inline meta next to crest */}
                          <div className="min-w-0 lg:hidden">
                            <p className="font-ea-mono text-[10.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] tabular-nums">
                              {period}
                            </p>
                            <p className="font-ea-mono mt-0.5 text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                              {field(milestone, "stage", override?.stage ?? milestone.stage)}
                            </p>
                          </div>
                        </div>

                        {/* Zone 2: Collinear Institutional Copy */}
                        <div className="min-w-0">
                          <div className="hidden flex-wrap items-center gap-x-2.5 gap-y-1 lg:flex">
                            <span className="font-ea-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--accent-text)] tabular-nums">
                              {period}
                            </span>
                            <span aria-hidden="true" className="text-[var(--text-muted)]">
                              ·
                            </span>
                            <span className="font-ea-mono text-[10.5px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                              {field(milestone, "stage", override?.stage ?? milestone.stage)}
                            </span>
                          </div>

                          <h4 className="font-ea-display text-lg leading-tight font-black tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-[19px] lg:mt-1">
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(milestone)}
                              className="text-left transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:underline"
                            >
                              {schoolName(milestone)}
                            </button>
                          </h4>

                          <p className="mt-1 text-[13.5px] font-semibold text-[var(--text-ink)]/82">
                            {degreeOrLevel}
                          </p>
                          <p className="mt-1.5 text-[13.5px] leading-[1.58] font-light text-[var(--text-muted)]">
                            {description}
                          </p>
                        </div>

                        {/* Zone 3: Collinear Fixed-Width Action Column */}
                        <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-line)] pt-4 sm:grid-cols-[198px_minmax(0,1fr)] sm:items-center sm:gap-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                          <button
                            type="button"
                            data-testid={`edu-detail-btn-${milestone.id}`}
                            onClick={() => handleOpenDetails(milestone)}
                            className="liquid-glass-pill-btn inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-center text-[11px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)]"
                          >
                            <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                            <span>{t.education.viewSchoolDetail}</span>
                          </button>

                          <a
                            href={milestone.locationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-ea-mono inline-flex min-w-0 items-center gap-1.5 text-[11px] leading-snug font-medium text-[var(--text-ink)]/85 underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
                          >
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                            <span className="truncate">{locationLabel}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Globe2,
  Loader2,
  Users,
  X,
} from 'lucide-react';
import { usePreferences } from '@/src/context/PreferencesContext';
import { getCommentsLocalePack } from '@/src/data/commentsTranslations';
import {
  buildVisitorHeatmapWeeks,
  getOrCreateVisitorProfileId,
  registerPresenceTab,
  unregisterPresenceTab,
  type VisitorStatsSnapshot,
} from '@/src/utils/comments';
import {
  SchemaMigrationPendingError,
  fetchVisitorStats,
  isSupabaseConfigured,
  pingVisitorStats,
  sendVisitorOfflineBeacon,
  subscribeVisitorStatsRealtime,
} from '@/src/utils/supabaseComments';

interface VisitorStatsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const HEATMAP_LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[var(--bg-page)] border border-[var(--border-line)]',
  1: 'bg-[#ff4829]/25 border border-[#ff4829]/35',
  2: 'bg-[#ff4829]/50 border border-[#ff4829]/60',
  3: 'bg-[#ff4829]/78 border border-[#ff4829]/85',
  4: 'bg-[#ff4829] border border-[#ff4829]',
};

export default function VisitorStatsPanel({
  isOpen,
  onClose,
}: VisitorStatsPanelProps) {
  const { language } = usePreferences();
  const copy = useMemo(() => getCommentsLocalePack(language), [language]);
  const configured = isSupabaseConfigured();

  const [profileId] = useState<string>(() => getOrCreateVisitorProfileId());
  const [tabId] = useState<string>(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  const [stats, setStats] = useState<VisitorStatsSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const countedThisSessionRef = useRef(false);

  // Background multi-tab deduplicated visitor heartbeat & offline beacon on last-tab exit
  useEffect(() => {
    if (!configured) return;

    let stopped = false;

    const sendHeartbeat = () => {
      if (stopped || document.hidden) return;
      const { isLeader } = registerPresenceTab(tabId, Date.now());
      if (!isLeader && countedThisSessionRef.current) {
        return;
      }
      const shouldCount = !countedThisSessionRef.current;
      countedThisSessionRef.current = true;
      void pingVisitorStats({
        profileId,
        countVisit: shouldCount,
      })
        .then((res) => {
          if (!res || stopped) return;
          setStats((prev) =>
            prev
              ? {
                  ...prev,
                  activeCount: res.activeCount,
                  totalVisits: res.totalVisits,
                  serverNow: res.serverNow,
                }
              : prev
          );
        })
        .catch(() => undefined);
    };

    registerPresenceTab(tabId, Date.now());
    sendHeartbeat();

    const interval = window.setInterval(sendHeartbeat, 25_000);
    const onVisibility = () => {
      if (!document.hidden) {
        sendHeartbeat();
      }
    };
    const onExit = () => {
      const { remainingCount } = unregisterPresenceTab(tabId, Date.now());
      if (remainingCount === 0) {
        sendVisitorOfflineBeacon(profileId);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onExit);

    return () => {
      stopped = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onExit);
      unregisterPresenceTab(tabId, Date.now());
    };
  }, [configured, profileId, tabId]);

  // Load full stats snapshot & subscribe to live Realtime updates while panel is open
  useEffect(() => {
    if (!isOpen || !configured) return;

    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    fetchVisitorStats(84)
      .then((snapshot) => {
        if (cancelled) return;
        setStats(snapshot);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof SchemaMigrationPendingError) {
          setLoadError(copy.statsMigrationPendingNote);
          return;
        }
        setLoadError(err instanceof Error ? err.message : copy.errorLoadFailed);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    const unsubscribe = subscribeVisitorStatsRealtime((summary) => {
      setStats((prev) =>
        prev
          ? {
              ...prev,
              activeCount: summary.activeCount,
              totalVisits: summary.totalVisits,
            }
          : {
              activeCount: summary.activeCount,
              totalVisits: summary.totalVisits,
              dailyVisits: [],
              locations: [],
              serverNow: new Date().toISOString(),
              todayUtc: new Date().toISOString().slice(0, 10),
            }
      );
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isOpen, configured, copy.errorLoadFailed, copy.statsMigrationPendingNote]);

  // Smoothly scroll expanded panel into view right beneath the footer
  useEffect(() => {
    if (!isOpen) return;
    const raf = window.requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen]);

  const heatmapWeeks = useMemo(() => {
    if (!stats) return [];
    return buildVisitorHeatmapWeeks(stats.dailyVisits, stats.todayUtc, 12);
  }, [stats]);

  if (!isOpen) return null;

  return (
    <aside
      ref={panelRef}
      id="visitor-stats"
      data-testid="footer-stats-panel"
      aria-label={copy.statsPanelTitle}
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-10 text-[var(--text-ink)] transition-colors duration-300"
    >
      <div className="ea-section-wrap">
        <div className="overflow-hidden rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.22)]">
          {/* Header bar */}
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-line)] bg-[var(--bg-muted)]/75 px-4 py-3 sm:items-center sm:px-6">
            <div className="min-w-0 flex-1">
              <h3 className="font-ea-display text-base font-bold tracking-[-0.02em] text-[var(--text-ink)] uppercase sm:text-lg">
                {copy.statsPanelTitle}
              </h3>
              <p className="font-ea-mono mt-0.5 text-[10.5px] leading-snug tracking-[0.04em] text-[var(--text-muted)]">
                {copy.statsPanelSubtitle}
              </p>
            </div>

            <button
              type="button"
              data-testid="footer-stats-close"
              onClick={onClose}
              aria-label={copy.statsCloseLabel}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 sm:p-6">
            {!configured ? (
              <div
                role="note"
                data-testid="stats-unconfigured-note"
                className="flex items-start gap-2.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-muted)]/70 p-3.5 text-[13px] leading-[1.5] text-[var(--text-muted)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>{copy.statsUnconfiguredNote}</span>
              </div>
            ) : isLoading && !stats ? (
              <div
                data-testid="stats-loading"
                className="flex min-h-[120px] items-center justify-center gap-2.5 text-[13px] text-[var(--text-muted)]"
              >
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                <span className="font-ea-mono">{copy.loadingLabel}</span>
              </div>
            ) : loadError && !stats ? (
              <div
                role="alert"
                data-testid="stats-load-error"
                className="flex items-center gap-2 rounded-[6px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-[13px] text-[var(--rx-active-ink,var(--accent))]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loadError}</span>
              </div>
            ) : stats ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Primary Live Counters */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                  <div className="rounded-[6px] border border-[var(--border-line)] bg-[var(--bg-page)]/65 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-ea-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.statsActiveVisitorsLabel}
                      </span>
                      <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    </div>
                    <p
                      data-testid="stats-active-count"
                      className="font-ea-display mt-2 text-3xl font-black tracking-tight text-[var(--text-ink)] tabular-nums"
                    >
                      {stats.activeCount.toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-[6px] border border-[var(--border-line)] bg-[var(--bg-page)]/65 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-ea-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.statsTotalVisitsLabel}
                      </span>
                      <Users className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    </div>
                    <p
                      data-testid="stats-total-visits"
                      className="font-ea-display mt-2 text-3xl font-black tracking-tight text-[var(--text-ink)] tabular-nums"
                    >
                      {stats.totalVisits.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* 84-Day (12-Week) GitHub-style Daily Activity Grid */}
                <div className="rounded-[6px] border border-[var(--border-line)] bg-[var(--bg-page)]/65 p-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      <span className="font-ea-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        {copy.statsActivityLabel}
                      </span>
                    </div>
                    <span className="font-ea-mono text-[10px] text-[var(--text-muted)]">
                      {copy.statsActivityWindowLabel}
                    </span>
                  </div>

                  <div
                    data-testid="stats-heatmap-grid"
                    className="mt-4 overflow-x-auto pb-1"
                  >
                    <div className="inline-grid grid-flow-col gap-1.5">
                      {heatmapWeeks.map((week, wIdx) => (
                        <div key={`wk-${wIdx}`} className="grid grid-rows-7 gap-1.5">
                          {week.map((cell) => (
                            <span
                              key={cell.date}
                              title={`${cell.date}: ${cell.count}`}
                              aria-label={`${cell.date}: ${cell.count}`}
                              className={`h-3.5 w-3.5 rounded-[3px] transition-colors ${HEATMAP_LEVEL_CLASSES[cell.level]}`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)]/80 pt-3">
                    <div className="flex items-center gap-1.5 font-ea-mono text-[10px] text-[var(--text-muted)]">
                      <span>{copy.statsLessLabel}</span>
                      {([0, 1, 2, 3, 4] as const).map((lvl) => (
                        <span
                          key={lvl}
                          aria-hidden="true"
                          className={`inline-block h-3 w-3 rounded-[2px] ${HEATMAP_LEVEL_CLASSES[lvl]}`}
                        />
                      ))}
                      <span>{copy.statsMoreLabel}</span>
                    </div>

                    {/* Aggregate Locations (rendered strictly from real DB aggregate rows if any) */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <Globe2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      {stats.locations.length > 0 ? (
                        stats.locations.slice(0, 4).map((loc) => (
                          <span
                            key={`${loc.country}-${loc.city}`}
                            className="font-ea-mono rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-ink)] tabular-nums"
                          >
                            {loc.city ? `${loc.city}, ${loc.country}` : loc.country} ({loc.count})
                          </span>
                        ))
                      ) : (
                        <span className="font-ea-mono text-[10px]">
                          {copy.statsNoLocationsLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}

import { useEffect, useState } from 'react';

// A single fixed timezone for the portfolio's identity: Yogyakarta (WIB).
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

export function portfolioYear(now = Date.now()): number {
  return new Date(now + WIB_OFFSET_MS).getUTCFullYear();
}

export function nextPortfolioYearDelay(now = Date.now()): number {
  const midnightWib = Date.UTC(portfolioYear(now) + 1, 0, 1) - WIB_OFFSET_MS;
  return Math.max(0, midnightWib - now);
}

export function usePortfolioYear(): number {
  const [year, setYear] = useState(() => portfolioYear());
  useEffect(() => {
    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      setYear(portfolioYear(now));
      // Avoid a >24-day browser timer and correct for system-clock changes.
      timer = window.setTimeout(refresh, Math.min(HOUR_MS, nextPortfolioYearDelay(now) + 25));
    };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return year;
}

const DAY_MS = 24 * HOUR_MS;

export function portfolioTomorrowLabel(locale: string, now = Date.now(), month: 'short' | 'long' = 'long'): string {
  return new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', day: 'numeric', month, year: 'numeric' })
    .format(new Date(now + DAY_MS));
}

export function usePortfolioTomorrow(locale: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const local = current + WIB_OFFSET_MS;
      timer = window.setTimeout(refresh, DAY_MS - (local % DAY_MS) + 25);
    };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return { label: portfolioTomorrowLabel(locale, now), stamp: portfolioTomorrowLabel(locale, now, 'short') };
}

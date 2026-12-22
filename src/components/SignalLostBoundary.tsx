import * as React from 'react';
import PhosphorCrt404 from '@/src/components/ui/phosphor-crt-404';
import type { SupportedLanguage } from '@/src/utils/portfolio';

export interface SignalLostCopy {
  eyebrow404: string;
  messages404: string[];
  eyebrowOffline: string;
  messagesOffline: string[];
  eyebrowError: string;
  messagesError: string[];
  homeLabel: string;
  retryLabel: string;
  hint: string;
  dismissLabel: string;
}

// Bitmap font supports uppercase ASCII cleanly
export function getSignalLostCopy(language: SupportedLanguage): SignalLostCopy {
  if (language === 'id') {
    return {
      eyebrow404: 'HALAMAN HILANG',
      messages404: [
        'SINYAL HILANG',
        'RUTE TIDAK DITEMUKAN',
        'GANTI CHANNEL LAIN',
        'KEMBALI KE BERANDA',
      ],
      eyebrowOffline: 'KONEKSI TERPUTUS',
      messagesOffline: [
        'SINYAL HILANG',
        'CEK KONEKSI INTERNET',
        'MENCOBA SAMBUNG ULANG',
        'KLIK UNTUK RECONNECT',
      ],
      eyebrowError: 'GANGGUAN SISTEM',
      messagesError: [
        'SIGNAL ERROR',
        'MODUL TERHENTI',
        'KLIK UNTUK MUAT ULANG',
        'KEMBALI KE BERANDA',
      ],
      homeLabel: 'KEMBALI',
      retryLabel: 'COBA LAGI',
      hint: 'Klik layar untuk ganti channel',
      dismissLabel: 'Tutup',
    };
  }

  return {
    eyebrow404: 'PAGE NOT FOUND',
    messages404: [
      'SIGNAL LOST',
      'ROUTE NOT FOUND',
      'TRY ANOTHER CHANNEL',
      'OR HEAD BACK HOME',
    ],
    eyebrowOffline: 'CONNECTION LOST',
    messagesOffline: [
      'SIGNAL LOST',
      'NO NETWORK DETECTED',
      'CHECK YOUR LINK',
      'CLICK TO RECONNECT',
    ],
    eyebrowError: 'SYSTEM FAULT',
    messagesError: [
      'SIGNAL ERROR',
      'MODULE INTERRUPTED',
      'RETRY CONNECTION',
      'OR HEAD BACK HOME',
    ],
    homeLabel: 'TAKE ME HOME',
    retryLabel: 'RECONNECT',
    hint: 'Click the screen to change the channel',
    dismissLabel: 'Dismiss',
  };
}

// Old tabs may still reference a fingerprinted module removed by a new deploy.
// Recover once per minute without losing the current book URL or chapter.
// If storage or networking is unavailable, keep the regular error screen usable.
const MODULE_RELOAD_KEY = 'daffa_module_reload_at';
const MODULE_RELOAD_INTERVAL = 60_000;
let moduleReloadPending = false;

function retryStaleModule(): boolean {
  if (typeof window === 'undefined' || !window.navigator.onLine) return false;
  if (moduleReloadPending) return true;
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(MODULE_RELOAD_KEY) || 0);
    if (last > 0 && now - last < MODULE_RELOAD_INTERVAL) return false;
    window.sessionStorage.setItem(MODULE_RELOAD_KEY, String(now));
  } catch {
    // Without session storage we cannot safely prevent a reload loop.
    return false;
  }
  moduleReloadPending = true;
  window.location.reload();
  return true;
}

function isModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|loading (?:css )?chunk .* failed|unable to preload css|failed to load module script/i.test(message);
}

// Vite dispatches this event for failed lazy chunk and stylesheet requests.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    if (retryStaleModule()) event.preventDefault();
  });
}

interface ErrorBoundaryState {
  hasError: boolean;
  moduleLoadError: boolean;
}

export class SignalLostErrorBoundary extends React.Component<
  { children: React.ReactNode; phosphor?: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, moduleLoadError: false };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { hasError: true, moduleLoadError: isModuleLoadError(error) };
  }

  componentDidCatch(error: Error) {
    if (isModuleLoadError(error)) retryStaleModule();
  }

  render() {
    if (this.state.hasError) {
      return (
        <PhosphorCrt404
          code="ERROR"
          eyebrow="SYSTEM FAULT"
          messages={['SIGNAL ERROR', 'MODULE INTERRUPTED', 'RELOAD INTERFACE', 'RETURN TO BASE']}
          homeLabel={this.state.moduleLoadError ? "RELOAD PAGE" : "TAKE ME HOME"}
          homeHref={this.state.moduleLoadError && typeof window !== "undefined" ? window.location.href : "/"}
          phosphor={this.props.phosphor || '#3b82f6'}
          brand="ZAIN TELEMETRY"
          onHome={(e) => {
            e.preventDefault();
            if (typeof window !== 'undefined') {
              if (this.state.moduleLoadError) window.location.reload();
              else window.location.href = '/';
            }
          }}
        />
      );
    }
    return this.props.children;
  }
}

import { ensureWritableFetch } from '@/src/utils/browserCompat';
ensureWritableFetch(
  window as unknown as Record<string, unknown>,
  typeof Window !== 'undefined' ? (Window.prototype as unknown as Record<string, unknown>) : undefined
);

import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Maximize2, Minimize2 } from 'lucide-react';
import { PreferencesProvider, useLocale } from '@/src/context/PreferencesContext';
import App from './App.tsx';
import './index.css';

function FullscreenControl() {
  const { language } = useLocale();
  const [active, setActive] = useState(() => Boolean(document.fullscreenElement));
  const [error, setError] = useState(false);
  const supported = typeof document.documentElement.requestFullscreen === 'function' && document.fullscreenEnabled;
  const captured = /[?&]capture=1/.test(window.location.search);
  const Indonesian = String(language).toLowerCase() === 'id';
  const label = active ? (Indonesian ? 'Keluar layar penuh' : 'Exit fullscreen') : (Indonesian ? 'Layar penuh' : 'Fullscreen');

  useEffect(() => {
    const sync = () => { setActive(Boolean(document.fullscreenElement)); setError(false); };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  if (!supported || captured) return null;
  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setError(false);
    } catch {
      setError(true);
    }
  };
  return (
    <div className="fixed bottom-4 left-4 z-[100] print:hidden">
      <button type="button" data-testid="site-fullscreen-toggle" aria-pressed={active} aria-label={label} title={label + ' (Esc)'} onClick={() => { void toggle(); }}
        className="flex items-center gap-2 rounded-full border border-[var(--border-line)] bg-[var(--bg-page)] px-3.5 py-2 text-xs font-semibold text-[var(--text-ink)] shadow-sm transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        {active ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
        <span className="hidden sm:inline">{label}</span>
      </button>
      {error && <p role="status" className="mt-1 max-w-[200px] rounded-md bg-[var(--bg-page)] p-2 text-xs text-[var(--text-ink)]">{Indonesian ? 'Layar penuh belum tersedia. Coba F11.' : 'Fullscreen unavailable. Try F11.'}</p>}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <PreferencesProvider>
    <App />
    <FullscreenControl />
  </PreferencesProvider>
);

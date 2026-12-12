import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode
} from 'react';
import {
  TRANSLATIONS,
  type PortfolioTranslations,
  type SupportedLanguage
} from '@/src/data/translations';
import { resolveLanguage } from '@/src/utils/portfolio';

export type ThemeMode = 'light' | 'dark';

interface PreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: (e?: MouseEvent<HTMLElement>) => void;
  setTheme: (next: ThemeMode) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: PortfolioTranslations;
}

const THEME_STORAGE_KEY = 'daffa_portfolio_theme';
const LANG_STORAGE_KEY = 'daffa_portfolio_lang';

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function readInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return resolveLanguage(saved ?? undefined);
  } catch {
    return 'en';
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);
  const [language, setLanguageState] = useState<SupportedLanguage>(readInitialLanguage);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(
    (e?: MouseEvent<HTMLElement>) => {
      const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
      const root = document.documentElement;

      // Origin coordinates for radial circular Day/Night clip-path reveal
      const x = e ? `${Math.round(e.clientX)}px` : '90%';
      const y = e ? `${Math.round(e.clientY)}px` : '36px';
      root.style.setProperty('--theme-x', x);
      root.style.setProperty('--theme-y', y);

      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };

      if (!reduceMotion && typeof docWithVT.startViewTransition === 'function') {
        docWithVT.startViewTransition(() => {
          root.dataset.theme = next;
          root.classList.toggle('dark', next === 'dark');
          root.classList.toggle('light', next === 'light');
          setThemeState(next);
        });
      } else {
        setThemeState(next);
      }
    },
    [theme]
  );

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(resolveLanguage(lang));
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        language,
        setLanguage,
        t: TRANSLATIONS[language]
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}

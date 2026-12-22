import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
import {
  resolveSystemPreferredTheme,
  runLocalThemeRipple,
} from '@/src/utils/themeTransition';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: (e?: MouseEvent<HTMLElement>) => void;
  setTheme: (next: ThemeMode) => void;
}

interface LocaleContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: PortfolioTranslations;
}

interface PreferencesContextValue extends ThemeContextValue, LocaleContextValue {}

const THEME_STORAGE_KEY = 'daffa_portfolio_theme';
const LANG_STORAGE_KEY = 'daffa_portfolio_lang';

const ThemeContext = createContext<ThemeContextValue | null>(null);
const LocaleContext = createContext<LocaleContextValue | null>(null);

function applyRootTheme(next: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root.dataset.theme !== next) {
    root.dataset.theme = next;
  }
  const isDark = next === 'dark';
  if (root.classList.contains('dark') !== isDark) {
    root.classList.toggle('dark', isDark);
  }
  if (root.classList.contains('light') === isDark) {
    root.classList.toggle('light', !isDark);
  }
  if (root.style.colorScheme !== next) {
    root.style.colorScheme = next;
  }
}

function persistTheme(next: ThemeMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
}

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  if (typeof document !== 'undefined') {
    const docTheme = document.documentElement.dataset.theme;
    if (docTheme === 'dark' || docTheme === 'light') return docTheme;
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return resolveSystemPreferredTheme();
}

function readInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  if(window.self!==window.top && new URLSearchParams(window.location.search).get('studioPreview')==='1')return resolveLanguage(new URLSearchParams(window.location.search).get('lang')||undefined);
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return resolveLanguage(saved ?? undefined);
  } catch {
    return 'en';
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const managed=usePortfolioManagement();
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);
  const [language, setLanguageState] = useState<SupportedLanguage>(readInitialLanguage);

  useEffect(() => {
    applyRootTheme(theme);
    const id = window.setTimeout(() => persistTheme(theme), 0);
    return () => window.clearTimeout(id);
  }, [theme]);

  useEffect(()=>{managed.setLanguage(language);},[language,managed.setLanguage]);
  useEffect(() => {
    document.documentElement.lang = language;
    if(window.self!==window.top && new URLSearchParams(window.location.search).get('studioPreview')==='1')return;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const setTheme = useCallback((next: ThemeMode) => {
    applyRootTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback((e?: MouseEvent<HTMLElement>) => {
    const isCurrentlyDark =
      typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark';
    const next: ThemeMode = isCurrentlyDark ? 'light' : 'dark';
    runLocalThemeRipple({
      event: e,
      nextTheme: next,
      applyTheme: () => {
        applyRootTheme(next);
        setThemeState(next);
      },
    });
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(resolveLanguage(lang));
  }, []);

  const themeValue = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggleTheme,
      setTheme,
    }),
    [theme, toggleTheme, setTheme]
  );

  const localeValue = useMemo<LocaleContextValue>(
    () => ({
      language,
      setLanguage,
      t: managed.translate(language,TRANSLATIONS[language]),
    }),
    [language, setLanguage,managed.translate]
  );

  return (
    <LocaleContext.Provider value={localeValue}>
      <ThemeContext.Provider value={themeValue}>{children}</ThemeContext.Provider>
    </LocaleContext.Provider>
  );
}

export function useThemeMode(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeMode must be used within a PreferencesProvider');
  }
  return ctx;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within a PreferencesProvider');
  }
  return ctx;
}

export function usePreferences(): PreferencesContextValue {
  const themeCtx = useThemeMode();
  const localeCtx = useLocale();
  return useMemo(
    () => ({ ...themeCtx, ...localeCtx }),
    [themeCtx, localeCtx]
  );
}

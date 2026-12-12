"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

type LocaleContextValue = {
  locale?: string;
  messages?: Record<string, Record<string, string>>;
};

const LocaleContext = createContext<LocaleContextValue>({});

export function LocaleProvider({
  locale,
  messages,
  children,
}: LocaleContextValue & { children: ReactNode }) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  return { locale: useContext(LocaleContext).locale };
}

export function useMessages<T extends Record<string, string>>(
  namespace: string,
  defaults: T,
  overrides?: Partial<T>,
): (key: keyof T) => string {
  const ctx = useContext(LocaleContext);
  return useMemo(() => {
    const scoped = ctx.messages?.[namespace];
    return (key: keyof T) =>
      overrides?.[key] ?? scoped?.[key as string] ?? defaults[key];
  }, [ctx.messages, namespace, defaults, overrides]);
}

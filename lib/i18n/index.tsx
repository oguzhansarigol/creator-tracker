"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LOCALE, LOCALES, getLocale, isLocale, type Locale } from "./locales";
import type { Messages } from "./types";

export type { Messages } from "./types";
export { LOCALES, type Locale } from "./locales";

const STORAGE_KEY = "creatorTracker.locale";

interface I18nValue {
  locale: Locale;
  /** BCP 47 tag for Intl date / number formatting (keeps the browser's region when it matches) */
  intl: string;
  t: Messages;
  setLocale: (l: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length ? navigator.languages : [navigator.language];
}

/** saved choice → first browser language we support → English */
function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* ignore */
  }
  for (const tag of browserLanguages()) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

/** e.g. locale "en" + browser "en-GB" → "en-GB" (day-month order), otherwise the locale's default tag */
function intlTag(locale: Locale): string {
  const match = browserLanguages().find((tag) => tag.toLowerCase().split("-")[0] === locale && tag.includes("-"));
  return match ?? getLocale(locale).intl;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  // resolved on the client (localStorage / navigator); nothing renders before that, so the
  // first paint is already in the right language
  const [locale, setLocaleState] = useState<Locale | null>(null);

  useEffect(() => {
    setLocaleState(detectLocale());
  }, []);

  useEffect(() => {
    if (locale) document.documentElement.lang = getLocale(locale).intl;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<I18nValue | null>(
    () => (locale ? { locale, intl: intlTag(locale), t: getLocale(locale).messages, setLocale } : null),
    [locale, setLocale],
  );

  if (!value) return null;
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

/** All registered languages, for pickers */
export const LANGUAGE_OPTIONS = LOCALES.map(({ id, name }) => ({ id, name }));

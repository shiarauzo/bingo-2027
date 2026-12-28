"use client";

import { create } from "zustand";
import {
  COPY,
  LANG_KEY,
  type Locale,
  detectLocale,
  readStoredLocale,
} from "@/lib/i18n";

type Store = {
  locale: Locale;
  ready: boolean;
  hydrate: () => void;
  setLocale: (locale: Locale) => void;
};

function persist(locale: Locale) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LANG_KEY, locale);
  document.documentElement.lang = COPY[locale].htmlLang;
}

export function useCopy() {
  const locale = useLocaleStore((s) => s.locale);
  return COPY[locale];
}

export const useLocaleStore = create<Store>((set) => ({
  locale: "en",
  ready: false,
  hydrate: () => {
    const stored = readStoredLocale();
    const locale = stored ?? detectLocale();
    persist(locale);
    set({ locale, ready: true });
  },
  setLocale: (locale) => {
    persist(locale);
    set({ locale });
  },
}));

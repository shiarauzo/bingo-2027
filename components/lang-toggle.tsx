"use client";

import { track } from "@/lib/analytics";
import {
  defaultTitle,
  isDefaultTitle,
  type Locale,
} from "@/lib/i18n";
import { useBoardStore } from "@/store/use-board";
import { useCopy, useLocaleStore } from "@/store/use-locale";

export function LangToggle() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const copy = useCopy();
  const title = useBoardStore((s) => s.title);
  const setTitle = useBoardStore((s) => s.setTitle);

  const pick = (next: Locale) => {
    if (next === locale) return;
    setLocale(next);
    if (isDefaultTitle(title)) setTitle(defaultTitle(next));
    track("lang_changed", { lang: next });
  };

  return (
    <div className="lang-toggle" role="group" aria-label={copy.language}>
      <button
        type="button"
        className={locale === "en" ? "is-on" : ""}
        aria-pressed={locale === "en"}
        onClick={() => pick("en")}
      >
        EN
      </button>
      <button
        type="button"
        className={locale === "es" ? "is-on" : ""}
        aria-pressed={locale === "es"}
        onClick={() => pick("es")}
      >
        ES
      </button>
    </div>
  );
}

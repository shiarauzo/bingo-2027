"use client";

import type { BackgroundState } from "@/lib/backgrounds";
import type { FontId, ThemeId } from "@/lib/board";
import { FONTS, THEMES } from "@/lib/themes";
import { useCopy } from "@/store/use-locale";
import { BackgroundPicker } from "./bg-picker";

type Props = {
  theme: ThemeId;
  font: FontId;
  background: BackgroundState;
  onTheme: (id: ThemeId) => void;
  onFont: (id: FontId) => void;
  onBackground: (next: BackgroundState) => void;
};

export function LookPanel({
  theme,
  font,
  background,
  onTheme,
  onFont,
  onBackground,
}: Props) {
  const copy = useCopy();
  return (
    <div className="look">
      <div className="swatches" role="group" aria-label={copy.theme}>
        {THEMES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`swatch ${theme === item.id ? "is-on" : ""}`}
            aria-label={item.label}
            aria-pressed={theme === item.id}
            style={{ background: item.swatch }}
            onClick={() => onTheme(item.id)}
          />
        ))}
      </div>
      <BackgroundPicker value={background} onChange={onBackground} />
      <div className="fonts" role="group" aria-label={copy.letter}>
        {FONTS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={font === item.id ? "is-on" : ""}
            aria-pressed={font === item.id}
            style={{ fontFamily: `var(${item.cssVar})` }}
            onClick={() => onFont(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

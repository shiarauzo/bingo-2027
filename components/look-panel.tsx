"use client";

import type { BackgroundState } from "@/lib/backgrounds";
import type { FontId, GridSize, ThemeId } from "@/lib/board";
import { FONTS, THEMES } from "@/lib/themes";
import { useCopy } from "@/store/use-locale";
import { BackgroundPicker } from "./bg-picker";
import { GridToggle } from "./grid-toggle";

type Props = {
  theme: ThemeId;
  font: FontId;
  background: BackgroundState;
  grid: GridSize;
  onTheme: (id: ThemeId) => void;
  onFont: (id: FontId) => void;
  onBackground: (next: BackgroundState) => void;
  onGrid: (grid: GridSize) => void;
};

export function LookPanel({
  theme,
  font,
  background,
  grid,
  onTheme,
  onFont,
  onBackground,
  onGrid,
}: Props) {
  const copy = useCopy();
  return (
    <div className="look">
      <div className="look-grid">
        <GridToggle grid={grid} onGrid={onGrid} />
      </div>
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

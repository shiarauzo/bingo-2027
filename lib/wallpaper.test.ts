import { describe, expect, it } from "vitest";
import {
  WALLPAPER_PRESETS,
  fitBoard,
  getPreset,
  wallpaperLayout,
} from "./wallpaper";

describe("wallpaper layout", () => {
  it("fits a 5×5 desktop board with top margin and air around the title", () => {
    const L = wallpaperLayout("desktop");
    expect(L.width).toBe(2560);
    expect(L.height).toBe(1440);
    expect(L.safeTop).toBeGreaterThanOrEqual(140);
    expect(L.boardGap).toBeGreaterThanOrEqual(72);
    const contentW = L.width - L.padX * 2;
    const availableH = L.height - L.safeTop - L.safeBottom;
    const headerH = L.titleSize * 1.42 + 8;
    const box = fitBoard(
      contentW,
      Math.max(120, availableH - headerH - L.boardGap) * L.boardFill,
      5,
      L.gap,
      L.cellAspect,
    );
    const stackH = headerH + L.boardGap + box.height;
    const originY = L.safeTop + Math.max(0, (availableH - stackH) / 2);
    expect(originY).toBeGreaterThanOrEqual(160);
    expect(originY + stackH + L.safeBottom).toBeLessThanOrEqual(L.height + 0.5);
    expect(box.height).toBeLessThan(availableH - headerH - L.boardGap);
  });

  it("makes phone cells taller than they are wide", () => {
    const preset = getPreset("phone");
    const box = fitBoard(preset.width - 96, 1500, 5, 12, 0.72);
    expect(box.cellH).toBeGreaterThan(box.cellW);
    expect(box.cellW / box.cellH).toBeCloseTo(0.72, 2);
  });

  it("keeps every preset listed", () => {
    expect(WALLPAPER_PRESETS.map((p) => p.id)).toEqual([
      "phone",
      "desktop",
      "square",
      "story",
    ]);
  });
});

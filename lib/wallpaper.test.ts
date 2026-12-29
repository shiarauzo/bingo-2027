import { describe, expect, it } from "vitest";
import { WALLPAPER_PRESETS, fitBoard, getPreset } from "./wallpaper";

describe("wallpaper layout", () => {
  it("fits a 5×5 desktop board inside 2560×1440 with margins", () => {
    const preset = getPreset("desktop");
    expect(preset.width).toBe(2560);
    expect(preset.height).toBe(1440);
    const padX = 120;
    const safeTop = 72;
    const safeBottom = 96;
    const titleSize = 104;
    const headerH = titleSize * 1.42 + 24;
    const titleGap = Math.round(titleSize * 0.3);
    const contentW = preset.width - padX * 2;
    const availableH = preset.height - safeTop - safeBottom;
    const box = fitBoard(
      contentW,
      availableH - headerH - titleGap,
      5,
      14,
      1,
    );
    expect(box.width).toBeLessThanOrEqual(contentW + 0.01);
    expect(box.height).toBeLessThanOrEqual(availableH - headerH - titleGap + 0.01);
    expect(safeTop + headerH + titleGap + box.height + safeBottom).toBeLessThanOrEqual(
      preset.height + 0.5,
    );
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

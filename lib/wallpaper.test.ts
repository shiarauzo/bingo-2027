import { describe, expect, it } from "vitest";
import { COPY, FREE_CELL_LABEL } from "./i18n";
import {
  CANVAS_MAX_AREA,
  CANVAS_MAX_DIM,
  WALLPAPER_PRESETS,
  canvasExportScale,
  fitBoard,
  getPreset,
  wallpaperComposition,
  wallpaperExportSize,
  wallpaperFilename,
  wallpaperLayout,
} from "./wallpaper";

describe("wallpaper layout", () => {
  it("fits a 5×5 desktop board with air around the title", () => {
    const L = wallpaperLayout("desktop");
    expect(L.width).toBe(2560);
    expect(L.height).toBe(1440);
    expect(L.safeTop).toBe(L.safeBottom);
    expect(L.boardGap).toBeGreaterThanOrEqual(72);
    const packed = wallpaperComposition("desktop", 5, false);
    expect(packed.originY).toBeGreaterThanOrEqual(L.safeTop);
    expect(packed.originY + packed.stackH + L.safeBottom).toBeLessThanOrEqual(
      L.height + 0.5,
    );
    expect(packed.boardBox.height).toBeLessThan(
      packed.availableH - packed.head - L.boardGap,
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

  it("names the PNG like a wallpaper, in English and Spanish", () => {
    expect(wallpaperFilename("phone", "en")).toBe("bingo-2027-wallpaper.png");
    expect(wallpaperFilename("phone", "es")).toBe("bingo-2027-fondo.png");
    expect(wallpaperFilename("desktop", "en")).toBe(
      "bingo-2027-desktop-wallpaper.png",
    );
    expect(wallpaperFilename("desktop", "es")).toBe(
      "bingo-2027-fondo-escritorio.png",
    );
    expect(getPreset("phone").filename).toBe("bingo-2027-wallpaper.png");
  });

  it("equalizes insets without shrinking the phone board area", () => {
    const phone = wallpaperLayout("phone");
    const story = wallpaperLayout("story");
    const desktop = wallpaperLayout("desktop");
    expect(phone.safeTop).toBe(phone.safeBottom);
    expect(phone.safeTop + phone.safeBottom).toBe(730);
    expect(story.safeTop + story.safeBottom).toBe(380);
    expect(desktop.safeTop + desktop.safeBottom).toBe(276);
  });

  it.each([
    ["phone", 5, false],
    ["phone", 5, true],
    ["phone", 4, false],
    ["phone", 4, true],
    ["desktop", 5, false],
    ["desktop", 5, true],
    ["story", 5, false],
    ["square", 5, true],
  ] as const)(
    "vertically centers %s %i-grid name=%s",
    (preset, grid, hasName) => {
      const packed = wallpaperComposition(preset, grid, hasName);
      expect(Math.abs(packed.top - packed.bottom)).toBeLessThan(1);
      expect(packed.top).toBeGreaterThanOrEqual(packed.L.safeTop - 0.5);
      expect(packed.bottom).toBeGreaterThanOrEqual(packed.L.safeBottom - 0.5);
      const watermark = Math.max(22, packed.preset.height * 0.024);
      expect(packed.bottom).toBeGreaterThan(watermark + 24);
    },
  );
});

describe("free cell", () => {
  it("labels the 5×5 center 2027 in every locale", () => {
    expect(FREE_CELL_LABEL).toBe("2027");
    expect(COPY.en.free).toBe("2027");
    expect(COPY.es.free).toBe("2027");
  });
});

describe("wallpaper export scale", () => {
  it("renders above native phone pixels without passing the iOS canvas cap", () => {
    const phone = wallpaperExportSize("phone");
    expect(phone.width).toBeGreaterThan(1179);
    expect(phone.height).toBeGreaterThan(2556);
    expect(phone.width).toBeLessThanOrEqual(CANVAS_MAX_DIM);
    expect(phone.height).toBeLessThanOrEqual(CANVAS_MAX_DIM);
    expect(phone.width * phone.height).toBeLessThanOrEqual(CANVAS_MAX_AREA);
    expect(phone.width / phone.height).toBeCloseTo(1179 / 2556, 3);
  });

  it("keeps every preset inside the canvas cap", () => {
    for (const preset of WALLPAPER_PRESETS) {
      const out = wallpaperExportSize(preset.id);
      expect(out.width).toBeGreaterThanOrEqual(preset.width);
      expect(out.height).toBeGreaterThanOrEqual(preset.height);
      expect(out.width).toBeLessThanOrEqual(CANVAS_MAX_DIM);
      expect(out.height).toBeLessThanOrEqual(CANVAS_MAX_DIM);
      expect(out.width * out.height).toBeLessThanOrEqual(CANVAS_MAX_AREA);
      expect(canvasExportScale(preset.width, preset.height)).toBeGreaterThanOrEqual(
        1,
      );
    }
  });
});

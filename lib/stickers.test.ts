import { describe, expect, it } from "vitest";
import {
  PACKS,
  STICKER_CUT_RADIUS,
  STICKERS,
  clampScale,
  spawnPoint,
  stickersIn,
  stickerSvg,
} from "./stickers";

describe("sticker packs", () => {
  it("offers Groovy and Kawaii packs", () => {
    expect(PACKS).toEqual(["groovy", "kawaii"]);
    expect(stickersIn("groovy").length).toBeGreaterThanOrEqual(6);
    expect(stickersIn("groovy").length).toBeLessThanOrEqual(8);
    expect(stickersIn("kawaii").length).toBeGreaterThanOrEqual(5);
    expect(stickersIn("kawaii").length).toBeLessThanOrEqual(8);
    expect(STICKERS).toHaveLength(
      stickersIn("groovy").length + stickersIn("kawaii").length,
    );
    expect(STICKERS.map((item) => item.id)).not.toContain("gkind");
    expect(STICKERS.map((item) => item.id)).toEqual(
      expect.arrayContaining(["grainbow", "kfly", "kbee", "klady"]),
    );
  });

  it("draws a kiss-cut halo from each sticker's own alpha", () => {
    for (const item of STICKERS) {
      const svg = stickerSvg(item.id);
      expect(svg).toContain("feMorphology");
      expect(svg).toContain('operator="dilate"');
      expect(svg).toContain('flood-color="#ffffff"');
    }
    expect(STICKER_CUT_RADIUS).toBeGreaterThanOrEqual(3.5);
    expect(STICKER_CUT_RADIUS).toBeLessThanOrEqual(6);
  });

  it("clamps sticker scale between 0.5 and 2.5", () => {
    expect(clampScale(0.2)).toBe(0.5);
    expect(clampScale(4)).toBe(2.5);
    expect(clampScale(1.2)).toBe(1.2);
    expect(clampScale(Number.NaN)).toBe(1);
  });

  it("spawns desktop stickers in the side gutters", () => {
    for (let i = 0; i < 80; i++) {
      const point = spawnPoint("desktop");
      expect(point.x < 0.14 || point.x > 0.86).toBe(true);
      expect(point.y).toBeGreaterThanOrEqual(0.28);
      expect(point.y).toBeLessThanOrEqual(0.76);
    }
  });

  it("spawns phone stickers in the sky or the footer", () => {
    for (let i = 0; i < 80; i++) {
      const point = spawnPoint("phone");
      expect(point.y < 0.12 || point.y > 0.85).toBe(true);
      expect(point.y).toBeGreaterThanOrEqual(0.045);
      expect(point.y).toBeLessThanOrEqual(0.93);
    }
  });
});

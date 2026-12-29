import { describe, expect, it } from "vitest";
import {
  PACKS,
  STICKERS,
  clampScale,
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
  });

  it("draws a white die-cut on every sticker", () => {
    for (const item of STICKERS) {
      expect(stickerSvg(item.id)).toContain("#fff");
    }
  });

  it("clamps sticker scale between 0.5 and 2.5", () => {
    expect(clampScale(0.2)).toBe(0.5);
    expect(clampScale(4)).toBe(2.5);
    expect(clampScale(1.2)).toBe(1.2);
    expect(clampScale(Number.NaN)).toBe(1);
  });
});

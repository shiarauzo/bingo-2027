import { describe, expect, it } from "vitest";
import { PACKS, STICKERS, stickersIn, stickerSvg } from "./stickers";

describe("sticker packs", () => {
  it("offers Groovy, Pixel 3D, and Kawaii packs", () => {
    expect(PACKS).toEqual(["groovy", "pixel", "kawaii"]);
    expect(stickersIn("groovy").length).toBeGreaterThanOrEqual(6);
    expect(stickersIn("groovy").length).toBeLessThanOrEqual(8);
    expect(stickersIn("pixel").length).toBeGreaterThanOrEqual(5);
    expect(stickersIn("pixel").length).toBeLessThanOrEqual(6);
    expect(stickersIn("kawaii").length).toBeGreaterThanOrEqual(5);
    expect(stickersIn("kawaii").length).toBeLessThanOrEqual(8);
    expect(STICKERS).toHaveLength(
      stickersIn("groovy").length +
        stickersIn("pixel").length +
        stickersIn("kawaii").length,
    );
  });

  it("draws a white die-cut on every sticker", () => {
    for (const item of STICKERS) {
      expect(stickerSvg(item.id)).toContain("#fff");
    }
  });
});

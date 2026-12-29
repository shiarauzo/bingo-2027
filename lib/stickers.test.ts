import { describe, expect, it } from "vitest";
import { PACKS, STICKERS, stickersIn, stickerSvg } from "./stickers";

describe("sticker packs", () => {
  it("offers three packs of original die-cut stickers", () => {
    expect(PACKS).toEqual(["kawaii", "tech", "retro"]);
    for (const pack of PACKS) {
      const items = stickersIn(pack);
      expect(items.length).toBeGreaterThanOrEqual(4);
      expect(items.length).toBeLessThanOrEqual(5);
    }
    expect(STICKERS).toHaveLength(15);
  });

  it("draws a white die-cut on every sticker", () => {
    for (const item of STICKERS) {
      expect(stickerSvg(item.id)).toContain('stroke="#fff"');
    }
  });
});

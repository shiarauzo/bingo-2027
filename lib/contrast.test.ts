import { describe, expect, it } from "vitest";
import { pickerItems, type BackgroundState } from "./backgrounds";
import { chromeForBackground, contrastRatio, textOn } from "./contrast";
import { THEMES } from "./themes";

describe("contrast", () => {
  it("keeps WCAG AA for every background × board color", () => {
    for (const item of pickerItems()) {
      const bg: BackgroundState = { kind: item.kind, id: item.id };
      const chrome = chromeForBackground(bg);
      const tag = `${item.kind}:${item.id}`;
      expect(contrastRatio(chrome.text, chrome.bg), `${tag} text`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(chrome.muted, chrome.bg), `${tag} muted`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(chrome.line, chrome.bg), `${tag} line`).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(chrome.cellText, chrome.cell), `${tag} cell`).toBeGreaterThanOrEqual(4.5);
      for (const theme of THEMES) {
        expect(
          contrastRatio(theme.done, theme.doneText),
          `${tag} ${theme.id} mark`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(theme.free, textOn(theme.free)),
          `${tag} ${theme.id} free`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

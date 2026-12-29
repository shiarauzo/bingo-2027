import {
  type BackgroundState,
  type Ink,
  luminance,
  parseHex,
  resolveBackground,
} from "./backgrounds";

export const INK = "#1A1A1A";
export const PAPER = "#F4EFE6";

export function contrastRatio(a: string, b: string): number {
  const light = luminance(a) + 0.05;
  const dark = luminance(b) + 0.05;
  return light > dark ? light / dark : dark / light;
}

export function mixHex(a: string, b: string, t: number): string {
  const from = parseHex(a);
  const to = parseHex(b);
  if (!from || !to) return a;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const ch = (i: number) =>
    clamp(from[i]! * (1 - t) + to[i]! * t)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

export function overlayHex(base: string, paint: string, alpha: number): string {
  return mixHex(base, paint, alpha);
}

export function textOn(bg: string): string {
  const dark = contrastRatio(bg, INK);
  const light = contrastRatio(bg, PAPER);
  return dark >= 4.5 || dark >= light ? INK : PAPER;
}

export function fadeOn(
  bg: string,
  fg: string,
  minRatio: number,
  maxMix = 0.5,
): string {
  let best = fg;
  for (let t = 0; t <= maxMix + 0.001; t += 0.02) {
    const next = mixHex(fg, bg, t);
    if (contrastRatio(next, bg) >= minRatio) best = next;
    else break;
  }
  return best;
}

export type Chrome = {
  ink: Ink;
  glass: boolean;
  text: string;
  muted: string;
  line: string;
  surface: string;
  bg: string;
  cell: string;
  cellText: string;
};

export function sceneColor(bg: BackgroundState): string {
  const resolved = resolveBackground(bg);
  return (
    resolved.color ??
    resolved.fluid?.base ??
    resolved.gradient?.base ??
    "#F4EFE6"
  );
}

export function chromeForBackground(bg: BackgroundState): Chrome {
  const resolved = resolveBackground(bg);
  const bgColor = sceneColor(bg);
  const ink: Ink = luminance(bgColor) > 0.42 ? "dark" : "light";
  const text = ink === "dark" ? INK : PAPER;
  const muted = fadeOn(bgColor, text, 4.5, 0.42);
  const line = fadeOn(bgColor, text, 3, 0.72);
  const surface = ink === "dark" ? "#FFFBF4" : "#1B1A17";
  const cell = resolved.glass
    ? overlayHex(bgColor, "#FFFFFF", ink === "light" ? 0.18 : 0.84)
    : overlayHex(bgColor, surface, 0.88);
  const cellText = textOn(cell);
  return {
    ink,
    glass: resolved.glass,
    text,
    muted,
    line,
    surface,
    bg: bgColor,
    cell,
    cellText,
  };
}

export function chromeVars(chrome: Chrome): Record<string, string> {
  return {
    "--text": chrome.text,
    "--muted": chrome.muted,
    "--line": chrome.line,
    "--surface": chrome.surface,
    "--bg": chrome.bg,
    "--cell": chrome.cell,
    "--cell-text": chrome.cellText,
  };
}

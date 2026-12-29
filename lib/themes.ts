import type { FontId, ThemeId } from "./board";
import { INK, textOn } from "./contrast";

export { contrastRatio } from "./contrast";

export type Theme = {
  id: ThemeId;
  label: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  line: string;
  done: string;
  doneText: string;
  free: string;
  freeText: string;
  swatch: string;
};

export const MARK_INK = INK;

export function markTextOn(color: string): string {
  return textOn(color);
}

function boardColor(
  id: ThemeId,
  label: string,
  color: string,
): Theme {
  const doneText = markTextOn(color);
  return {
    id,
    label,
    swatch: color,
    done: color,
    doneText,
    bg: "#F4EFE6",
    surface: "#FFFBF4",
    text: INK,
    muted: "#6F685E",
    accent: color,
    line: "#E4D9C8",
    free: color,
    freeText: doneText,
  };
}

export const THEMES: Theme[] = [
  boardColor("papel", "Tinta", "#1A1A1A"),
  boardColor("noche", "Sol", "#D4A441"),
  boardColor("pastel", "Rosa", "#E07A9A"),
  boardColor("y2k", "Fucsia", "#FF4D9D"),
  boardColor("lima", "Lima", "#B6FF3B"),
  boardColor("oceano", "Arena", "#E4C49A"),
];

export const FONTS: {
  id: FontId;
  label: string;
  family: string;
  cssVar: string;
}[] = [
  {
    id: "bricolage",
    label: "Bricolage",
    family: "Bricolage Grotesque",
    cssVar: "--font-bricolage",
  },
  {
    id: "clara",
    label: "Clara",
    family: "Inter",
    cssVar: "--font-clara",
  },
  {
    id: "jakarta",
    label: "Jakarta",
    family: "Plus Jakarta Sans",
    cssVar: "--font-jakarta",
  },
  {
    id: "grotesk",
    label: "Grotesk",
    family: "Space Grotesk",
    cssVar: "--font-grotesk",
  },
  {
    id: "mono",
    label: "Mono",
    family: "JetBrains Mono",
    cssVar: "--font-mono",
  },
];

export function getTheme(id: ThemeId): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function getFont(id: FontId) {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

export function themeVars(theme: Theme): Record<string, string> {
  return {
    "--done": theme.done,
    "--done-text": theme.doneText,
  };
}

import type { FontId, ThemeId } from "./board";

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

export const THEMES: Theme[] = [
  {
    id: "papel",
    label: "Papel",
    bg: "#F4EFE6",
    surface: "#FFFBF4",
    text: "#1C1916",
    muted: "#6F685E",
    accent: "#C45C26",
    line: "#E4D9C8",
    done: "#1C1916",
    doneText: "#F4EFE6",
    free: "#C45C26",
    freeText: "#FFFBF4",
    swatch: "#C45C26",
  },
  {
    id: "noche",
    label: "Noche",
    bg: "#11100E",
    surface: "#1B1A17",
    text: "#F2EDE4",
    muted: "#9A9386",
    accent: "#E0C36A",
    line: "#2C2A25",
    done: "#E0C36A",
    doneText: "#16140F",
    free: "#E0C36A",
    freeText: "#16140F",
    swatch: "#E0C36A",
  },
  {
    id: "pastel",
    label: "Pastel",
    bg: "#F6F0F2",
    surface: "#FFFBFC",
    text: "#3A2C31",
    muted: "#8A7178",
    accent: "#C86B8A",
    line: "#EBD7DD",
    done: "#3A2C31",
    doneText: "#FFFBFC",
    free: "#C86B8A",
    freeText: "#FFFBFC",
    swatch: "#C86B8A",
  },
  {
    id: "y2k",
    label: "Y2K",
    bg: "#12061F",
    surface: "#1C0A32",
    text: "#F6F1FF",
    muted: "#B5A3D4",
    accent: "#FF4D9D",
    line: "#3A1860",
    done: "#5CFFF5",
    doneText: "#12061F",
    free: "#FF4D9D",
    freeText: "#FFF5FB",
    swatch: "#FF4D9D",
  },
  {
    id: "lima",
    label: "Lima",
    bg: "#F3F3EE",
    surface: "#FFFFFF",
    text: "#111111",
    muted: "#5C5C5C",
    accent: "#B6FF3B",
    line: "#E4E4DC",
    done: "#111111",
    doneText: "#B6FF3B",
    free: "#111111",
    freeText: "#B6FF3B",
    swatch: "#B6FF3B",
  },
  {
    id: "oceano",
    label: "Océano",
    bg: "#0E1A21",
    surface: "#15242C",
    text: "#E7F0F3",
    muted: "#8AA0A9",
    accent: "#E4C49A",
    line: "#24343C",
    done: "#E4C49A",
    doneText: "#0E1A21",
    free: "#E4C49A",
    freeText: "#0E1A21",
    swatch: "#E4C49A",
  },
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
    "--bg": theme.bg,
    "--surface": theme.surface,
    "--text": theme.text,
    "--muted": theme.muted,
    "--accent": theme.accent,
    "--line": theme.line,
    "--done": theme.done,
    "--done-text": theme.doneText,
    "--free": theme.free,
    "--free-text": theme.freeText,
  };
}

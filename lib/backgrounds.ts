export type BgKind = "solid" | "gradient" | "fluid";
export type Ink = "dark" | "light";
export type BgGroup = "light" | "dark" | "vivid";

export type BackgroundState = {
  kind: BgKind;
  id: string;
  colors?: string[];
  /** Ignored. Kept so old share links still parse. */
  blur?: number;
};

export type BlobSpec = {
  color: string;
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  amp: number;
};

const HEX = /^#([0-9a-fA-F]{6})$/;

export function defaultBackground(): BackgroundState {
  return { kind: "fluid", id: "rosa" };
}

export function isHex(value: string): boolean {
  return HEX.test(value.trim());
}

export function parseHex(hex: string): [number, number, number] | null {
  const match = hex.trim().match(HEX);
  if (!match) return null;
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex: string, alpha: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return `rgba(0,0,0,${alpha})`;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function luminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0.5;
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function pickInk(colors: string[]): Ink {
  if (!colors.length) return "dark";
  const avg =
    colors.reduce((sum, c) => sum + luminance(c), 0) / colors.length;
  return avg > 0.42 ? "dark" : "light";
}

export type AccentTone = {
  free: string;
  freeText: string;
  accent: string;
};

const CHARCOAL: AccentTone = {
  free: "#1C1916",
  freeText: "#F4EFE6",
  accent: "#3F3A34",
};

const INDIGO: AccentTone = {
  free: "#3D4A72",
  freeText: "#F2F4FF",
  accent: "#7B8CFF",
};

const VIOLET: AccentTone = {
  free: "#6D4DFF",
  freeText: "#F4F0FF",
  accent: "#8B6CFF",
};

const TEAL: AccentTone = {
  free: "#0E7A86",
  freeText: "#E8FFFC",
  accent: "#2EC4C8",
};

const ROSE: AccentTone = {
  free: "#E07A9A",
  freeText: "#FFF8FB",
  accent: "#D47294",
};

const SKY: AccentTone = {
  free: "#5B7FCB",
  freeText: "#F4F8FF",
  accent: "#6B8FD6",
};

const PLUM: AccentTone = {
  free: "#8A6AA8",
  freeText: "#F7F2FF",
  accent: "#9B7BC0",
};

const TERRACOTTA: AccentTone = {
  free: "#D4785A",
  freeText: "#FFF6EE",
  accent: "#E08A6A",
};

const CORAL: AccentTone = {
  free: "#D46A4A",
  freeText: "#FFF6F0",
  accent: "#E07A58",
};

const SLATE: AccentTone = {
  free: "#3A5A72",
  freeText: "#F0F6FA",
  accent: "#4A7A98",
};

export const SOLIDS: {
  id: string;
  label: string;
  color: string;
  ink: Ink;
  group: BgGroup;
}[] = [
  { id: "crema", label: "Crema", color: "#F4EFE6", ink: "dark", group: "light" },
  { id: "tinta", label: "Tinta", color: "#121110", ink: "light", group: "dark" },
  { id: "blush", label: "Blush", color: "#F3D5D8", ink: "dark", group: "light" },
  { id: "salvia", label: "Salvia", color: "#D7E4D4", ink: "dark", group: "light" },
  { id: "arena", label: "Arena", color: "#E8D9C0", ink: "dark", group: "light" },
  { id: "hielo", label: "Hielo", color: "#E4EEF4", ink: "dark", group: "light" },
  { id: "vino", label: "Vino", color: "#4A1C2A", ink: "light", group: "dark" },
  { id: "grafito", label: "Grafito", color: "#1C1F24", ink: "light", group: "dark" },
  { id: "obsidiana", label: "Obsidiana", color: "#050505", ink: "light", group: "dark" },
];

export type GradientPreset = {
  id: string;
  label: string;
  ink: Ink;
  group: BgGroup;
  style: "linear" | "radial" | "mesh";
  base: string;
  css: string;
  angle?: number;
  stops?: { color: string; pos: number }[];
  blobs?: { color: string; x: number; y: number; r: number }[];
};

export const GRADIENTS: GradientPreset[] = [
  {
    id: "rosa-fija",
    label: "Rosa",
    ink: "dark",
    group: "light",
    style: "mesh",
    base: "#FFF5F8",
    css: "radial-gradient(at 18% 22%, #FFD6E8cc, transparent 52%), radial-gradient(at 82% 28%, #F6D8FFcc, transparent 50%), radial-gradient(at 48% 84%, #FFE3D8cc, transparent 52%), #FFF5F8",
    blobs: [
      { color: "#FFD6E8", x: 0.18, y: 0.22, r: 0.55 },
      { color: "#F6D8FF", x: 0.82, y: 0.28, r: 0.5 },
      { color: "#FFE3D8", x: 0.48, y: 0.84, r: 0.52 },
    ],
  },
  {
    id: "celeste-fija",
    label: "Celeste",
    ink: "dark",
    group: "light",
    style: "mesh",
    base: "#EEF8FF",
    css: "radial-gradient(at 20% 18%, #BFE9FFcc, transparent 52%), radial-gradient(at 84% 30%, #D7E3FFcc, transparent 50%), radial-gradient(at 42% 86%, #C7F2FFcc, transparent 52%), #EEF8FF",
    blobs: [
      { color: "#BFE9FF", x: 0.2, y: 0.18, r: 0.55 },
      { color: "#D7E3FF", x: 0.84, y: 0.3, r: 0.5 },
      { color: "#C7F2FF", x: 0.42, y: 0.86, r: 0.52 },
    ],
  },
  {
    id: "lavanda-fija",
    label: "Lavanda",
    ink: "dark",
    group: "light",
    style: "mesh",
    base: "#F7F2FF",
    css: "radial-gradient(at 18% 22%, #E9DDFFcc, transparent 52%), radial-gradient(at 82% 28%, #DDD6FEcc, transparent 50%), radial-gradient(at 48% 84%, #F5E8FFcc, transparent 52%), #F7F2FF",
    blobs: [
      { color: "#E9DDFF", x: 0.18, y: 0.22, r: 0.55 },
      { color: "#DDD6FE", x: 0.82, y: 0.28, r: 0.5 },
      { color: "#F5E8FF", x: 0.48, y: 0.84, r: 0.52 },
    ],
  },
  {
    id: "durazno-fija",
    label: "Durazno",
    ink: "dark",
    group: "light",
    style: "mesh",
    base: "#FFF6EE",
    css: "radial-gradient(at 20% 18%, #FFDCC2cc, transparent 52%), radial-gradient(at 84% 30%, #FFE4B5cc, transparent 50%), radial-gradient(at 42% 86%, #FFD1BAcc, transparent 52%), #FFF6EE",
    blobs: [
      { color: "#FFDCC2", x: 0.2, y: 0.18, r: 0.55 },
      { color: "#FFE4B5", x: 0.84, y: 0.3, r: 0.5 },
      { color: "#FFD1BA", x: 0.42, y: 0.86, r: 0.52 },
    ],
  },
  {
    id: "hora-dorada",
    label: "Hora dorada",
    ink: "dark",
    group: "vivid",
    style: "linear",
    base: "#F6D5A8",
    angle: 135,
    css: "linear-gradient(135deg, #F8E3C0, #E8A87C 55%, #C45C26)",
    stops: [
      { color: "#F8E3C0", pos: 0 },
      { color: "#E8A87C", pos: 0.55 },
      { color: "#C45C26", pos: 1 },
    ],
  },
  {
    id: "atardecer",
    label: "Atardecer",
    ink: "light",
    group: "vivid",
    style: "linear",
    base: "#2B1B4A",
    angle: 160,
    css: "linear-gradient(160deg, #1B1233, #E85D4C 58%, #F4C16E)",
    stops: [
      { color: "#1B1233", pos: 0 },
      { color: "#E85D4C", pos: 0.58 },
      { color: "#F4C16E", pos: 1 },
    ],
  },
  {
    id: "menta",
    label: "Menta",
    ink: "dark",
    group: "light",
    style: "linear",
    base: "#E8F6EE",
    angle: 180,
    css: "linear-gradient(180deg, #F4FBF7, #B8E0D2)",
    stops: [
      { color: "#F4FBF7", pos: 0 },
      { color: "#B8E0D2", pos: 1 },
    ],
  },
  {
    id: "durazno",
    label: "Durazno",
    ink: "dark",
    group: "light",
    style: "linear",
    base: "#FFE8D6",
    angle: 120,
    css: "linear-gradient(120deg, #FFE8D6, #FFC6A8 50%, #E8A0A0)",
    stops: [
      { color: "#FFE8D6", pos: 0 },
      { color: "#FFC6A8", pos: 0.5 },
      { color: "#E8A0A0", pos: 1 },
    ],
  },
  {
    id: "papel-lavado",
    label: "Papel lavado",
    ink: "dark",
    group: "light",
    style: "linear",
    base: "#F7F1E6",
    angle: 200,
    css: "linear-gradient(200deg, #FBF7F0, #EDE4D4)",
    stops: [
      { color: "#FBF7F0", pos: 0 },
      { color: "#EDE4D4", pos: 1 },
    ],
  },
  {
    id: "foco",
    label: "Foco",
    ink: "dark",
    group: "light",
    style: "radial",
    base: "#C9BBA6",
    css: "radial-gradient(circle at 50% 42%, #FFF8EC, #C9BBA6 72%)",
    stops: [
      { color: "#FFF8EC", pos: 0 },
      { color: "#C9BBA6", pos: 1 },
    ],
  },
  {
    id: "luna",
    label: "Luna",
    ink: "light",
    group: "dark",
    style: "radial",
    base: "#0B0D14",
    css: "radial-gradient(circle at 50% 30%, #2A3348, #0B0D14 70%)",
    stops: [
      { color: "#2A3348", pos: 0 },
      { color: "#0B0D14", pos: 1 },
    ],
  },
  {
    id: "aurora-fija",
    label: "Aurora",
    ink: "light",
    group: "vivid",
    style: "mesh",
    base: "#07141C",
    css: "radial-gradient(at 20% 20%, #3DFFB888, transparent 50%), radial-gradient(at 80% 30%, #7A5CFF88, transparent 50%), radial-gradient(at 40% 80%, #FF5AD988, transparent 55%), #07141C",
    blobs: [
      { color: "#3DFFB8", x: 0.2, y: 0.2, r: 0.55 },
      { color: "#7A5CFF", x: 0.8, y: 0.3, r: 0.5 },
      { color: "#FF5AD9", x: 0.4, y: 0.8, r: 0.52 },
    ],
  },
  {
    id: "oceano-fijo",
    label: "Océano",
    ink: "light",
    group: "dark",
    style: "mesh",
    base: "#041820",
    css: "radial-gradient(at 30% 20%, #4FD1C588, transparent 50%), radial-gradient(at 80% 70%, #0B6E8A99, transparent 55%), radial-gradient(at 20% 80%, #1B3A5Faa, transparent 50%), #041820",
    blobs: [
      { color: "#4FD1C5", x: 0.3, y: 0.2, r: 0.5 },
      { color: "#0B6E8A", x: 0.8, y: 0.7, r: 0.55 },
      { color: "#1B3A5F", x: 0.2, y: 0.8, r: 0.48 },
    ],
  },
  {
    id: "cielito",
    label: "Cielito",
    ink: "dark",
    group: "light",
    style: "mesh",
    base: "#EEF3F8",
    css: "radial-gradient(at 15% 20%, #C9DCF5cc, transparent 50%), radial-gradient(at 85% 25%, #F5D5C8cc, transparent 50%), radial-gradient(at 50% 85%, #D9C8F0cc, transparent 50%), #EEF3F8",
    blobs: [
      { color: "#C9DCF5", x: 0.15, y: 0.2, r: 0.5 },
      { color: "#F5D5C8", x: 0.85, y: 0.25, r: 0.48 },
      { color: "#D9C8F0", x: 0.5, y: 0.85, r: 0.5 },
    ],
  },
];

export type FluidPreset = {
  id: string;
  label: string;
  ink: Ink;
  base: string;
  colors: string[];
  blend: GlobalCompositeOperation;
  group: BgGroup;
};

export const FLUIDS: FluidPreset[] = [
  {
    id: "rosa",
    label: "Rosa",
    ink: "dark",
    base: "#FFF5F8",
    colors: ["#FFD6E8", "#F6D8FF", "#FFE3D8", "#FFC2DC"],
    blend: "multiply",
    group: "light",
  },
  {
    id: "celeste",
    label: "Celeste",
    ink: "dark",
    base: "#EEF8FF",
    colors: ["#BFE9FF", "#D7E3FF", "#C7F2FF", "#D4ECFF"],
    blend: "multiply",
    group: "light",
  },
  {
    id: "lavanda",
    label: "Lavanda",
    ink: "dark",
    base: "#F7F2FF",
    colors: ["#E9DDFF", "#F7F2FF", "#DDD6FE", "#F5E8FF"],
    blend: "multiply",
    group: "light",
  },
  {
    id: "durazno",
    label: "Durazno",
    ink: "dark",
    base: "#FFF6EE",
    colors: ["#FFDCC2", "#FFF6EE", "#FFE4B5", "#FFD1BA"],
    blend: "multiply",
    group: "light",
  },
  {
    id: "obsidian",
    label: "Obsidian",
    ink: "light",
    base: "#050506",
    colors: ["#1C1C1F", "#2E2E33", "#0A0A0C", "#3A3A40"],
    blend: "screen",
    group: "dark",
  },
  {
    id: "carbon",
    label: "Carbon",
    ink: "light",
    base: "#0B0C10",
    colors: ["#1A1D24", "#2C313A", "#12141A", "#3D424C"],
    blend: "screen",
    group: "dark",
  },
  {
    id: "navy",
    label: "Midnight Blue Waves",
    ink: "light",
    base: "#061018",
    colors: ["#0A2A4A", "#154A7A", "#071828", "#1A3A6A"],
    blend: "screen",
    group: "dark",
  },
  {
    id: "solar",
    label: "Sunset Coral",
    ink: "light",
    base: "#1A0C10",
    colors: ["#FF6B4A", "#FFB347", "#C45C26", "#FF5E8A"],
    blend: "lighter",
    group: "vivid",
  },
  {
    id: "radiant",
    label: "Radiant Neon Silk",
    ink: "light",
    base: "#0A0618",
    colors: ["#7A5CFF", "#FF5AD9", "#4DE0FF", "#C084FC"],
    blend: "screen",
    group: "vivid",
  },
  {
    id: "emerald",
    label: "Emerald Wave",
    ink: "light",
    base: "#041410",
    colors: ["#059669", "#34D399", "#0E7A86", "#064E3B"],
    blend: "screen",
    group: "vivid",
  },
  {
    id: "aurora",
    label: "Aurora",
    ink: "light",
    base: "#04151C",
    colors: ["#3DFFB8", "#7A5CFF", "#FF5AD9", "#4DE0FF"],
    blend: "screen",
    group: "vivid",
  },
  {
    id: "sunset",
    label: "Sunset",
    ink: "light",
    base: "#2A1020",
    colors: ["#FF6B4A", "#FFB347", "#FF5E8A", "#6B2D6B"],
    blend: "lighter",
    group: "vivid",
  },
  {
    id: "ocean",
    label: "Ocean",
    ink: "light",
    base: "#041820",
    colors: ["#0B6E8A", "#4FD1C5", "#1B3A5F", "#88C0D0"],
    blend: "screen",
    group: "dark",
  },
  {
    id: "peach",
    label: "Peach",
    ink: "dark",
    base: "#FDE8D8",
    colors: ["#FFB38A", "#FFD3C0", "#F5A9B8", "#FFE8A3"],
    blend: "multiply",
    group: "light",
  },
  {
    id: "lavender",
    label: "Lavender",
    ink: "dark",
    base: "#EDE6F7",
    colors: ["#C5B4EA", "#F0C6E0", "#A8C4F5", "#E4D4F5"],
    blend: "multiply",
    group: "light",
  },
  {
    id: "midnight",
    label: "Midnight",
    ink: "light",
    base: "#07070C",
    colors: ["#3D2B8A", "#1A4D8F", "#6B1D5C", "#0E7C7B"],
    blend: "screen",
    group: "dark",
  },
];

const ORIGINS = [
  { x: 0.22, y: 0.28, r: 0.58, speed: 0.11, phase: 0.2, amp: 0.16 },
  { x: 0.78, y: 0.32, r: 0.52, speed: 0.09, phase: 1.4, amp: 0.18 },
  { x: 0.35, y: 0.78, r: 0.56, speed: 0.13, phase: 2.1, amp: 0.14 },
  { x: 0.82, y: 0.72, r: 0.48, speed: 0.08, phase: 3.3, amp: 0.17 },
];

export function blobsForColors(colors: string[]): BlobSpec[] {
  return colors.slice(0, 4).map((color, i) => ({
    color,
    ...ORIGINS[i]!,
  }));
}

export function customFluid(colors: string[]): FluidPreset {
  const clean = colors.filter(isHex).slice(0, 4);
  const ink = pickInk(clean);
  return {
    id: "custom",
    label: "Tuya",
    ink,
    base: ink === "light" ? "#0A0A12" : "#F4EFE6",
    colors: clean.length >= 2 ? clean : ["#FFB38A", "#C5B4EA"],
    blend: ink === "light" ? "screen" : "multiply",
    group: ink === "light" ? "dark" : "light",
  };
}

export type PickerItem = {
  kind: BgKind;
  id: string;
  group: BgGroup;
  label: string;
  css: string;
};

function fluidThumb(item: FluidPreset): string {
  return `radial-gradient(at 30% 28%, ${item.colors[0]}, transparent 55%), radial-gradient(at 78% 72%, ${item.colors[1]}, ${item.base})`;
}

const PICKER_ORDER: { kind: BgKind; id: string }[] = [
  { kind: "fluid", id: "rosa" },
  { kind: "gradient", id: "rosa-fija" },
  { kind: "fluid", id: "peach" },
  { kind: "fluid", id: "lavanda" },
  { kind: "fluid", id: "celeste" },
  { kind: "fluid", id: "durazno" },
  { kind: "gradient", id: "cielito" },
  { kind: "solid", id: "crema" },
  { kind: "fluid", id: "obsidian" },
  { kind: "fluid", id: "carbon" },
  { kind: "fluid", id: "navy" },
  { kind: "fluid", id: "midnight" },
  { kind: "fluid", id: "ocean" },
  { kind: "gradient", id: "luna" },
  { kind: "solid", id: "tinta" },
  { kind: "solid", id: "obsidiana" },
  { kind: "fluid", id: "sunset" },
  { kind: "gradient", id: "atardecer" },
  { kind: "fluid", id: "solar" },
  { kind: "gradient", id: "hora-dorada" },
  { kind: "fluid", id: "radiant" },
  { kind: "fluid", id: "aurora" },
  { kind: "fluid", id: "emerald" },
  { kind: "gradient", id: "aurora-fija" },
];

export function pickerItems(): PickerItem[] {
  return PICKER_ORDER.map((ref) => {
    if (ref.kind === "fluid") {
      const item = FLUIDS.find((f) => f.id === ref.id)!;
      return {
        kind: "fluid",
        id: item.id,
        group: item.group,
        label: item.label,
        css: fluidThumb(item),
      };
    }
    if (ref.kind === "gradient") {
      const item = GRADIENTS.find((g) => g.id === ref.id)!;
      return {
        kind: "gradient",
        id: item.id,
        group: item.group,
        label: item.label,
        css: item.css,
      };
    }
    const item = SOLIDS.find((s) => s.id === ref.id)!;
    return {
      kind: "solid",
      id: item.id,
      group: item.group,
      label: item.label,
      css: item.color,
    };
  });
}

export function groupOfBackground(bg: BackgroundState): BgGroup {
  if (bg.kind === "fluid") {
    if (bg.id === "custom") return customFluid(bg.colors ?? []).group;
    return FLUIDS.find((item) => item.id === bg.id)?.group ?? "light";
  }
  if (bg.kind === "gradient") {
    return GRADIENTS.find((item) => item.id === bg.id)?.group ?? "light";
  }
  return SOLIDS.find((item) => item.id === bg.id)?.group ?? "light";
}

const ACCENTS: Record<string, AccentTone> = {
  "solid:crema": CHARCOAL,
  "solid:tinta": { free: "#E8E2D6", freeText: "#121110", accent: "#C9C2B4" },
  "solid:blush": { free: "#C45B6A", freeText: "#FFF6F7", accent: "#D47886" },
  "solid:salvia": { free: "#3E6B4F", freeText: "#F3FAF5", accent: "#4E8A62" },
  "solid:arena": { free: "#B56A3A", freeText: "#FFF6EE", accent: "#C47A4A" },
  "solid:hielo": SLATE,
  "solid:vino": { free: "#E8B4C0", freeText: "#2A1018", accent: "#F0C4CE" },
  "solid:grafito": { free: "#C5D0DA", freeText: "#0E1116", accent: "#D4DCE4" },
  "solid:obsidiana": { free: "#E8E8EA", freeText: "#0B0B0D", accent: "#F2F2F4" },
  "gradient:rosa-fija": ROSE,
  "gradient:celeste-fija": SKY,
  "gradient:lavanda-fija": PLUM,
  "gradient:durazno-fija": TERRACOTTA,
  "gradient:hora-dorada": CORAL,
  "gradient:atardecer": { free: "#E85D4C", freeText: "#FFF5F0", accent: "#F07A68" },
  "gradient:menta": TEAL,
  "gradient:durazno": CORAL,
  "gradient:papel-lavado": CHARCOAL,
  "gradient:foco": { free: "#3A3228", freeText: "#FFF8EC", accent: "#5A4E40" },
  "gradient:luna": INDIGO,
  "gradient:aurora-fija": INDIGO,
  "gradient:oceano-fijo": TEAL,
  "gradient:cielito": SLATE,
  "fluid:rosa": ROSE,
  "fluid:celeste": SKY,
  "fluid:lavanda": PLUM,
  "fluid:durazno": TERRACOTTA,
  "fluid:aurora": INDIGO,
  "fluid:sunset": CORAL,
  "fluid:ocean": TEAL,
  "fluid:peach": CORAL,
  "fluid:lavender": { free: "#6B5AA8", freeText: "#F7F3FF", accent: "#8B7CD6" },
  "fluid:midnight": VIOLET,
  "fluid:obsidian": {
    free: "#E8E8EA",
    freeText: "#0B0B0D",
    accent: "#F2F2F4",
  },
  "fluid:carbon": {
    free: "#C8CCD2",
    freeText: "#0B0C10",
    accent: "#D4D8DE",
  },
  "fluid:navy": INDIGO,
  "fluid:solar": CORAL,
  "fluid:radiant": VIOLET,
  "fluid:emerald": TEAL,
};

function accentFromColors(colors: string[]): AccentTone {
  const ink = pickInk(colors);
  return ink === "light" ? INDIGO : CHARCOAL;
}

export function accentForBackground(bg: BackgroundState): AccentTone {
  if (bg.kind === "fluid" && bg.id === "custom") {
    return accentFromColors(bg.colors ?? []);
  }
  return ACCENTS[`${bg.kind}:${bg.id}`] ?? CHARCOAL;
}

export function accentVars(tone: AccentTone): Record<string, string> {
  return {
    "--free": tone.free,
    "--free-text": tone.freeText,
    "--accent": tone.accent,
  };
}

export function resolvedAccent(
  bg: BackgroundState,
  locked: boolean,
  theme: AccentTone,
): AccentTone {
  return locked ? theme : accentForBackground(bg);
}

export function backgroundGroup(bg: BackgroundState): BgGroup {
  if (bg.kind === "solid") {
    return (SOLIDS.find((item) => item.id === bg.id) ?? SOLIDS[0]).group;
  }
  if (bg.kind === "gradient") {
    return (GRADIENTS.find((item) => item.id === bg.id) ?? GRADIENTS[0]).group;
  }
  if (bg.id === "custom") return customFluid(bg.colors ?? []).group;
  return (FLUIDS.find((item) => item.id === bg.id) ?? FLUIDS[0]).group;
}

export function resolveBackground(bg: BackgroundState): {
  ink: Ink;
  glass: boolean;
  css?: string;
  color?: string;
  fluid?: FluidPreset;
  gradient?: GradientPreset;
} {
  if (bg.kind === "solid") {
    const solid = SOLIDS.find((s) => s.id === bg.id) ?? SOLIDS[0];
    return {
      ink: solid.ink,
      glass: false,
      color: solid.color,
    };
  }
  if (bg.kind === "gradient") {
    const gradient = GRADIENTS.find((g) => g.id === bg.id) ?? GRADIENTS[0];
    return {
      ink: gradient.ink,
      glass: true,
      css: gradient.css,
      gradient,
    };
  }
  const fluid =
    bg.id === "custom"
      ? customFluid(bg.colors ?? [])
      : (FLUIDS.find((f) => f.id === bg.id) ?? FLUIDS[0]);
  return {
    ink: fluid.ink,
    glass: true,
    fluid,
  };
}

export function sanitizeBackground(raw: unknown): BackgroundState {
  const fallback = defaultBackground();
  if (!raw || typeof raw !== "object") return fallback;
  const data = raw as Partial<BackgroundState>;
  const kind: BgKind = ["solid", "gradient", "fluid"].includes(data.kind as BgKind)
    ? (data.kind as BgKind)
    : "solid";
  if (kind === "solid") {
    const id = SOLIDS.some((s) => s.id === data.id) ? data.id! : "crema";
    return { kind, id };
  }
  if (kind === "gradient") {
    const id = GRADIENTS.some((g) => g.id === data.id)
      ? data.id!
      : GRADIENTS[0].id;
    return { kind, id };
  }
  if (data.id === "custom") {
    const colors = (data.colors ?? []).filter(isHex).slice(0, 4);
    return {
      kind: "fluid",
      id: "custom",
      colors: colors.length >= 2 ? colors : ["#FFB38A", "#C5B4EA"],
    };
  }
  const id = FLUIDS.some((f) => f.id === data.id) ? data.id! : "aurora";
  return { kind: "fluid", id };
}

let fluidClock = 7.2;

export function getFluidTime(): number {
  return fluidClock;
}

export function setFluidTime(time: number) {
  fluidClock = time;
}

function drawBlobs(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  blobs: BlobSpec[],
  time: number,
  blend: GlobalCompositeOperation,
  animate: boolean,
) {
  ctx.save();
  ctx.globalCompositeOperation = blend;
  const m = Math.max(width, height);
  for (const blob of blobs) {
    const t = animate ? time : 0;
    const x = (blob.x + Math.cos(t * blob.speed + blob.phase) * blob.amp) * width;
    const y =
      (blob.y + Math.sin(t * blob.speed * 0.84 + blob.phase) * blob.amp) *
      height;
    const r =
      blob.r * m * (animate ? 1 + 0.07 * Math.sin(t * 0.35 + blob.phase) : 1);
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    const alpha = blend === "multiply" ? 0.42 : 0.7;
    gradient.addColorStop(0, rgba(blob.color, alpha));
    gradient.addColorStop(0.55, rgba(blob.color, alpha * 0.35));
    gradient.addColorStop(1, rgba(blob.color, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundState,
  time = getFluidTime(),
  animate = bg.kind === "fluid",
) {
  const resolved = resolveBackground(bg);
  if (resolved.color) {
    ctx.fillStyle = resolved.color;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  if (resolved.gradient) {
    const g = resolved.gradient;
    ctx.fillStyle = g.base;
    ctx.fillRect(0, 0, width, height);
    if (g.style === "linear" && g.stops) {
      const rad = ((g.angle ?? 180) * Math.PI) / 180;
      const x = Math.cos(rad);
      const y = Math.sin(rad);
      const grd = ctx.createLinearGradient(
        width * (0.5 - x / 2),
        height * (0.5 - y / 2),
        width * (0.5 + x / 2),
        height * (0.5 + y / 2),
      );
      for (const stop of g.stops) grd.addColorStop(stop.pos, stop.color);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, width, height);
      return;
    }
    if (g.style === "radial" && g.stops) {
      const grd = ctx.createRadialGradient(
        width * 0.5,
        height * 0.38,
        0,
        width * 0.5,
        height * 0.38,
        Math.max(width, height) * 0.72,
      );
      for (const stop of g.stops) grd.addColorStop(stop.pos, stop.color);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, width, height);
      return;
    }
    if (g.blobs) {
      drawBlobs(
        ctx,
        width,
        height,
        blobsForColors(g.blobs.map((b) => b.color)).map((blob, i) => ({
          ...blob,
          x: g.blobs![i]!.x,
          y: g.blobs![i]!.y,
          r: g.blobs![i]!.r,
          amp: 0,
        })),
        0,
        g.ink === "light" ? "screen" : "multiply",
        false,
      );
    }
    return;
  }
  if (resolved.fluid) {
    ctx.fillStyle = resolved.fluid.base;
    ctx.fillRect(0, 0, width, height);
    drawBlobs(
      ctx,
      width,
      height,
      blobsForColors(resolved.fluid.colors),
      time,
      resolved.fluid.blend,
      animate,
    );
  }
}

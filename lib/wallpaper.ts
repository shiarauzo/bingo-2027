import {
  clampBlur,
  drawBackground,
  getFluidTime,
  luminance,
  resolveBackground,
  resolvedAccent,
  rgba,
  type AccentTone,
} from "./backgrounds";
import {
  asGrid,
  cellCount,
  isCenter,
  type BoardState,
} from "./board";
import { canvasMeasure, fitText, wrapLines } from "./fit-text";
import { COPY, defaultTitle } from "./i18n";
import { getFont, getTheme, type Theme } from "./themes";
import { useLocaleStore } from "@/store/use-locale";

export type WallpaperPresetId = "phone" | "desktop" | "square" | "story";

export type WallpaperPreset = {
  id: WallpaperPresetId;
  label: string;
  width: number;
  height: number;
  filename: string;
};

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: "phone",
    label: "Celular",
    width: 1179,
    height: 2556,
    filename: "bingo-2027-celular.png",
  },
  {
    id: "desktop",
    label: "Escritorio",
    width: 2560,
    height: 1440,
    filename: "bingo-2027-escritorio.png",
  },
  {
    id: "square",
    label: "Post",
    width: 1080,
    height: 1080,
    filename: "bingo-2027-post.png",
  },
  {
    id: "story",
    label: "Historia",
    width: 1080,
    height: 1920,
    filename: "bingo-2027-historia.png",
  },
];

export function getPreset(id: WallpaperPresetId): WallpaperPreset {
  return WALLPAPER_PRESETS.find((p) => p.id === id) ?? WALLPAPER_PRESETS[0];
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
) {
  const spikes = 5;
  const inner = r * 0.42;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const radius = i % 2 === 0 ? r : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / spikes;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function resolvedFamily(cssVar: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(cssVar)
    .trim();
  return value || fallback;
}

async function ensureFonts(familyStack: string) {
  if (typeof document === "undefined") return;
  await document.fonts.ready;
  const family = familyStack.split(",")[0]?.trim() || familyStack;
  const sizes = [24, 48, 72];
  await Promise.race([
    Promise.all(
      sizes.map((size) => document.fonts.load(`600 ${size}px ${family}`)),
    ),
    new Promise<void>((resolve) => window.setTimeout(resolve, 800)),
  ]);
}

type Layout = {
  padX: number;
  safeTop: number;
  safeBottom: number;
  board: number;
  gap: number;
  titleSize: number;
  nameSize: number;
  kickerSize: number;
};

function layoutFor(preset: WallpaperPreset): Layout {
  switch (preset.id) {
    case "phone":
      return {
        padX: 72,
        safeTop: 340,
        safeBottom: 200,
        board: 980,
        gap: 10,
        titleSize: 72,
        nameSize: 28,
        kickerSize: 22,
      };
    case "story":
      return {
        padX: 64,
        safeTop: 220,
        safeBottom: 160,
        board: 920,
        gap: 10,
        titleSize: 64,
        nameSize: 26,
        kickerSize: 20,
      };
    case "desktop":
      return {
        padX: 160,
        safeTop: 80,
        safeBottom: 80,
        board: 920,
        gap: 12,
        titleSize: 84,
        nameSize: 28,
        kickerSize: 22,
      };
    case "square":
      return {
        padX: 56,
        safeTop: 48,
        safeBottom: 48,
        board: 760,
        gap: 8,
        titleSize: 52,
        nameSize: 22,
        kickerSize: 18,
      };
  }
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: string,
  color: string,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const measure = (t: string) => ctx.measureText(t).width;
  const sizeMatch = font.match(/(\d+(?:\.\d+)?)px/);
  const size = sizeMatch ? Number(sizeMatch[1]) : 24;
  const lines = fitText({
    text,
    maxWidth,
    maxHeight: size * 1.15 * 3,
    measureAt: (_, t) => measure(t),
    minSize: size * 0.55,
    maxSize: size,
    lineHeight: 1.1,
  });
  ctx.font = font.replace(/(\d+(?:\.\d+)?)px/, `${lines.fontSize}px`);
  const lineH = lines.fontSize * 1.1;
  const start = y - ((lines.lines.length - 1) * lineH) / 2;
  lines.lines.forEach((line, i) => {
    ctx.fillText(line, x, start + i * lineH);
  });
}

export async function renderWallpaper(
  board: BoardState,
  presetId: WallpaperPresetId,
): Promise<Blob> {
  const preset = getPreset(presetId);
  const theme = getTheme(board.theme);
  const font = getFont(board.font);
  const family = resolvedFamily(font.cssVar, font.family);
  const ui = resolvedFamily("--font-clara", "Inter");
  await ensureFonts(family);
  await ensureFonts(ui);

  const canvas = document.createElement("canvas");
  canvas.width = preset.width;
  canvas.height = preset.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo crear el lienzo");

  const resolvedBg = resolveBackground(board.background);
  const tone = resolvedAccent(board.background, board.accentLocked, {
    free: theme.free,
    freeText: theme.freeText,
    accent: theme.accent,
  });
  const blur = clampBlur(board.background.blur);
  if (blur > 0) {
    const extra = blur * 3;
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.translate(-extra, -extra);
    drawBackground(
      ctx,
      preset.width + extra * 2,
      preset.height + extra * 2,
      board.background,
      getFluidTime(),
      false,
    );
    ctx.restore();
  } else {
    drawBackground(
      ctx,
      preset.width,
      preset.height,
      board.background,
      getFluidTime(),
      false,
    );
  }
  const inkLight = resolvedBg.ink === "light";
  const textIsLight = luminance(theme.text) > 0.42;
  const titleColor = theme.text;
  const mutedColor = theme.muted;

  const L = layoutFor(preset);
  const contentW = preset.width - L.padX * 2;
  const boardSize = Math.min(L.board, contentW);
  const cx = preset.width / 2;

  const availableH = preset.height - L.safeTop - L.safeBottom;
  const headerH = L.kickerSize + 16 + L.titleSize * 2.2 + (board.name ? L.nameSize + 18 : 8);
  const stackH = headerH + 28 + boardSize;
  let originY: number;
  if (preset.id === "phone" || preset.id === "story") {
    originY = Math.max(L.safeTop, preset.height - L.safeBottom - stackH);
  } else {
    originY = L.safeTop + Math.max(0, (availableH - stackH) / 2);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (resolvedBg.glass) {
    const plateTop = originY - L.kickerSize * 0.35;
    const plateH =
      headerH + (board.name.trim() ? L.nameSize * 0.2 : 0) + L.kickerSize * 0.5;
    const plateW = Math.min(contentW, boardSize + L.padX * 0.4);
    ctx.fillStyle = textIsLight
      ? "rgba(14, 16, 20, 0.78)"
      : "rgba(255, 251, 244, 0.88)";
    roundRect(
      ctx,
      cx - plateW / 2,
      plateTop,
      plateW,
      plateH,
      Math.max(24, L.titleSize * 0.45),
    );
    ctx.fill();
  }

  ctx.fillStyle = mutedColor;
  ctx.font = `500 ${L.kickerSize}px ${ui}, ui-sans-serif, sans-serif`;
  ctx.fillText("Bingo 2027", cx, originY + L.kickerSize / 2);

  const titleY = originY + L.kickerSize + 16 + L.titleSize * 0.85;
  drawCenteredText(
    ctx,
    board.title || defaultTitle(useLocaleStore.getState().locale),
    cx,
    titleY,
    contentW,
    `500 ${L.titleSize}px ${family}`,
    titleColor,
  );

  let boardY = titleY + L.titleSize * 1.15;
  if (board.name.trim()) {
    const nameY = boardY + L.nameSize * 0.4;
    ctx.fillStyle = mutedColor;
    ctx.font = `400 ${L.nameSize}px ${ui}, ui-sans-serif, sans-serif`;
    ctx.fillText(board.name.trim().slice(0, 40), cx, nameY);
    boardY = nameY + L.nameSize + 28;
  } else {
    boardY += 28;
  }

  const boardX = (preset.width - boardSize) / 2;
  drawBoard(
    ctx,
    board,
    theme,
    family,
    ui,
    boardX,
    boardY,
    boardSize,
    L.gap,
    resolvedBg.glass,
    inkLight,
    tone,
  );

  return await new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("No se pudo exportar la imagen"));
    }, "image/png");
  });
}

function drawBoard(
  ctx: CanvasRenderingContext2D,
  board: BoardState,
  theme: Theme,
  family: string,
  ui: string,
  x: number,
  y: number,
  size: number,
  gap: number,
  glass: boolean,
  inkLight: boolean,
  tone: AccentTone,
) {
  const grid = asGrid(board.grid);
  const n = cellCount(grid);
  const cell = (size - gap * (grid - 1)) / grid;
  const radius = Math.max(10, cell * 0.08);
  const measureAt = canvasMeasure(ctx, family, 500);

  for (let i = 0; i < n; i++) {
    const col = i % grid;
    const row = Math.floor(i / grid);
    const cx = x + col * (cell + gap);
    const cy = y + row * (cell + gap);
    const done = board.done[i];
    const free = isCenter(i, grid);

    if (free) {
      ctx.fillStyle = glass ? rgba(tone.free, 0.82) : tone.free;
    } else if (done) {
      ctx.fillStyle = theme.done;
    } else if (glass) {
      ctx.fillStyle = inkLight
        ? "rgba(255,255,255,0.18)"
        : "rgba(255,255,255,0.84)";
    } else {
      ctx.fillStyle = theme.surface;
    }
    roundRect(ctx, cx, cy, cell, cell, radius);
    ctx.fill();

    if (free) {
      ctx.strokeStyle = rgba(tone.freeText, 0.32);
      ctx.lineWidth = Math.max(1.5, cell * 0.01);
      roundRect(ctx, cx, cy, cell, cell, radius);
      ctx.stroke();
    } else if (!done) {
      ctx.strokeStyle = glass
        ? inkLight
          ? "rgba(255,255,255,0.32)"
          : "rgba(255,255,255,0.92)"
        : theme.line;
      ctx.lineWidth = Math.max(2, cell * 0.012);
      roundRect(ctx, cx, cy, cell, cell, radius);
      ctx.stroke();
    }

    const pad = cell * 0.1;
    if (free) {
      ctx.fillStyle = tone.freeText;
      const starR = cell * 0.16;
      drawStar(ctx, cx + cell / 2, cy + cell * 0.42, starR);
      ctx.fill();
      ctx.font = `500 ${Math.floor(cell * 0.13)}px ${ui}, ui-sans-serif, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        COPY[useLocaleStore.getState().locale].free,
        cx + cell / 2,
        cy + cell * 0.7,
      );
    } else {
      const text = board.cells[i] ?? "";
      const fontSize = grid === 4 ? cell * 0.155 : cell * 0.132;
      const lines = wrapLines(
        (t) => measureAt(fontSize, t),
        text,
        cell - pad * 2,
      );
      ctx.fillStyle = done
        ? theme.doneText
        : inkLight
          ? "#ffffff"
          : "#1e1b2e";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `500 ${fontSize}px ${family}`;
      const lineH = fontSize * 1.18;
      const start = cy + cell / 2 - ((Math.max(lines.length, 1) - 1) * lineH) / 2;
      (lines.length ? lines : [""]).forEach((line, li) => {
        ctx.fillText(line, cx + cell / 2, start + li * lineH, cell - pad * 2);
      });
    }
  }
}

export async function downloadWallpaper(
  board: BoardState,
  presetId: WallpaperPresetId,
) {
  const blob = await renderWallpaper(board, presetId);
  const preset = getPreset(presetId);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = preset.filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return blob;
}

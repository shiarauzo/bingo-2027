import {
  drawBackground,
  getFluidTime,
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
import {
  CRITTER_SIZE,
  type CritterId,
  critterFor,
  critterPalette,
  critterPixels,
} from "./critters";
import { chromeForBackground } from "./contrast";
import { canvasMeasure, layoutCellText } from "./fit-text";
import { FREE_CELL_LABEL, defaultTitle, type Locale } from "./i18n";
import { downloadBlob } from "./save-wallpaper";
import { getFont, getTheme, type Theme } from "./themes";
import { titlePieces } from "./title";
import { drawStickers, type PlacedSticker } from "./stickers";
import { drawWatermark } from "./watermark";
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
    label: "Pantalla",
    width: 1179,
    height: 2556,
    filename: "bingo-2027-wallpaper.png",
  },
  {
    id: "desktop",
    label: "Escritorio",
    width: 2560,
    height: 1440,
    filename: "bingo-2027-desktop-wallpaper.png",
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
    filename: "bingo-2027-story.png",
  },
];

export function getPreset(id: WallpaperPresetId): WallpaperPreset {
  return WALLPAPER_PRESETS.find((p) => p.id === id) ?? WALLPAPER_PRESETS[0];
}

const WALLPAPER_FILES: Record<WallpaperPresetId, Record<Locale, string>> = {
  phone: {
    en: "bingo-2027-wallpaper.png",
    es: "bingo-2027-fondo.png",
  },
  desktop: {
    en: "bingo-2027-desktop-wallpaper.png",
    es: "bingo-2027-fondo-escritorio.png",
  },
  square: {
    en: "bingo-2027-post.png",
    es: "bingo-2027-post.png",
  },
  story: {
    en: "bingo-2027-story.png",
    es: "bingo-2027-historia.png",
  },
};

export function wallpaperFilename(
  id: WallpaperPresetId,
  locale: Locale = "en",
) {
  return WALLPAPER_FILES[id][locale];
}

/**
 * iOS 17 Safari blanks a canvas past 4096px or 16,777,216 pixels.
 * iOS 18 allows 8192. Stay on the older cap so toBlob never returns null.
 */
export const CANVAS_MAX_DIM = 4095;
export const CANVAS_MAX_AREA = 4096 * 4096;
export const EXPORT_SCALE_TARGET = 2;

export function canvasExportScale(width: number, height: number) {
  const byDim = Math.min(CANVAS_MAX_DIM / width, CANVAS_MAX_DIM / height);
  const byArea = Math.sqrt(CANVAS_MAX_AREA / (width * height));
  return Math.max(1, Math.min(EXPORT_SCALE_TARGET, byDim, byArea));
}

export function wallpaperExportSize(presetId: WallpaperPresetId) {
  const preset = getPreset(presetId);
  const scale = canvasExportScale(preset.width, preset.height);
  const width = Math.min(CANVAS_MAX_DIM, Math.round(preset.width * scale));
  const height = Math.min(CANVAS_MAX_DIM, Math.round(preset.height * scale));
  return {
    width,
    height,
    scaleX: width / preset.width,
    scaleY: height / preset.height,
  };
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

function drawCheckBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cell: number,
  fill: string,
  stroke: string,
) {
  const size = Math.max(18, Math.round(cell * 0.155));
  const inset = Math.max(5, cell * 0.045);
  const x = cx + cell - inset - size;
  const y = cy + inset;
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  const s = size / 12;
  ctx.save();
  ctx.translate(x + size * 0.08, y + size * 0.08);
  ctx.scale(s * 0.84, s * 0.84);
  ctx.beginPath();
  ctx.moveTo(2.2, 6.2);
  ctx.lineTo(4.6, 8.6);
  ctx.lineTo(9.8, 3.2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.85;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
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
  const weights = [500, 600, 700];
  await Promise.race([
    Promise.all(
      weights.flatMap((weight) =>
        sizes.map((size) => document.fonts.load(`${weight} ${size}px ${family}`)),
      ),
    ),
    new Promise<void>((resolve) => window.setTimeout(resolve, 800)),
  ]);
}

function pngBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob && blob.size > 0) resolve(blob);
      else reject(new Error("No se pudo exportar la imagen"));
    }, "image/png");
  });
}

type Layout = {
  padX: number;
  safeTop: number;
  safeBottom: number;
  gap: number;
  titleSize: number;
  nameSize: number;
  cellAspect: number;
  boardGap: number;
  boardFill: number;
};

function layoutFor(preset: WallpaperPreset): Layout {
  switch (preset.id) {
    case "phone":
      return {
        padX: 48,
        safeTop: 365,
        safeBottom: 365,
        gap: 12,
        titleSize: 96,
        nameSize: 28,
        cellAspect: 0.72,
        boardGap: 40,
        boardFill: 1,
      };
    case "story":
      return {
        padX: 64,
        safeTop: 190,
        safeBottom: 190,
        gap: 10,
        titleSize: 80,
        nameSize: 26,
        cellAspect: 0.84,
        boardGap: 36,
        boardFill: 1,
      };
    case "desktop":
      return {
        padX: 160,
        safeTop: 138,
        safeBottom: 138,
        gap: 14,
        titleSize: 104,
        nameSize: 28,
        cellAspect: 1,
        boardGap: 80,
        boardFill: 0.84,
      };
    case "square":
      return {
        padX: 56,
        safeTop: 56,
        safeBottom: 56,
        gap: 8,
        titleSize: 64,
        nameSize: 22,
        cellAspect: 1,
        boardGap: 28,
        boardFill: 1,
      };
  }
}

export function wallpaperLayout(presetId: WallpaperPresetId) {
  const preset = getPreset(presetId);
  return { ...layoutFor(preset), width: preset.width, height: preset.height };
}

export function lockupHeadHeight(
  titleSize: number,
  nameSize: number,
  hasName: boolean,
) {
  const height = titleSize * 1.35;
  if (!hasName) return height;
  const padY = nameSize * 0.38;
  const petSize = CRITTER_SIZE * Math.max(1, Math.round(nameSize / CRITTER_SIZE) || 1);
  const tagH = Math.max(nameSize + padY * 2, petSize + padY);
  return height + 8 + tagH;
}

export function wallpaperComposition(
  presetId: WallpaperPresetId,
  grid: 4 | 5,
  hasName: boolean,
) {
  const preset = getPreset(presetId);
  const L = layoutFor(preset);
  const contentW = preset.width - L.padX * 2;
  const availableH = preset.height - L.safeTop - L.safeBottom;
  const head = lockupHeadHeight(L.titleSize, L.nameSize, hasName);
  const maxBoardH = Math.max(120, availableH - head - L.boardGap);
  const boardBox = fitBoard(
    contentW,
    maxBoardH * L.boardFill,
    grid,
    L.gap,
    L.cellAspect,
  );
  const stackH = head + L.boardGap + boardBox.height;
  const originY = L.safeTop + Math.max(0, (availableH - stackH) / 2);
  return {
    preset,
    L,
    contentW,
    availableH,
    head,
    boardBox,
    stackH,
    originY,
    boardY: originY + head + L.boardGap,
    top: originY,
    bottom: preset.height - originY - stackH,
  };
}

export function fitBoard(
  maxW: number,
  maxH: number,
  grid: number,
  gap: number,
  aspect: number,
) {
  const cellH = Math.min(
    (maxH - gap * (grid - 1)) / grid,
    (maxW - gap * (grid - 1)) / (grid * aspect),
  );
  const cellW = cellH * aspect;
  return {
    width: cellW * grid + gap * (grid - 1),
    height: cellH * grid + gap * (grid - 1),
    cellW,
    cellH,
  };
}

function drawCritter(
  ctx: CanvasRenderingContext2D,
  id: CritterId,
  ink: "dark" | "light",
  x: number,
  y: number,
  size: number,
) {
  const pixels = critterPixels(id);
  const palette = critterPalette(id, ink);
  const cell = Math.max(1, Math.round(size / CRITTER_SIZE));
  const drawn = cell * CRITTER_SIZE;
  const ox = x + Math.round((size - drawn) / 2);
  const oy = y + Math.round((size - drawn) / 2);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const pixel of pixels) {
    ctx.fillStyle = palette[pixel.c];
    ctx.fillRect(ox + pixel.x * cell, oy + pixel.y * cell, cell, cell);
  }
  ctx.restore();
}

function drawTitleLockup(
  ctx: CanvasRenderingContext2D,
  title: string,
  name: string,
  cx: number,
  y: number,
  sizes: { title: number; name: number },
  colors: { text: string; muted: string },
  family: string,
  ink: "dark" | "light",
  critter: CritterId | null,
  after = 28,
): number {
  const pieces = titlePieces(title);
  const gap = sizes.title * 0.18;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const widths = pieces.map((piece) => {
    if (piece.kind === "year") {
      ctx.font = `700 ${sizes.title * 0.72}px ${family}`;
      return ctx.measureText(piece.text).width + sizes.title * 0.42;
    }
    const size = piece.kind === "lead" ? sizes.title * 0.5 : sizes.title;
    ctx.font = `${piece.kind === "lead" ? 500 : 700} ${size}px ${family}`;
    return ctx.measureText(piece.text).width;
  });
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, pieces.length - 1);
  let x = cx - total / 2;
  const mid = y + sizes.title * 0.55;
  pieces.forEach((piece, i) => {
    const w = widths[i] ?? 0;
    if (piece.kind === "year") {
      const h = sizes.title * 0.82;
      ctx.save();
      ctx.translate(x + w / 2, mid);
      ctx.rotate((-7 * Math.PI) / 180);
      roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = Math.max(2, sizes.title * 0.04);
      ctx.stroke();
      ctx.fillStyle = colors.text;
      ctx.font = `700 ${sizes.title * 0.72}px ${family}`;
      ctx.textAlign = "center";
      ctx.fillText(piece.text, 0, 1);
      ctx.restore();
    } else {
      const size = piece.kind === "lead" ? sizes.title * 0.5 : sizes.title;
      ctx.fillStyle = colors.text;
      ctx.globalAlpha = piece.kind === "lead" ? 0.72 : 1;
      ctx.font = `${piece.kind === "lead" ? 500 : 700} ${size}px ${family}`;
      ctx.textAlign = "left";
      ctx.fillText(piece.text, x, mid);
      ctx.globalAlpha = 1;
    }
    x += w + gap;
  });
  let next = y + sizes.title * 1.35;
  const handle = name.trim().slice(0, 40);
  if (handle) {
    ctx.font = `500 ${sizes.name}px ${family}`;
    const tw = ctx.measureText(handle).width;
    const padX = sizes.name * 0.7;
    const padY = sizes.name * 0.38;
    const petSize = CRITTER_SIZE * Math.max(1, Math.round(sizes.name / CRITTER_SIZE) || 1);
    const petGap = Math.round(sizes.name * 0.32);
    const hasPet = Boolean(critter);
    const tagW = Math.ceil(tw) + padX * 2 + (hasPet ? petSize + petGap : 0);
    const tagH = Math.max(sizes.name + padY * 2, hasPet ? petSize + padY : sizes.name + padY * 2);
    const tagY = next + 8;
    ctx.save();
    ctx.translate(cx, tagY + tagH / 2);
    ctx.rotate((3 * Math.PI) / 180);
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = colors.muted;
    ctx.lineWidth = Math.max(1.5, sizes.name * 0.08);
    roundRect(ctx, -tagW / 2, -tagH / 2, tagW, tagH, tagH / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colors.muted;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const contentX = -tagW / 2 + padX * 0.85;
    if (critter) {
      drawCritter(
        ctx,
        critter,
        ink,
        contentX,
        -petSize / 2,
        petSize,
      );
      ctx.fillText(handle, contentX + petSize + petGap, 0);
    } else {
      ctx.fillText(handle, contentX, 0);
    }
    ctx.restore();
    next = tagY + tagH + after;
  } else {
    next += after;
  }
  return next;
}

export async function renderWallpaper(
  board: BoardState,
  presetId: WallpaperPresetId,
  extras: { stickers?: PlacedSticker[] } = {},
): Promise<Blob> {
  const preset = getPreset(presetId);
  const theme = getTheme(board.theme);
  const font = getFont(board.font);
  const family = resolvedFamily(font.cssVar, font.family);
  const ui = resolvedFamily("--font-clara", "Inter");
  await ensureFonts(family);
  await ensureFonts(ui);

  const out = wallpaperExportSize(presetId);
  const canvas = document.createElement("canvas");
  canvas.width = out.width;
  canvas.height = out.height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("No se pudo crear el lienzo");
  ctx.setTransform(out.scaleX, 0, 0, out.scaleY, 0, 0);

  const chrome = chromeForBackground(board.background);
  const tone = resolvedAccent(board.background, false, {
    free: theme.free,
    freeText: theme.freeText,
    accent: theme.accent,
  });
  drawBackground(
    ctx,
    preset.width,
    preset.height,
    board.background,
    getFluidTime(),
    false,
  );
  const titleColor = chrome.text;
  const mutedColor = chrome.muted;

  const grid = asGrid(board.grid);
  const packed = wallpaperComposition(
    presetId,
    grid,
    Boolean(board.name.trim()),
  );
  const L = packed.L;
  const contentW = packed.contentW;
  const cx = preset.width / 2;
  let boardBox = packed.boardBox;
  const originY = packed.originY;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const boardY = drawTitleLockup(
    ctx,
    board.title || defaultTitle(useLocaleStore.getState().locale),
    board.name,
    cx,
    originY,
    { title: L.titleSize, name: L.nameSize },
    { text: titleColor, muted: mutedColor },
    `${ui}, ui-sans-serif, sans-serif`,
    chrome.ink,
    critterFor(board.name, board.critter),
    L.boardGap,
  );

  const room = preset.height - L.safeBottom - boardY;
  if (boardBox.height > room) {
    boardBox = fitBoard(contentW, Math.max(80, room), grid, L.gap, L.cellAspect);
  }
  const boardX = (preset.width - boardBox.width) / 2;
  drawBoard(
    ctx,
    board,
    theme,
    family,
    ui,
    boardX,
    boardY,
    boardBox.width,
    boardBox.height,
    L.gap,
    chrome,
    tone,
  );

  if (extras.stickers?.length) {
    await drawStickers(ctx, preset.width, preset.height, extras.stickers);
  }
  drawWatermark(ctx, preset.width, preset.height, chrome.ink);

  return pngBlob(canvas);
}

function drawBoard(
  ctx: CanvasRenderingContext2D,
  board: BoardState,
  theme: Theme,
  family: string,
  ui: string,
  x: number,
  y: number,
  width: number,
  height: number,
  gap: number,
  chrome: ReturnType<typeof chromeForBackground>,
  tone: AccentTone,
) {
  const glass = chrome.glass;
  const inkLight = chrome.ink === "light";
  const grid = asGrid(board.grid);
  const n = cellCount(grid);
  const cellW = (width - gap * (grid - 1)) / grid;
  const cellH = (height - gap * (grid - 1)) / grid;
  const cell = Math.min(cellW, cellH);
  const radius = Math.max(10, cell * 0.08);
  const measureAt = canvasMeasure(ctx, family, 500);

  for (let i = 0; i < n; i++) {
    const col = i % grid;
    const row = Math.floor(i / grid);
    const cx = x + col * (cellW + gap);
    const cy = y + row * (cellH + gap);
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
      ctx.fillStyle = chrome.cell;
    }
    roundRect(ctx, cx, cy, cellW, cellH, radius);
    ctx.fill();

    if (free) {
      ctx.strokeStyle = rgba(tone.freeText, 0.32);
      ctx.lineWidth = Math.max(1.5, cell * 0.01);
      roundRect(ctx, cx, cy, cellW, cellH, radius);
      ctx.stroke();
    } else if (!done) {
      ctx.strokeStyle = glass
        ? inkLight
          ? "rgba(255,255,255,0.32)"
          : "rgba(255,255,255,0.92)"
        : inkLight
          ? "rgba(255,255,255,0.16)"
          : theme.line;
      ctx.lineWidth = Math.max(2, cell * 0.012);
      roundRect(ctx, cx, cy, cellW, cellH, radius);
      ctx.stroke();
    }

    const pad = cell * 0.1;
    if (free) {
      ctx.fillStyle = tone.freeText;
      const starR = cell * 0.15;
      drawStar(ctx, cx + cellW / 2, cy + cellH * 0.38, starR);
      ctx.fill();
      const yearSize = Math.max(18, Math.round(cell * 0.22));
      ctx.font = `700 ${yearSize}px ${ui}, ui-sans-serif, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(FREE_CELL_LABEL, cx + cellW / 2, cy + cellH * 0.72);
    } else {
      const text = board.cells[i] ?? "";
      const textPad = pad;
      const maxWidth = cellW - textPad * 2;
      const { fontSize, lines } = layoutCellText({
        text,
        maxWidth,
        maxHeight: cellH - textPad * 2,
        measureAt,
        minSize: Math.max(8, cell * 0.07),
        maxSize: grid === 4 ? cell * 0.155 : cell * 0.132,
      });
      ctx.fillStyle = done ? theme.doneText : chrome.cellText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `500 ${fontSize}px ${family}`;
      const lineH = fontSize * 1.18;
      const start = cy + cellH / 2 - ((Math.max(lines.length, 1) - 1) * lineH) / 2;
      (lines.length ? lines : [""]).forEach((line, li) => {
        ctx.fillText(line, cx + cellW / 2, start + li * lineH);
      });
      if (done) {
        drawCheckBadge(ctx, cx, cy, cellW, theme.doneText, theme.done);
      }
    }
  }
}

export async function renderBoardPreview(
  board: BoardState,
  size = 420,
): Promise<Blob> {
  const theme = getTheme(board.theme);
  const font = getFont(board.font);
  const family = resolvedFamily(font.cssVar, font.family);
  const ui = resolvedFamily("--font-clara", "Inter");
  await ensureFonts(family);
  await ensureFonts(ui);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("No se pudo crear el lienzo");

  const chrome = chromeForBackground(board.background);
  const tone = resolvedAccent(board.background, false, {
    free: theme.free,
    freeText: theme.freeText,
    accent: theme.accent,
  });
  drawBackground(ctx, size, size, board.background, getFluidTime(), false);

  const pad = Math.round(size * 0.08);
  const boardSize = size - pad * 2;
  drawBoard(
    ctx,
    board,
    theme,
    family,
    ui,
    pad,
    pad,
    boardSize,
    boardSize,
    Math.max(6, boardSize * 0.018),
    chrome,
    tone,
  );

  return pngBlob(canvas);
}

export async function stampStickersOnBlob(
  blob: Blob,
  presetId: WallpaperPresetId,
  stickers: PlacedSticker[],
) {
  if (!stickers.length) return blob;
  const preset = getPreset(presetId);
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("No se pudo exportar la imagen");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.setTransform(
    canvas.width / preset.width,
    0,
    0,
    canvas.height / preset.height,
    0,
    0,
  );
  await drawStickers(ctx, preset.width, preset.height, stickers);
  return pngBlob(canvas);
}

export async function downloadWallpaper(
  board: BoardState,
  presetId: WallpaperPresetId,
  extras: { stickers?: PlacedSticker[] } = {},
) {
  const blob = await renderWallpaper(board, presetId, extras);
  downloadBlob(
    blob,
    wallpaperFilename(presetId, useLocaleStore.getState().locale),
  );
  return blob;
}

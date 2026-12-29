export type Measure = (text: string) => number;

export function longestWord(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .reduce((best, word) => (word.length > best.length ? word : best), "");
}

export function approxMeasure(fontSize: number, text: string): number {
  return text.length * fontSize * 0.64;
}

export function wrapLines(
  measure: Measure,
  text: string,
  maxWidth: number,
): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (measure(trial) <= maxWidth) {
      current = trial;
    } else if (!current) {
      current = word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function sizeToFitWord(
  word: string,
  maxWidth: number,
  measureAt: (fontSize: number, text: string) => number,
  minSize: number,
  maxSize: number,
): { fontSize: number; fits: boolean } {
  if (!word) return { fontSize: maxSize, fits: true };
  if (measureAt(maxSize, word) <= maxWidth) {
    return { fontSize: maxSize, fits: true };
  }
  let lo = minSize;
  let hi = maxSize;
  let best = minSize;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (measureAt(mid, word) <= maxWidth) {
      best = mid;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const fontSize = Math.floor(best * 10) / 10;
  return {
    fontSize,
    fits: measureAt(fontSize, word) <= maxWidth + 0.5,
  };
}

export function fitCellFont(options: {
  text: string;
  maxWidth: number;
  minSize: number;
  maxSize: number;
  measureAt: (fontSize: number, text: string) => number;
}): { fontSize: number; tight: boolean } {
  const { text, maxWidth, minSize, maxSize, measureAt } = options;
  const word = longestWord(text);
  const { fontSize, fits } = sizeToFitWord(
    word,
    maxWidth,
    measureAt,
    minSize,
    maxSize,
  );
  return { fontSize, tight: Boolean(word) && !fits };
}

export function layoutCellText(options: {
  text: string;
  maxWidth: number;
  maxHeight: number;
  measureAt: (fontSize: number, text: string) => number;
  minSize?: number;
  maxSize?: number;
  lineHeight?: number;
}): { fontSize: number; lines: string[]; tight: boolean } {
  const {
    text,
    maxWidth,
    maxHeight,
    measureAt,
    minSize = 8,
    maxSize = 28,
    lineHeight = 1.18,
  } = options;
  const fitted = fitText({
    text,
    maxWidth,
    maxHeight,
    measureAt,
    minSize,
    maxSize,
    lineHeight,
  });
  const word = longestWord(text);
  const tight =
    Boolean(word) && measureAt(fitted.fontSize, word) > maxWidth + 0.5;
  return { ...fitted, tight };
}

export function fitText(options: {
  text: string;
  maxWidth: number;
  maxHeight: number;
  measureAt: (fontSize: number, text: string) => number;
  minSize?: number;
  maxSize?: number;
  lineHeight?: number;
}): { fontSize: number; lines: string[] } {
  const {
    text,
    maxWidth,
    maxHeight,
    measureAt,
    minSize = 9,
    maxSize = 28,
    lineHeight = 1.15,
  } = options;

  if (!text.trim()) return { fontSize: maxSize, lines: [] };

  const wordCap = sizeToFitWord(
    longestWord(text),
    maxWidth,
    measureAt,
    minSize,
    maxSize,
  ).fontSize;

  let lo = minSize;
  let hi = Math.min(maxSize, wordCap);
  let best = minSize;
  let bestLines = wrapLines((t) => measureAt(minSize, t), text, maxWidth);

  for (let i = 0; i < 16; i++) {
    const size = (lo + hi) / 2;
    const lines = wrapLines((t) => measureAt(size, t), text, maxWidth);
    const height = Math.max(lines.length, 1) * size * lineHeight;
    const widthOk = lines.every(
      (line) => measureAt(size, line) <= maxWidth + 0.5,
    );
    if (widthOk && height <= maxHeight && lines.length <= 5) {
      best = size;
      bestLines = lines;
      lo = size;
    } else {
      hi = size;
    }
  }

  return { fontSize: Math.floor(best * 10) / 10, lines: bestLines };
}

export function canvasMeasure(
  ctx: CanvasRenderingContext2D,
  fontFamily: string,
  fontWeight: string | number,
): (fontSize: number, text: string) => number {
  return (fontSize, text) => {
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    return ctx.measureText(text).width;
  };
}

export function browserMeasure(
  fontFamily: string,
  fontWeight: string | number = 500,
): (fontSize: number, text: string) => number {
  if (typeof document === "undefined") {
    return (fontSize, text) => approxMeasure(fontSize, text);
  }
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return (fontSize, text) => approxMeasure(fontSize, text);
  return canvasMeasure(ctx, fontFamily, fontWeight);
}

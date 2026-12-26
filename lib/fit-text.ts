export type Measure = (text: string) => number;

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

  let lo = minSize;
  let hi = maxSize;
  let best = minSize;
  let bestLines = wrapLines((t) => measureAt(minSize, t), text, maxWidth);

  for (let i = 0; i < 16; i++) {
    const size = (lo + hi) / 2;
    const lines = wrapLines((t) => measureAt(size, t), text, maxWidth);
    const height = Math.max(lines.length, 1) * size * lineHeight;
    const widthOk = lines.every((line) => measureAt(size, line) <= maxWidth + 0.5);
    if (widthOk && height <= maxHeight && lines.length <= 4) {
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

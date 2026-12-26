import {
  CELL_COUNT,
  CENTER_INDEX,
  type BoardState,
  defaultBoard,
  editableIndexes,
  sanitizeBoard,
} from "./board";
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

type Payload = {
  v: 1;
  t: string;
  n: string;
  c: string[];
  d: number;
  k: number;
  th: BoardState["theme"];
  f: BoardState["font"];
  bg?: BoardState["background"];
};

function packBits(flags: boolean[]): number {
  let bits = 0;
  editableIndexes().forEach((cellIndex, bit) => {
    if (flags[cellIndex]) bits |= 1 << bit;
  });
  return bits;
}

function unpackBits(bits: number): boolean[] {
  const flags = Array.from({ length: CELL_COUNT }, (_, i) => i === CENTER_INDEX);
  editableIndexes().forEach((cellIndex, bit) => {
    flags[cellIndex] = Boolean(bits & (1 << bit));
  });
  return flags;
}

export function encodeBoard(board: BoardState): string {
  const payload: Payload = {
    v: 1,
    t: board.title,
    n: board.name,
    c: editableIndexes().map((i) => board.cells[i] ?? ""),
    d: packBits(board.done),
    k: packBits(board.locked),
    th: board.theme,
    f: board.font,
    bg: board.background,
  };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeBoard(encoded: string): BoardState | null {
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const payload = JSON.parse(json) as Payload;
    if (!payload || payload.v !== 1 || !Array.isArray(payload.c)) return null;
    const cells = Array.from({ length: CELL_COUNT }, () => "");
    editableIndexes().forEach((cellIndex, i) => {
      cells[cellIndex] = String(payload.c[i] ?? "");
    });
    return sanitizeBoard({
      v: 1,
      title: payload.t,
      name: payload.n,
      cells,
      done: unpackBits(payload.d ?? 0),
      locked: unpackBits(payload.k ?? 0),
      theme: payload.th,
      font: payload.f,
      background: payload.bg,
    });
  } catch {
    return null;
  }
}

export function boardFromHash(hash: string): BoardState | null {
  const value = hash.replace(/^#/, "");
  const params = new URLSearchParams(value);
  const encoded = params.get("b");
  if (!encoded) return null;
  return decodeBoard(encoded);
}

export function hashForBoard(board: BoardState): string {
  return `#b=${encodeBoard(board)}`;
}

export function shareUrl(board: BoardState, origin?: string): string {
  const base =
    origin ??
    (typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "");
  return `${base}${hashForBoard(board)}`;
}

export function emptySharedBoard(): BoardState {
  return defaultBoard();
}

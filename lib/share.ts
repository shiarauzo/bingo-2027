import {
  type BoardState,
  type GridSize,
  asGrid,
  cellCount,
  centerIndex,
  defaultBoard,
  editableIndexes,
  sanitizeBoard,
} from "./board";
import { critterFor } from "./critters";
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

type Payload = {
  v: 1;
  g?: GridSize;
  t: string;
  n: string;
  c: string[];
  d: number;
  k: number;
  th: BoardState["theme"];
  f: BoardState["font"];
  bg?: BoardState["background"];
  al?: 1;
  cr?: string;
};

function packBits(flags: boolean[], grid: GridSize): number {
  let bits = 0;
  editableIndexes(grid).forEach((cellIndex, bit) => {
    if (flags[cellIndex]) bits |= 1 << bit;
  });
  return bits;
}

function unpackBits(bits: number, grid: GridSize): boolean[] {
  const center = centerIndex(grid);
  const flags = Array.from(
    { length: cellCount(grid) },
    (_, i) => i === center,
  );
  editableIndexes(grid).forEach((cellIndex, bit) => {
    flags[cellIndex] = Boolean(bits & (1 << bit));
  });
  return flags;
}

function payloadGrid(payload: Payload): GridSize {
  if (payload.g === 4 || payload.g === 5) return payload.g;
  if (Array.isArray(payload.c) && payload.c.length === 16) return 4;
  return 5;
}

export function encodeBoard(board: BoardState): string {
  const grid = asGrid(board.grid);
  const pet = critterFor(board.name, board.critter);
  const payload: Payload = {
    v: 1,
    t: board.title,
    n: board.name,
    c: editableIndexes(grid).map((i) => board.cells[i] ?? ""),
    d: packBits(board.done, grid),
    k: packBits(board.locked, grid),
    th: board.theme,
    f: board.font,
    bg: board.background,
    ...(grid === 4 ? { g: 4 as const } : {}),
    ...(board.accentLocked ? { al: 1 as const } : {}),
    ...(pet ? { cr: pet } : {}),
  };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeBoard(encoded: string): BoardState | null {
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const payload = JSON.parse(json) as Payload;
    if (!payload || payload.v !== 1 || !Array.isArray(payload.c)) return null;
    const grid = payloadGrid(payload);
    const cells = Array.from({ length: cellCount(grid) }, () => "");
    editableIndexes(grid).forEach((cellIndex, i) => {
      cells[cellIndex] = String(payload.c[i] ?? "");
    });
    return sanitizeBoard({
      v: 1,
      grid,
      title: payload.t,
      name: payload.n,
      cells,
      done: unpackBits(payload.d ?? 0, grid),
      locked: unpackBits(payload.k ?? 0, grid),
      theme: payload.th,
      font: payload.f,
      background: payload.bg,
      accentLocked: payload.al === 1,
      critter: payload.cr,
    });
  } catch {
    return null;
  }
}

export type ShareRead =
  | { kind: "none" }
  | { kind: "board"; board: BoardState }
  | { kind: "bad" };

function readShareParams(raw: string): ShareRead {
  const value = raw.trim();
  if (!value) return { kind: "none" };
  const params = new URLSearchParams(value.includes("=") ? value : `b=${value}`);
  if (!params.has("b")) return { kind: "none" };
  const encoded = params.get("b") ?? "";
  if (!encoded.trim()) return { kind: "bad" };
  const board = decodeBoard(encoded);
  return board ? { kind: "board", board } : { kind: "bad" };
}

export function readShareHash(hash: string): ShareRead {
  return readShareParams(hash.replace(/^#/, ""));
}

export function readShareSearch(search: string): ShareRead {
  return readShareParams(search.replace(/^\?/, ""));
}

export function readShareLocation(loc: {
  hash: string;
  search: string;
}): ShareRead {
  const fromHash = readShareHash(loc.hash);
  if (fromHash.kind !== "none") return fromHash;
  return readShareSearch(loc.search);
}

export function boardFromHash(hash: string): BoardState | null {
  const read = readShareHash(hash);
  return read.kind === "board" ? read.board : null;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function hashForBoard(board: BoardState): string {
  return `#b=${encodeBoard(board)}`;
}

export function shareUrl(board: BoardState, origin?: string): string {
  const base =
    origin ??
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base.replace(/\/$/, "")}${hashForBoard(board)}`;
}

export function emptySharedBoard(): BoardState {
  return defaultBoard();
}

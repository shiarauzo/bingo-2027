import {
  type BackgroundState,
  defaultBackground,
  sanitizeBackground,
} from "./backgrounds";
import { GOALS_ES } from "./goals";

export const GRID = 5;
export const CELL_COUNT = GRID * GRID;
export const CENTER_INDEX = 12;
export const MAX_CHARS = 60;
export const STORAGE_KEY = "bingo-2027";

export type ThemeId =
  | "papel"
  | "noche"
  | "pastel"
  | "y2k"
  | "lima"
  | "oceano";

export type FontId = "clara" | "jakarta" | "grotesk" | "mono";

const FONT_IDS: FontId[] = ["clara", "jakarta", "grotesk", "mono"];

const FONT_ALIASES: Record<string, FontId> = {
  editorial: "clara",
  limpia: "clara",
  poster: "grotesk",
  maquina: "mono",
};

export function sanitizeFont(raw: unknown): FontId {
  const key = String(raw ?? "");
  if (FONT_IDS.includes(key as FontId)) return key as FontId;
  return FONT_ALIASES[key] ?? "clara";
}

export type BoardState = {
  v: 1;
  title: string;
  name: string;
  cells: string[];
  done: boolean[];
  locked: boolean[];
  theme: ThemeId;
  font: FontId;
  background: BackgroundState;
  accentLocked: boolean;
};

export type Rng = () => number;

export function defaultBoard(): BoardState {
  return {
    v: 1,
    title: "Mi Bingo 2027",
    name: "",
    cells: Array.from({ length: CELL_COUNT }, () => ""),
    done: Array.from({ length: CELL_COUNT }, (_, i) => i === CENTER_INDEX),
    locked: Array.from({ length: CELL_COUNT }, () => false),
    theme: "papel",
    font: "clara",
    background: defaultBackground(),
    accentLocked: false,
  };
}

export function isCenter(index: number): boolean {
  return index === CENTER_INDEX;
}

export function editableIndexes(): number[] {
  return Array.from({ length: CELL_COUNT }, (_, i) => i).filter(
    (i) => i !== CENTER_INDEX,
  );
}

export function normalizeCell(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, MAX_CHARS);
}

export function usedGoals(cells: string[], skipIndex?: number): Set<string> {
  const used = new Set<string>();
  cells.forEach((cell, i) => {
    if (i === skipIndex || i === CENTER_INDEX) return;
    const text = cell.trim();
    if (text) used.add(text);
  });
  return used;
}

function pickUnused(
  used: Set<string>,
  rng: Rng,
  pool: readonly string[],
): string | null {
  const open = pool.filter((goal) => !used.has(goal));
  if (open.length === 0) return null;
  const index = Math.floor(rng() * open.length);
  return open[index] ?? null;
}

export function fillEmptyCells(
  cells: string[],
  locked: boolean[],
  rng: Rng = Math.random,
  pool: readonly string[] = GOALS_ES,
): { cells: string[]; filled: number } {
  const next = [...cells];
  const used = usedGoals(next);
  let filled = 0;
  for (const i of editableIndexes()) {
    if (locked[i]) continue;
    if (next[i]?.trim()) continue;
    const goal = pickUnused(used, rng, pool);
    if (!goal) break;
    next[i] = goal;
    used.add(goal);
    filled += 1;
  }
  next[CENTER_INDEX] = "";
  return { cells: next, filled };
}

export function rerollUnlockedCells(
  cells: string[],
  locked: boolean[],
  rng: Rng = Math.random,
  pool: readonly string[] = GOALS_ES,
): { cells: string[]; changed: number } {
  const next = [...cells];
  const used = new Set<string>();
  for (const i of editableIndexes()) {
    if (locked[i] && next[i]?.trim()) used.add(next[i].trim());
  }
  let changed = 0;
  for (const i of editableIndexes()) {
    if (locked[i]) continue;
    const goal = pickUnused(used, rng, pool);
    if (!goal) break;
    if (next[i] !== goal) changed += 1;
    next[i] = goal;
    used.add(goal);
  }
  next[CENTER_INDEX] = "";
  return { cells: next, changed };
}

export function shuffleOneCell(
  cells: string[],
  index: number,
  rng: Rng = Math.random,
  pool: readonly string[] = GOALS_ES,
): string[] {
  if (isCenter(index)) return cells;
  const next = [...cells];
  const used = usedGoals(next, index);
  const current = next[index]?.trim();
  if (current) used.add(current);
  const goal = pickUnused(used, rng, pool);
  if (goal) next[index] = goal;
  next[CENTER_INDEX] = "";
  return next;
}

export function clearBoard(board: BoardState): BoardState {
  return {
    ...board,
    cells: Array.from({ length: CELL_COUNT }, () => ""),
    done: Array.from({ length: CELL_COUNT }, (_, i) => i === CENTER_INDEX),
    locked: Array.from({ length: CELL_COUNT }, () => false),
  };
}

export function emptyCount(cells: string[]): number {
  return editableIndexes().filter((i) => !cells[i]?.trim()).length;
}

export function filledCount(cells: string[]): number {
  return editableIndexes().filter((i) => Boolean(cells[i]?.trim())).length;
}

export function markedCount(done: boolean[]): number {
  return editableIndexes().filter((i) => done[i]).length;
}

export type BoardSnapshot = {
  cells: string[];
  done: boolean[];
  locked: boolean[];
  title: string;
  name: string;
};

export function snapshotBoard(board: BoardSnapshot): BoardSnapshot {
  return {
    cells: [...board.cells],
    done: [...board.done],
    locked: [...board.locked],
    title: board.title,
    name: board.name,
  };
}

export function pushHistory(
  history: BoardSnapshot[],
  snap: BoardSnapshot,
  max = 20,
): BoardSnapshot[] {
  return [...history, snap].slice(-max);
}

export type Line = { kind: "row" | "col" | "diag"; index: number; cells: number[] };

export function allLines(): Line[] {
  const lines: Line[] = [];
  for (let r = 0; r < GRID; r++) {
    lines.push({
      kind: "row",
      index: r,
      cells: Array.from({ length: GRID }, (_, c) => r * GRID + c),
    });
  }
  for (let c = 0; c < GRID; c++) {
    lines.push({
      kind: "col",
      index: c,
      cells: Array.from({ length: GRID }, (_, r) => r * GRID + c),
    });
  }
  lines.push({
    kind: "diag",
    index: 0,
    cells: [0, 6, 12, 18, 24],
  });
  lines.push({
    kind: "diag",
    index: 1,
    cells: [4, 8, 12, 16, 20],
  });
  return lines;
}

export function completedLines(done: boolean[]): Line[] {
  return allLines().filter((line) => line.cells.every((i) => done[i]));
}

export function cellsInCompletedLines(done: boolean[]): Set<number> {
  const set = new Set<number>();
  for (const line of completedLines(done)) {
    for (const i of line.cells) set.add(i);
  }
  return set;
}

export function sanitizeBoard(raw: unknown): BoardState | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<BoardState>;
  const base = defaultBoard();
  const cells = Array.from({ length: CELL_COUNT }, (_, i) =>
    i === CENTER_INDEX ? "" : normalizeCell(String(data.cells?.[i] ?? "")),
  );
  const done = Array.from({ length: CELL_COUNT }, (_, i) =>
    i === CENTER_INDEX ? true : Boolean(data.done?.[i]),
  );
  const locked = Array.from({ length: CELL_COUNT }, (_, i) =>
    i === CENTER_INDEX ? false : Boolean(data.locked?.[i]),
  );
  const theme: ThemeId = [
    "papel",
    "noche",
    "pastel",
    "y2k",
    "lima",
    "oceano",
  ].includes(data.theme as ThemeId)
    ? (data.theme as ThemeId)
    : base.theme;
  const font = sanitizeFont(data.font);
  return {
    v: 1,
    title: normalizeCell(String(data.title ?? base.title)) || base.title,
    name: String(data.name ?? "").slice(0, 40),
    cells,
    done,
    locked,
    theme,
    font,
    background: sanitizeBackground(data.background),
    accentLocked: Boolean(data.accentLocked),
  };
}

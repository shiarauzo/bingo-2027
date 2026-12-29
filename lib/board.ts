import {
  type BackgroundState,
  defaultBackground,
  sanitizeBackground,
} from "./backgrounds";
import { type CritterId, critterFor, sanitizeCritter } from "./critters";
import { GOALS_ES } from "./goals";

export type GridSize = 4 | 5;

export const GRID = 5;
export const CELL_COUNT = GRID * GRID;
export const CENTER_INDEX = 12;
export const MAX_CHARS = 54;
export const MAX_CHARS_5 = 42;
export const MAX_CHARS_4 = 54;

export function maxChars(grid: GridSize): number {
  return grid === 4 ? MAX_CHARS_4 : MAX_CHARS_5;
}
export const STORAGE_KEY = "bingo-2027";

export function asGrid(value: unknown): GridSize {
  return value === 4 ? 4 : 5;
}

export function cellCount(grid: GridSize): number {
  return grid * grid;
}

export function centerIndex(grid: GridSize): number | null {
  return grid === 5 ? CENTER_INDEX : null;
}

export function gridOf(values: { length: number }): GridSize {
  return values.length === 16 ? 4 : 5;
}

export function isCenter(index: number, grid: GridSize = 5): boolean {
  const center = centerIndex(grid);
  return center != null && index === center;
}

export function editableIndexes(grid: GridSize = 5): number[] {
  const center = centerIndex(grid);
  return Array.from({ length: cellCount(grid) }, (_, i) => i).filter(
    (i) => i !== center,
  );
}

export function editableCount(grid: GridSize = 5): number {
  return editableIndexes(grid).length;
}

export function cellNumber(index: number, grid: GridSize = 5): number {
  const center = centerIndex(grid);
  if (center == null || index < center) return index + 1;
  return index;
}

export type ThemeId =
  | "papel"
  | "noche"
  | "pastel"
  | "y2k"
  | "lima"
  | "oceano";

export type FontId = "bricolage" | "clara" | "jakarta" | "grotesk" | "mono";

const FONT_IDS: FontId[] = ["bricolage", "clara", "jakarta", "grotesk", "mono"];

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
  grid: GridSize;
  title: string;
  name: string;
  cells: string[];
  done: boolean[];
  locked: boolean[];
  theme: ThemeId;
  font: FontId;
  background: BackgroundState;
  accentLocked: boolean;
  critter?: CritterId;
};

export type Rng = () => number;

function emptyCells(grid: GridSize): string[] {
  return Array.from({ length: cellCount(grid) }, () => "");
}

function emptyDone(grid: GridSize): boolean[] {
  const center = centerIndex(grid);
  return Array.from({ length: cellCount(grid) }, (_, i) => i === center);
}

function emptyLocked(grid: GridSize): boolean[] {
  return Array.from({ length: cellCount(grid) }, () => false);
}

function freezeCenterText(cells: string[], grid: GridSize) {
  const center = centerIndex(grid);
  if (center != null) cells[center] = "";
}

export function defaultBoard(): BoardState {
  return {
    v: 1,
    grid: 5,
    title: "Mi Bingo 2027",
    name: "",
    cells: emptyCells(5),
    done: emptyDone(5),
    locked: emptyLocked(5),
    theme: "papel",
    font: "bricolage",
    background: defaultBackground(),
    accentLocked: false,
    critter: undefined,
  };
}

export function resizeGrid(board: BoardState, nextGrid: GridSize): BoardState {
  const from = asGrid(board.grid);
  if (from === nextGrid) return { ...board, grid: nextGrid };
  const texts = editableIndexes(from).map((i) => board.cells[i] ?? "");
  const dones = editableIndexes(from).map((i) => Boolean(board.done[i]));
  const locks = editableIndexes(from).map((i) => Boolean(board.locked[i]));
  const cells = emptyCells(nextGrid);
  const done = emptyDone(nextGrid);
  const locked = emptyLocked(nextGrid);
  editableIndexes(nextGrid).forEach((idx, i) => {
    cells[idx] = texts[i] ?? "";
    done[idx] = dones[i] ?? false;
    locked[idx] = locks[i] ?? false;
  });
  return { ...board, grid: nextGrid, cells, done, locked };
}

export function normalizeCell(value: string, limit = MAX_CHARS): string {
  return value.replace(/\s+/g, " ").trim().slice(0, limit);
}

export function usedGoals(cells: string[], skipIndex?: number): Set<string> {
  const grid = gridOf(cells);
  const center = centerIndex(grid);
  const used = new Set<string>();
  cells.forEach((cell, i) => {
    if (i === skipIndex || i === center) return;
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
  const grid = gridOf(cells);
  const next = [...cells];
  const used = usedGoals(next);
  let filled = 0;
  for (const i of editableIndexes(grid)) {
    if (locked[i]) continue;
    if (next[i]?.trim()) continue;
    const goal = pickUnused(used, rng, pool);
    if (!goal) break;
    next[i] = goal;
    used.add(goal);
    filled += 1;
  }
  freezeCenterText(next, grid);
  return { cells: next, filled };
}

export function rerollUnlockedCells(
  cells: string[],
  locked: boolean[],
  rng: Rng = Math.random,
  pool: readonly string[] = GOALS_ES,
): { cells: string[]; changed: number } {
  const grid = gridOf(cells);
  const next = [...cells];
  const used = new Set<string>();
  for (const i of editableIndexes(grid)) {
    if (locked[i] && next[i]?.trim()) used.add(next[i].trim());
  }
  let changed = 0;
  for (const i of editableIndexes(grid)) {
    if (locked[i]) continue;
    const goal = pickUnused(used, rng, pool);
    if (!goal) break;
    if (next[i] !== goal) changed += 1;
    next[i] = goal;
    used.add(goal);
  }
  freezeCenterText(next, grid);
  return { cells: next, changed };
}

export function shuffleOneCell(
  cells: string[],
  index: number,
  rng: Rng = Math.random,
  pool: readonly string[] = GOALS_ES,
): string[] {
  const grid = gridOf(cells);
  if (isCenter(index, grid)) return cells;
  const next = [...cells];
  const used = usedGoals(next, index);
  const current = next[index]?.trim();
  if (current) used.add(current);
  const goal = pickUnused(used, rng, pool);
  if (goal) next[index] = goal;
  freezeCenterText(next, grid);
  return next;
}

export function clearBoard(board: BoardState): BoardState {
  const grid = asGrid(board.grid);
  return {
    ...board,
    grid,
    cells: emptyCells(grid),
    done: emptyDone(grid),
    locked: emptyLocked(grid),
  };
}

export function emptyCount(cells: string[]): number {
  return editableIndexes(gridOf(cells)).filter((i) => !cells[i]?.trim()).length;
}

export function filledCount(cells: string[]): number {
  return editableIndexes(gridOf(cells)).filter((i) =>
    Boolean(cells[i]?.trim()),
  ).length;
}

export function markedCount(done: boolean[]): number {
  return editableIndexes(gridOf(done)).filter((i) => done[i]).length;
}

export type BoardSnapshot = {
  cells: string[];
  done: boolean[];
  locked: boolean[];
  title: string;
  name: string;
  grid: GridSize;
};

export function snapshotBoard(board: BoardSnapshot): BoardSnapshot {
  return {
    cells: [...board.cells],
    done: [...board.done],
    locked: [...board.locked],
    title: board.title,
    name: board.name,
    grid: asGrid(board.grid),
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

export function allLines(grid: GridSize = 5): Line[] {
  const lines: Line[] = [];
  for (let r = 0; r < grid; r++) {
    lines.push({
      kind: "row",
      index: r,
      cells: Array.from({ length: grid }, (_, c) => r * grid + c),
    });
  }
  for (let c = 0; c < grid; c++) {
    lines.push({
      kind: "col",
      index: c,
      cells: Array.from({ length: grid }, (_, r) => r * grid + c),
    });
  }
  lines.push({
    kind: "diag",
    index: 0,
    cells: Array.from({ length: grid }, (_, i) => i * grid + i),
  });
  lines.push({
    kind: "diag",
    index: 1,
    cells: Array.from({ length: grid }, (_, i) => i * grid + (grid - 1 - i)),
  });
  return lines;
}

export function completedLines(done: boolean[]): Line[] {
  return allLines(gridOf(done)).filter((line) =>
    line.cells.every((i) => done[i]),
  );
}

export function cellsInCompletedLines(done: boolean[]): Set<number> {
  const set = new Set<number>();
  for (const line of completedLines(done)) {
    for (const i of line.cells) set.add(i);
  }
  return set;
}

function readGrid(data: Partial<BoardState>): GridSize {
  if (data.grid === 4 || data.grid === 5) return data.grid;
  if (Array.isArray(data.cells) && data.cells.length === 16) return 4;
  return 5;
}

export function packBoard(board: BoardState): BoardState {
  const packed = sanitizeBoard({
    v: 1,
    grid: board.grid,
    title: board.title,
    name: board.name,
    cells: board.cells,
    done: board.done,
    locked: board.locked,
    theme: board.theme,
    font: board.font,
    background: board.background,
    accentLocked: board.accentLocked,
    critter: critterFor(board.name, board.critter) ?? undefined,
  });
  if (!packed) throw new Error("Invalid board");
  return packed;
}

export function sanitizeBoard(raw: unknown): BoardState | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<BoardState>;
  const base = defaultBoard();
  const grid = readGrid(data);
  const center = centerIndex(grid);
  const n = cellCount(grid);
  const cells = Array.from({ length: n }, (_, i) =>
    i === center ? "" : normalizeCell(String(data.cells?.[i] ?? ""), maxChars(grid)),
  );
  const done = Array.from({ length: n }, (_, i) =>
    i === center ? true : Boolean(data.done?.[i]),
  );
  const locked = Array.from({ length: n }, (_, i) =>
    i === center ? false : Boolean(data.locked?.[i]),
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
    grid,
    title: normalizeCell(String(data.title ?? base.title)) || base.title,
    name: String(data.name ?? "").slice(0, 40),
    cells,
    done,
    locked,
    theme,
    font,
    background: sanitizeBackground(data.background),
    accentLocked: Boolean(data.accentLocked),
    critter: sanitizeCritter(data.critter),
  };
}

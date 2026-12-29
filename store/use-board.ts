"use client";

import { create } from "zustand";
import {
  STORAGE_KEY,
  type BoardSnapshot,
  type BoardState,
  type GridSize,
  maxChars,
  type FontId,
  type ThemeId,
  asGrid,
  centerIndex,
  clearBoard,
  defaultBoard,
  fillEmptyCells,
  filledCount,
  gridOf,
  isCenter,
  markedCount,
  pushHistory,
  rerollUnlockedCells,
  resizeGrid,
  sanitizeBoard,
  shuffleOneCell,
  snapshotBoard,
} from "@/lib/board";
import {
  backgroundGroup,
  type BackgroundState,
} from "@/lib/backgrounds";
import {
  noteExistingBoard,
  track,
  trackBoardCreated,
} from "@/lib/analytics";
import { type CritterId, critterFor, rerollCritter } from "@/lib/critters";
import { goalsFor } from "@/lib/goals";
import { readShareLocation } from "@/lib/share";
import { useLocaleStore } from "./use-locale";

export type Mode = "edit" | "check";

type Store = BoardState & {
  readOnly: boolean;
  hydrated: boolean;
  mode: Mode;
  history: BoardSnapshot[];
  shareError: boolean;
  hydrate: () => void;
  dismissShareError: () => void;
  undo: () => boolean;
  setTitle: (title: string) => void;
  setName: (name: string) => void;
  setCell: (index: number, value: string) => void;
  clearCell: (index: number) => void;
  toggleDone: (index: number) => void;
  toggleLock: (index: number) => void;
  fillEmpty: () => number;
  rerollAll: () => number;
  shuffleCell: (index: number) => void;
  clear: () => void;
  setTheme: (theme: ThemeId) => void;
  setFont: (font: FontId) => void;
  setBackground: (background: BackgroundState) => void;
  setCritter: (critter: CritterId | undefined) => void;
  rerollCritter: () => void;
  setGrid: (grid: GridSize) => void;
  setMode: (mode: Mode) => void;
  startMine: () => void;
};

function persist(board: BoardState, readOnly: boolean) {
  if (readOnly || typeof window === "undefined") return;
  const payload: BoardState = {
    v: 1,
    grid: asGrid(board.grid),
    title: board.title,
    name: board.name,
    cells: board.cells,
    done: board.done,
    locked: board.locked,
    theme: board.theme,
    font: board.font,
    background: board.background,
    accentLocked: board.accentLocked,
    critter: board.critter,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function loadLocal(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultBoard();
    return sanitizeBoard(JSON.parse(raw)) ?? defaultBoard();
  } catch {
    return defaultBoard();
  }
}

function remember(get: () => Store, set: (partial: Partial<Store>) => void) {
  set({ history: pushHistory(get().history, snapshotBoard(get())) });
}

function freezeDone(done: boolean[], grid: GridSize) {
  const center = centerIndex(grid);
  if (center != null) done[center] = true;
}

export const useBoardStore = create<Store>((set, get) => ({
  ...defaultBoard(),
  readOnly: false,
  hydrated: false,
  mode: "edit",
  history: [],
  shareError: false,
  hydrate: () => {
    if (typeof window === "undefined") return;
    const shared = readShareLocation(window.location);
    if (shared.kind === "board") {
      set({
        ...shared.board,
        readOnly: true,
        hydrated: true,
        mode: "check",
        history: [],
        shareError: false,
      });
      return;
    }
    if (shared.kind === "bad") {
      const local = loadLocal();
      if (filledCount(local.cells) > 0) noteExistingBoard();
      set({
        ...local,
        readOnly: false,
        hydrated: true,
        mode: "edit",
        history: [],
        shareError: true,
      });
      return;
    }
    if (get().hydrated) return;
    const local = loadLocal();
    if (filledCount(local.cells) > 0) noteExistingBoard();
    set({
      ...local,
      readOnly: false,
      hydrated: true,
      mode: "edit",
      history: [],
      shareError: false,
    });
  },
  dismissShareError: () => {
    if (typeof window !== "undefined") {
      history.replaceState(null, "", window.location.pathname);
    }
    set({ shareError: false });
  },
  undo: () => {
    if (get().readOnly) return false;
    const history = get().history;
    if (history.length === 0) return false;
    const past = history[history.length - 1];
    set({
      cells: past.cells,
      done: past.done,
      locked: past.locked,
      title: past.title,
      name: past.name,
      grid: asGrid(past.grid ?? gridOf(past.cells)),
      history: history.slice(0, -1),
    });
    persist({ ...get() }, false);
    return true;
  },
  setTitle: (title) => {
    const { readOnly } = get();
    if (readOnly) return;
    set({ title: title.slice(0, 48) });
    persist({ ...get() }, false);
  },
  setName: (name) => {
    if (get().readOnly) return;
    set({ name: name.slice(0, 40) });
    persist({ ...get() }, false);
  },
  setCell: (index, value) => {
    const grid = asGrid(get().grid);
    if (get().readOnly || isCenter(index, grid)) return;
    const cells = [...get().cells];
    cells[index] = value.slice(0, maxChars(grid));
    const center = centerIndex(grid);
    if (center != null) cells[center] = "";
    set({ cells });
    persist({ ...get() }, false);
    if (cells[index]?.trim()) trackBoardCreated();
  },
  clearCell: (index) => {
    const grid = asGrid(get().grid);
    if (get().readOnly || isCenter(index, grid)) return;
    if (!get().cells[index]) return;
    remember(get, set);
    const cells = [...get().cells];
    cells[index] = "";
    const center = centerIndex(grid);
    if (center != null) cells[center] = "";
    set({ cells });
    persist({ ...get() }, false);
  },
  toggleDone: (index) => {
    const grid = asGrid(get().grid);
    if (isCenter(index, grid)) return;
    if (get().readOnly) return;
    remember(get, set);
    const done = [...get().done];
    done[index] = !done[index];
    freezeDone(done, grid);
    set({ done });
    persist({ ...get() }, false);
    if (done[index]) track("cell_marked", { count: markedCount(done) });
  },
  toggleLock: (index) => {
    if (get().readOnly || isCenter(index, asGrid(get().grid))) return;
    const locked = [...get().locked];
    locked[index] = !locked[index];
    set({ locked });
    persist({ ...get() }, false);
  },
  fillEmpty: () => {
    if (get().readOnly) return 0;
    remember(get, set);
    const pool = goalsFor(useLocaleStore.getState().locale);
    const { cells, filled } = fillEmptyCells(
      get().cells,
      get().locked,
      Math.random,
      pool,
    );
    set({ cells });
    persist({ ...get() }, false);
    if (filled) {
      trackBoardCreated();
      track("random_filled");
    }
    return filled;
  },
  rerollAll: () => {
    if (get().readOnly) return 0;
    remember(get, set);
    const pool = goalsFor(useLocaleStore.getState().locale);
    const { cells, changed } = rerollUnlockedCells(
      get().cells,
      get().locked,
      Math.random,
      pool,
    );
    set({ cells });
    persist({ ...get() }, false);
    if (changed) {
      trackBoardCreated();
      track("random_filled");
    }
    return changed;
  },
  shuffleCell: (index) => {
    if (get().readOnly || isCenter(index, asGrid(get().grid))) return;
    remember(get, set);
    const pool = goalsFor(useLocaleStore.getState().locale);
    const cells = shuffleOneCell(get().cells, index, Math.random, pool);
    set({ cells });
    persist({ ...get() }, false);
    if (cells[index]?.trim()) trackBoardCreated();
  },
  clear: () => {
    if (get().readOnly) return;
    remember(get, set);
    const next = clearBoard(get());
    set({ ...next });
    persist(next, false);
  },
  setTheme: (theme) => {
    if (get().readOnly) return;
    set({ theme, accentLocked: true });
    persist({ ...get() }, false);
    track("board_color_changed", { id: theme });
  },
  setFont: (font) => {
    if (get().readOnly) return;
    set({ font });
    persist({ ...get() }, false);
    track("font_changed", { id: font });
  },
  setBackground: (background) => {
    if (get().readOnly) return;
    set({ background, accentLocked: false });
    persist({ ...get() }, false);
    track("background_changed", {
      group: backgroundGroup(background),
      id: background.id,
    });
  },
  setCritter: (critter) => {
    if (get().readOnly) return;
    set({ critter });
    persist({ ...get() }, false);
  },
  rerollCritter: () => {
    if (get().readOnly) return;
    const name = get().name;
    const current = critterFor(name, get().critter);
    if (!current) return;
    set({ critter: rerollCritter(current) });
    persist({ ...get() }, false);
  },
  setGrid: (grid) => {
    if (get().readOnly) return;
    if (asGrid(get().grid) === grid) return;
    remember(get, set);
    const next = resizeGrid(get(), grid);
    set({ ...next });
    persist(next, false);
    track("board_size_changed", { size: grid });
  },
  setMode: (mode) => set({ mode }),
  startMine: () => {
    if (typeof window !== "undefined") {
      history.replaceState(null, "", "/crear");
    }
    const local = loadLocal();
    set({
      ...local,
      readOnly: false,
      hydrated: true,
      mode: "edit",
      history: [],
      shareError: false,
    });
  },
}));

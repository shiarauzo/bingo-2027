"use client";

import { create } from "zustand";
import {
  CENTER_INDEX,
  STORAGE_KEY,
  type BoardSnapshot,
  type BoardState,
  MAX_CHARS,
  type FontId,
  type ThemeId,
  clearBoard,
  defaultBoard,
  fillEmptyCells,
  isCenter,
  pushHistory,
  rerollUnlockedCells,
  sanitizeBoard,
  shuffleOneCell,
  snapshotBoard,
} from "@/lib/board";
import type { BackgroundState } from "@/lib/backgrounds";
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
  setMode: (mode: Mode) => void;
  startMine: () => void;
};

function persist(board: BoardState, readOnly: boolean) {
  if (readOnly || typeof window === "undefined") return;
  const payload: BoardState = {
    v: 1,
    title: board.title,
    name: board.name,
    cells: board.cells,
    done: board.done,
    locked: board.locked,
    theme: board.theme,
    font: board.font,
    background: board.background,
    accentLocked: board.accentLocked,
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
    if (get().readOnly || isCenter(index)) return;
    const cells = [...get().cells];
    cells[index] = value.slice(0, MAX_CHARS);
    cells[CENTER_INDEX] = "";
    set({ cells });
    persist({ ...get() }, false);
  },
  clearCell: (index) => {
    if (get().readOnly || isCenter(index)) return;
    if (!get().cells[index]) return;
    remember(get, set);
    const cells = [...get().cells];
    cells[index] = "";
    cells[CENTER_INDEX] = "";
    set({ cells });
    persist({ ...get() }, false);
  },
  toggleDone: (index) => {
    if (isCenter(index)) return;
    if (get().readOnly) return;
    remember(get, set);
    const done = [...get().done];
    done[index] = !done[index];
    done[CENTER_INDEX] = true;
    set({ done });
    persist({ ...get() }, false);
  },
  toggleLock: (index) => {
    if (get().readOnly || isCenter(index)) return;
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
    return changed;
  },
  shuffleCell: (index) => {
    if (get().readOnly || isCenter(index)) return;
    remember(get, set);
    const pool = goalsFor(useLocaleStore.getState().locale);
    const cells = shuffleOneCell(get().cells, index, Math.random, pool);
    set({ cells });
    persist({ ...get() }, false);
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
  },
  setFont: (font) => {
    if (get().readOnly) return;
    set({ font });
    persist({ ...get() }, false);
  },
  setBackground: (background) => {
    if (get().readOnly) return;
    set({ background, accentLocked: false });
    persist({ ...get() }, false);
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

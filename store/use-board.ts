"use client";

import { create } from "zustand";
import {
  CENTER_INDEX,
  STORAGE_KEY,
  type BoardState,
  MAX_CHARS,
  type FontId,
  type ThemeId,
  clearBoard,
  defaultBoard,
  fillEmptyCells,
  isCenter,
  rerollUnlockedCells,
  sanitizeBoard,
  shuffleOneCell,
} from "@/lib/board";
import type { BackgroundState } from "@/lib/backgrounds";
import { boardFromHash } from "@/lib/share";

export type Mode = "edit" | "check";

type Store = BoardState & {
  readOnly: boolean;
  hydrated: boolean;
  mode: Mode;
  hydrate: () => void;
  setTitle: (title: string) => void;
  setName: (name: string) => void;
  setCell: (index: number, value: string) => void;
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

export const useBoardStore = create<Store>((set, get) => ({
  ...defaultBoard(),
  readOnly: false,
  hydrated: false,
  mode: "edit",
  hydrate: () => {
    if (typeof window === "undefined") return;
    const shared = boardFromHash(window.location.hash);
    if (shared) {
      set({ ...shared, readOnly: true, hydrated: true, mode: "check" });
      return;
    }
    if (get().hydrated) return;
    const local = loadLocal();
    set({ ...local, readOnly: false, hydrated: true, mode: "edit" });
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
  toggleDone: (index) => {
    if (isCenter(index)) return;
    if (get().readOnly) return;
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
    const { cells, filled } = fillEmptyCells(get().cells, get().locked);
    set({ cells });
    persist({ ...get() }, false);
    return filled;
  },
  rerollAll: () => {
    if (get().readOnly) return 0;
    const { cells, changed } = rerollUnlockedCells(get().cells, get().locked);
    set({ cells });
    persist({ ...get() }, false);
    return changed;
  },
  shuffleCell: (index) => {
    if (get().readOnly || isCenter(index)) return;
    const cells = shuffleOneCell(get().cells, index);
    set({ cells });
    persist({ ...get() }, false);
  },
  clear: () => {
    if (get().readOnly) return;
    const next = clearBoard(get());
    set({ ...next });
    persist(next, false);
  },
  setTheme: (theme) => {
    if (get().readOnly) return;
    set({ theme });
    persist({ ...get() }, false);
  },
  setFont: (font) => {
    if (get().readOnly) return;
    set({ font });
    persist({ ...get() }, false);
  },
  setBackground: (background) => {
    if (get().readOnly) return;
    set({ background });
    persist({ ...get() }, false);
  },
  setMode: (mode) => set({ mode }),
  startMine: () => {
    if (typeof window !== "undefined") {
      history.replaceState(null, "", window.location.pathname);
    }
    const local = loadLocal();
    set({ ...local, readOnly: false, hydrated: true, mode: "edit" });
  },
}));

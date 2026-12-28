"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import {
  asGrid,
  cellCount,
  cellsInCompletedLines,
  isCenter,
  type GridSize,
} from "@/lib/board";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { BingoCell } from "./bingo-cell";
import { useSheetEdit } from "./sheet";

function staggerFor(index: number, grid: GridSize) {
  const row = Math.floor(index / grid);
  const col = index % grid;
  const mid = (grid - 1) / 2;
  const ring = Math.max(Math.abs(row - mid), Math.abs(col - mid));
  return `${[0, 32, 68][Math.min(Math.floor(ring), 2)]}ms`;
}

function stepIndex(
  index: number,
  key: string,
  grid: GridSize,
): number | null {
  const last = grid - 1;
  const row = Math.floor(index / grid);
  const col = index % grid;
  let nextRow = row;
  let nextCol = col;
  if (key === "ArrowLeft") nextCol -= 1;
  else if (key === "ArrowRight") nextCol += 1;
  else if (key === "ArrowUp") nextRow -= 1;
  else if (key === "ArrowDown") nextRow += 1;
  else return null;
  if (nextRow < 0 || nextRow > last || nextCol < 0 || nextCol > last) {
    return null;
  }
  let next = nextRow * grid + nextCol;
  if (isCenter(next, grid)) {
    if (key === "ArrowLeft") nextCol -= 1;
    if (key === "ArrowRight") nextCol += 1;
    if (key === "ArrowUp") nextRow -= 1;
    if (key === "ArrowDown") nextRow += 1;
    if (nextRow < 0 || nextRow > last || nextCol < 0 || nextCol > last) {
      return null;
    }
    next = nextRow * grid + nextCol;
  }
  return next;
}

function focusCell(index: number) {
  const root = document.querySelector<HTMLElement>(`[data-index="${index}"]`);
  const field = root?.querySelector<HTMLElement>("textarea, button, .cell");
  (field ?? root)?.focus();
}

type Props = {
  onEditCell?: (index: number) => void;
};

export function BingoGrid({ onEditCell }: Props) {
  const grid = asGrid(useBoardStore((s) => s.grid));
  const done = useBoardStore((s) => s.done);
  const inLine = cellsInCompletedLines(done);
  const copy = useCopy();
  const sheetEdit = useSheetEdit();
  const [enter, setEnter] = useState(true);
  const n = cellCount(grid);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduce ? 220 : 280;
    const timer = window.setTimeout(() => setEnter(false), wait);
    return () => window.clearTimeout(timer);
  }, [grid]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-index]",
    );
    if (!current) return;
    const index = Number(current.dataset.index);
    if (Number.isNaN(index)) return;
    const next = stepIndex(index, event.key, grid);
    if (next == null) return;
    event.preventDefault();
    focusCell(next);
  };

  return (
    <div
      className="board"
      role="grid"
      aria-label={copy.gridAria}
      data-grid={grid}
      data-enter={enter ? "true" : undefined}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: n }, (_, i) => (
        <BingoCell
          key={`${grid}-${i}`}
          index={i}
          inLine={inLine.has(i)}
          stagger={staggerFor(i, grid)}
          sheetEdit={sheetEdit}
          onEditCell={onEditCell}
        />
      ))}
    </div>
  );
}

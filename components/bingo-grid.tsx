"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { CELL_COUNT, cellsInCompletedLines, isCenter } from "@/lib/board";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { BingoCell } from "./bingo-cell";
import { useSheetEdit } from "./sheet";

function staggerFor(index: number) {
  const row = Math.floor(index / 5);
  const col = index % 5;
  const ring = Math.max(Math.abs(row - 2), Math.abs(col - 2));
  return `${[0, 32, 68][ring]}ms`;
}

function stepIndex(index: number, key: string): number | null {
  const row = Math.floor(index / 5);
  const col = index % 5;
  let nextRow = row;
  let nextCol = col;
  if (key === "ArrowLeft") nextCol -= 1;
  else if (key === "ArrowRight") nextCol += 1;
  else if (key === "ArrowUp") nextRow -= 1;
  else if (key === "ArrowDown") nextRow += 1;
  else return null;
  if (nextRow < 0 || nextRow > 4 || nextCol < 0 || nextCol > 4) return null;
  let next = nextRow * 5 + nextCol;
  if (isCenter(next)) {
    if (key === "ArrowLeft") nextCol -= 1;
    if (key === "ArrowRight") nextCol += 1;
    if (key === "ArrowUp") nextRow -= 1;
    if (key === "ArrowDown") nextRow += 1;
    if (nextRow < 0 || nextRow > 4 || nextCol < 0 || nextCol > 4) return null;
    next = nextRow * 5 + nextCol;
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
  const done = useBoardStore((s) => s.done);
  const inLine = cellsInCompletedLines(done);
  const copy = useCopy();
  const sheetEdit = useSheetEdit();
  const [enter, setEnter] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduce ? 220 : 280;
    const timer = window.setTimeout(() => setEnter(false), wait);
    return () => window.clearTimeout(timer);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-index]",
    );
    if (!current) return;
    const index = Number(current.dataset.index);
    if (Number.isNaN(index)) return;
    const next = stepIndex(index, event.key);
    if (next == null) return;
    event.preventDefault();
    focusCell(next);
  };

  return (
    <div
      className="board"
      role="grid"
      aria-label={copy.gridAria}
      data-enter={enter ? "true" : undefined}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: CELL_COUNT }, (_, i) => (
        <BingoCell
          key={i}
          index={i}
          inLine={inLine.has(i)}
          stagger={staggerFor(i)}
          sheetEdit={sheetEdit}
          onEditCell={onEditCell}
        />
      ))}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { CELL_COUNT, cellsInCompletedLines } from "@/lib/board";
import { useBoardStore } from "@/store/use-board";
import { BingoCell } from "./bingo-cell";

function staggerFor(index: number) {
  const row = Math.floor(index / 5);
  const col = index % 5;
  const ring = Math.max(Math.abs(row - 2), Math.abs(col - 2));
  return `${[0, 32, 68][ring]}ms`;
}

export function BingoGrid() {
  const done = useBoardStore((s) => s.done);
  const inLine = cellsInCompletedLines(done);
  const [enter, setEnter] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduce ? 220 : 280;
    const timer = window.setTimeout(() => setEnter(false), wait);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className="board"
      role="grid"
      aria-label="Bingo de metas, cinco por cinco"
      data-enter={enter ? "true" : undefined}
    >
      {Array.from({ length: CELL_COUNT }, (_, i) => (
        <BingoCell
          key={i}
          index={i}
          inLine={inLine.has(i)}
          stagger={staggerFor(i)}
        />
      ))}
    </div>
  );
}

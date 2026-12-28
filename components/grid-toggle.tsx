"use client";

import type { GridSize } from "@/lib/board";
import { useCopy } from "@/store/use-locale";

type Props = {
  grid: GridSize;
  onGrid: (grid: GridSize) => void;
  disabled?: boolean;
};

export function GridToggle({ grid, onGrid, disabled }: Props) {
  const copy = useCopy();
  return (
    <div className="segment" role="group" aria-label={copy.grid}>
      <button
        type="button"
        className={grid === 4 ? "is-on" : ""}
        aria-pressed={grid === 4}
        disabled={disabled}
        onClick={() => onGrid(4)}
      >
        4×4
      </button>
      <button
        type="button"
        className={grid === 5 ? "is-on" : ""}
        aria-pressed={grid === 5}
        disabled={disabled}
        onClick={() => onGrid(5)}
      >
        5×5
      </button>
    </div>
  );
}

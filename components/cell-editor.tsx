"use client";

import { useEffect, useRef } from "react";
import {
  asGrid,
  cellCount,
  cellNumber,
  isCenter,
  maxChars,
} from "@/lib/board";
import { toastUndo } from "@/lib/undo-toast";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { IconDice, IconLock } from "./icons";
import { Sheet } from "./sheet";

type Props = {
  index: number | null;
  onIndexChange: (index: number | null) => void;
};

function nextEditable(index: number, grid: ReturnType<typeof asGrid>) {
  const n = cellCount(grid);
  for (let step = 1; step < n; step++) {
    const next = (index + step) % n;
    if (!isCenter(next, grid)) return next;
  }
  return index;
}

export function CellEditor({ index, onIndexChange }: Props) {
  const grid = asGrid(useBoardStore((s) => s.grid));
  const text = useBoardStore((s) => (index == null ? "" : s.cells[index]));
  const locked = useBoardStore((s) => (index == null ? false : s.locked[index]));
  const setCell = useBoardStore((s) => s.setCell);
  const clearCell = useBoardStore((s) => s.clearCell);
  const shuffleCell = useBoardStore((s) => s.shuffleCell);
  const toggleLock = useBoardStore((s) => s.toggleLock);
  const copy = useCopy();
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (index == null) return;
    const id = window.setTimeout(() => fieldRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [index]);

  const open = index != null;
  const limit = maxChars(grid);
  const nearLimit = text.length >= limit - 8;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onIndexChange(null);
      }}
      title={index == null ? copy.cell : copy.cellN(cellNumber(index, grid))}
    >
      {index == null ? null : (
        <>
          <label className="field field-sheet">
            <textarea
              ref={fieldRef}
              className="cell-sheet-input"
              value={text}
              maxLength={limit}
              rows={4}
              enterKeyHint="done"
              aria-label={copy.cellGoalAria(cellNumber(index, grid))}
              placeholder={copy.writeGoal}
              onChange={(e) => setCell(index, e.target.value.slice(0, limit))}
            />
            {nearLimit ? (
              <span className="char-count is-visible">
                {text.length}/{limit}
              </span>
            ) : null}
          </label>
          <div className="cell-sheet-tools">
            <button
              type="button"
              className="btn"
              onClick={() => shuffleCell(index)}
            >
              <IconDice size={16} />
              {copy.another}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (!text) return;
                clearCell(index);
                toastUndo(copy.emptyCell);
              }}
            >
              {copy.erase}
            </button>
            <button
              type="button"
              className={`btn ${locked ? "is-on" : ""}`}
              aria-pressed={locked}
              onClick={() => toggleLock(index)}
            >
              <IconLock size={16} />
              {locked ? copy.locked : copy.lock}
            </button>
          </div>
          <div className="dialog-actions">
            <button
              type="button"
              className="btn"
              onClick={() => onIndexChange(nextEditable(index, grid))}
            >
              {copy.next}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onIndexChange(null)}
            >
              {copy.done}
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}

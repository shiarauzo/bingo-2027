"use client";

import { useEffect, useRef } from "react";
import { CENTER_INDEX, MAX_CHARS, isCenter } from "@/lib/board";
import { toastUndo } from "@/lib/undo-toast";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { IconDice, IconLock } from "./icons";
import { Sheet } from "./sheet";

type Props = {
  index: number | null;
  onIndexChange: (index: number | null) => void;
};

function cellNumber(index: number) {
  return index < CENTER_INDEX ? index + 1 : index;
}

function nextEditable(index: number) {
  for (let step = 1; step < 25; step++) {
    const next = (index + step) % 25;
    if (!isCenter(next)) return next;
  }
  return index;
}

export function CellEditor({ index, onIndexChange }: Props) {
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

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onIndexChange(null);
      }}
      title={index == null ? copy.cell : copy.cellN(cellNumber(index))}
    >
      {index == null ? null : (
        <>
          <label className="field field-sheet">
            <textarea
              ref={fieldRef}
              className="cell-sheet-input"
              value={text}
              maxLength={MAX_CHARS}
              rows={4}
              enterKeyHint="done"
              aria-label={copy.cellGoalAria(cellNumber(index))}
              placeholder={copy.writeGoal}
              onChange={(e) => setCell(index, e.target.value)}
            />
            <span className="char-count is-visible">
              {text.length}/{MAX_CHARS}
            </span>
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
              onClick={() => onIndexChange(nextEditable(index))}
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

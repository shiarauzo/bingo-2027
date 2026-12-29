"use client";

import type { Mode } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";

type Props = {
  mode: Mode;
  onMode: (mode: Mode) => void;
};

export function ModeToggle({ mode, onMode }: Props) {
  const copy = useCopy();
  return (
    <div className="segment mode-toggle" role="group" aria-label={copy.mode}>
      <button
        type="button"
        className={mode === "edit" ? "is-on" : ""}
        aria-pressed={mode === "edit"}
        onClick={() => onMode("edit")}
      >
        {copy.edit}
      </button>
      <button
        type="button"
        className={mode === "check" ? "is-on" : ""}
        aria-pressed={mode === "check"}
        onClick={() => onMode("check")}
      >
        {copy.mark}
      </button>
    </div>
  );
}

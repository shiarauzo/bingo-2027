"use client";

import { Popover } from "@base-ui/react/popover";
import type { BackgroundState } from "@/lib/backgrounds";
import { type FontId, type GridSize, type ThemeId, editableCount } from "@/lib/board";
import type { Mode } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { GridToggle } from "./grid-toggle";
import { IconMore } from "./icons";
import { LangToggle } from "./lang-toggle";
import { LookPanel } from "./look-panel";
import { Sheet, useNarrow } from "./sheet";

type LookProps = {
  theme: ThemeId;
  font: FontId;
  background: BackgroundState;
  grid: GridSize;
  onTheme: (id: ThemeId) => void;
  onFont: (id: FontId) => void;
  onBackground: (next: BackgroundState) => void;
  onGrid: (grid: GridSize) => void;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: Mode;
  filled: number;
  marked: number;
  lookOpen: boolean;
  onLookOpenChange: (open: boolean) => void;
  onMode: (mode: Mode) => void;
  onRandom: () => void;
  onReroll: () => void;
  onClear: () => void;
  look: LookProps;
};

function MoreBody({
  mode,
  filled,
  marked,
  lookOpen,
  onLookOpenChange,
  onMode,
  onRandom,
  onReroll,
  onClear,
  look,
}: Omit<Props, "open" | "onOpenChange">) {
  const copy = useCopy();
  const total = editableCount(look.grid);
  const progress = mode === "check" ? `${marked}/${total}` : `${filled}/${total}`;
  const progressLabel =
    mode === "check"
      ? copy.markedOf(marked, total)
      : copy.filledOf(filled, total);

  return (
    <div className="more">
      <div className="more-mode">
        <div className="segment" role="group" aria-label={copy.mode}>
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
        <span className="stat" aria-live="polite" aria-label={progressLabel}>
          {progress}
        </span>
      </div>
      <div className="more-list">
        <div className="more-grid">
          <GridToggle grid={look.grid} onGrid={look.onGrid} />
        </div>
        <button type="button" className="more-row" onClick={onRandom}>
          <span>{copy.random}</span>
          <span className="more-hint">{copy.randomHint}</span>
        </button>
        <button type="button" className="more-row" onClick={onReroll}>
          {copy.fillAll}
        </button>
        <button
          type="button"
          className={`more-row ${lookOpen ? "is-on" : ""}`}
          aria-expanded={lookOpen}
          onClick={() => onLookOpenChange(!lookOpen)}
        >
          {copy.look}
        </button>
        {lookOpen ? (
          <div className="more-look">
            <LookPanel
              theme={look.theme}
              font={look.font}
              background={look.background}
              onTheme={look.onTheme}
              onFont={look.onFont}
              onBackground={look.onBackground}
            />
          </div>
        ) : null}
      </div>
      <div className="more-foot">
        <button type="button" className="more-row more-danger" onClick={onClear}>
          {copy.clear}
        </button>
        <LangToggle />
      </div>
    </div>
  );
}

export function MoreMenu(props: Props) {
  const { open, onOpenChange } = props;
  const copy = useCopy();
  const narrow = useNarrow();
  const body = <MoreBody {...props} />;

  if (narrow) {
    return (
      <>
        <button
          type="button"
          className="btn more-btn"
          aria-label={copy.more}
          aria-expanded={open}
          onClick={() => onOpenChange(true)}
        >
          <IconMore size={18} />
        </button>
        <Sheet open={open} onOpenChange={onOpenChange} title={copy.boardMenu}>
          {body}
        </Sheet>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger className="btn more-btn" aria-label={copy.more} aria-expanded={open}>
        <IconMore size={18} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className="more-pos"
          side="bottom"
          align="end"
          sideOffset={8}
        >
          <Popover.Popup className="more-pop" aria-label={copy.more}>
            {body}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

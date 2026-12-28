"use client";

import { Popover } from "@base-ui/react/popover";
import type { BackgroundState } from "@/lib/backgrounds";
import type { FontId, ThemeId } from "@/lib/board";
import type { Mode } from "@/store/use-board";
import { IconMore } from "./icons";
import { LookPanel } from "./look-panel";
import { Sheet, useNarrow } from "./sheet";

type LookProps = {
  theme: ThemeId;
  font: FontId;
  background: BackgroundState;
  onTheme: (id: ThemeId) => void;
  onFont: (id: FontId) => void;
  onBackground: (next: BackgroundState) => void;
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
  const progress = mode === "check" ? `${marked}/24` : `${filled}/24`;
  const progressLabel =
    mode === "check"
      ? `${marked} de 24 casillas marcadas`
      : `${filled} de 24 casillas con meta`;

  return (
    <div className="more">
      <div className="more-mode">
        <div className="segment" role="group" aria-label="Modo">
          <button
            type="button"
            className={mode === "edit" ? "is-on" : ""}
            aria-pressed={mode === "edit"}
            onClick={() => onMode("edit")}
          >
            Editar
          </button>
          <button
            type="button"
            className={mode === "check" ? "is-on" : ""}
            aria-pressed={mode === "check"}
            onClick={() => onMode("check")}
          >
            Marcar
          </button>
        </div>
        <span className="stat" aria-live="polite" aria-label={progressLabel}>
          {progress}
        </span>
      </div>
      <div className="more-list">
        <button type="button" className="more-row" onClick={onRandom}>
          <span>Aleatorio</span>
          <span className="more-hint">llenar vacías</span>
        </button>
        <button type="button" className="more-row" onClick={onReroll}>
          Rellenar todo
        </button>
        <button
          type="button"
          className={`more-row ${lookOpen ? "is-on" : ""}`}
          aria-expanded={lookOpen}
          onClick={() => onLookOpenChange(!lookOpen)}
        >
          Apariencia
        </button>
        {lookOpen ? (
          <div className="more-look">
            <LookPanel {...look} />
          </div>
        ) : null}
        <button type="button" className="more-row more-danger" onClick={onClear}>
          Limpiar
        </button>
      </div>
    </div>
  );
}

export function MoreMenu(props: Props) {
  const { open, onOpenChange } = props;
  const narrow = useNarrow();
  const body = <MoreBody {...props} />;

  if (narrow) {
    return (
      <>
        <button
          type="button"
          className="btn more-btn"
          aria-label="Más"
          aria-expanded={open}
          onClick={() => onOpenChange(true)}
        >
          <IconMore size={18} />
        </button>
        <Sheet open={open} onOpenChange={onOpenChange} title="Tablero">
          {body}
        </Sheet>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger className="btn more-btn" aria-label="Más" aria-expanded={open}>
        <IconMore size={18} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className="more-pos"
          side="bottom"
          align="end"
          sideOffset={8}
        >
          <Popover.Popup className="more-pop" aria-label="Más">
            {body}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

"use client";

import { Popover } from "@base-ui/react/popover";
import type { BackgroundState } from "@/lib/backgrounds";
import type { FontId, ThemeId } from "@/lib/board";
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

type Props = LookProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function LookTrigger({
  open,
  onOpenChange,
  ...lookProps
}: Props) {
  const narrow = useNarrow();

  if (narrow) {
    return (
      <>
        <button
          type="button"
          className="btn"
          aria-expanded={open}
          onClick={() => onOpenChange(true)}
        >
          Apariencia
        </button>
        <Sheet open={open} onOpenChange={onOpenChange} title="Apariencia">
          <LookPanel {...lookProps} />
        </Sheet>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger className="btn" aria-expanded={open}>
        Apariencia
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className="look-pos"
          side="top"
          align="end"
          sideOffset={10}
        >
          <Popover.Popup className="look-pop" aria-label="Apariencia">
            <LookPanel {...lookProps} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Drawer } from "@base-ui/react/drawer";
import { resolveBackground } from "@/lib/backgrounds";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { IconX } from "./icons";

type OpenChangeDetails = { reason?: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean, details?: OpenChangeDetails) => void;
  title: string;
  label?: string;
  children: ReactNode;
};

export function useNarrow() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(max-width: 640px)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(max-width: 640px)").matches,
    () => false,
  );
}

export function useSheetEdit() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(max-width: 640px), (pointer: coarse)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(max-width: 640px), (pointer: coarse)").matches,
    () => false,
  );
}

export function Sheet({ open, onOpenChange, title, label, children }: Props) {
  const copy = useCopy();
  const ink = useBoardStore((s) => resolveBackground(s.background).ink);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const narrow = useNarrow();
  const aria = label ?? title;

  if (!mounted) return null;

  if (narrow) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange}>
        <Drawer.Portal>
          <Drawer.Backdrop className="sheet-backdrop" />
          <Drawer.Viewport className="sheet-viewport">
            <Drawer.Popup className="sheet-popup" data-ink={ink} aria-label={aria}>
              <div className="sheet-handle" aria-hidden="true" />
              <div className="dialog-head">
                <Drawer.Title className="dialog-title">{title}</Drawer.Title>
                <Drawer.Close className="icon-btn" aria-label={copy.close}>
                  <IconX />
                </Drawer.Close>
              </div>
              <Drawer.Content className="sheet-body">{children}</Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Popup className="dialog-popup" data-ink={ink} aria-label={aria}>
          <div className="dialog-head">
            <Dialog.Title className="dialog-title">{title}</Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label={copy.close}>
              <IconX />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

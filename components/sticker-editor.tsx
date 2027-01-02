"use client";

import { useEffect } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { resolveBackground } from "@/lib/backgrounds";
import { wallpaperExportSize } from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { StickerStage } from "./sticker-stage";
import { StickerTray } from "./sticker-tray";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  ratio: string;
  format: "phone" | "desktop";
};

export function StickerEditor({
  open,
  onOpenChange,
  src,
  ratio,
  format,
}: Props) {
  const copy = useCopy();
  const ink = useBoardStore((s) => resolveBackground(s.background).ink);
  const size = wallpaperExportSize(format);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
    };
    html.classList.add("is-sticker-editing");
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    return () => {
      html.classList.remove("is-sticker-editing");
      html.style.overflow = prev.htmlOverflow;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      body.style.overflow = prev.bodyOverflow;
      body.style.overscrollBehavior = prev.bodyOverscroll;
    };
  }, [open]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
      disablePointerDismissal
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="sticker-editor-backdrop" data-ink={ink} />
        <Dialog.Popup
          className="sticker-editor"
          data-ink={ink}
          aria-label={copy.stickerEditor}
        >
          <div className="sticker-editor-head">
            <Dialog.Title className="sr-only">{copy.stickerEditor}</Dialog.Title>
            <Dialog.Close className="sticker-editor-done">{copy.done}</Dialog.Close>
          </div>
          <div className="sticker-editor-canvas">
            <StickerStage
              src={src}
              ratio={ratio}
              format={format}
              naturalWidth={size.width}
              naturalHeight={size.height}
              roomy
            />
          </div>
          <div className="sticker-editor-dock">
            <StickerTray format={format} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

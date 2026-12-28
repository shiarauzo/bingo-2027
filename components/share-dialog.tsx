"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { copyText, shareUrl } from "@/lib/share";
import { renderWallpaper } from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { IconCopy, IconShare } from "./icons";
import { Sheet } from "./sheet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ShareDialog({ open, onOpenChange }: Props) {
  const board = useBoardStore((s) => s);
  const canShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && "share" in navigator,
    () => false,
  );

  const url = () => shareUrl(board);

  const copy = async () => {
    const ok = await copyText(url());
    if (ok) toast("Link copiado");
    else toast.error("Copia el enlace a mano");
  };

  const nativeShare = async () => {
    const link = url();
    const text = `${board.title}${board.name ? `, ${board.name}` : ""}`;
    try {
      const blob = await renderWallpaper(board, "story");
      const file = new File([blob], "bingo-2027.png", { type: "image/png" });
      if (navigator.share) {
        const data: ShareData = { title: board.title, text, url: link };
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ ...data, files: [file] });
        } else {
          await navigator.share(data);
        }
        return;
      }
    } catch {
      // fallback
    }
    await copy();
  };

  const encoded = encodeURIComponent(url());
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(board.title)}&url=${encoded}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${board.title} ${url()}`)}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Compartir">
      <p className="dialog-copy">
        Quien abra el enlace ve tu bingo. No se puede editar desde ahí.
      </p>
      <label className="share-link">
        <span className="sr-only">Enlace</span>
        <input
          className="share-link-input"
          readOnly
          value={url()}
          onFocus={(e) => e.currentTarget.select()}
        />
      </label>
      <div className="share-actions">
        {canShare ? (
          <button type="button" className="btn btn-primary" onClick={nativeShare}>
            <IconShare size={16} />
            Compartir
          </button>
        ) : null}
        <button type="button" className="btn" onClick={copy}>
          <IconCopy size={16} />
          Copiar enlace
        </button>
        <a className="btn" href={wa} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a className="btn" href={tweet} target="_blank" rel="noreferrer">
          X
        </a>
      </div>
    </Sheet>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { copyText, shareUrl } from "@/lib/share";
import { renderWallpaper } from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { IconCopy, IconShare } from "./icons";
import { Sheet } from "./sheet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ShareDialog({ open, onOpenChange }: Props) {
  const board = useBoardStore((s) => s);
  const copy = useCopy();
  const canShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && "share" in navigator,
    () => false,
  );

  const url = () => shareUrl(board);

  const copyLink = async () => {
    const ok = await copyText(url());
    if (ok) toast(copy.linkCopied);
    else toast.error(copy.copyByHand);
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
    await copyLink();
  };

  const encoded = encodeURIComponent(url());
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(board.title)}&url=${encoded}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${board.title} ${url()}`)}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={copy.shareTitle}>
      <p className="dialog-copy">
        {copy.shareBody}
      </p>
      <label className="share-link">
        <span className="sr-only">{copy.link}</span>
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
            {copy.share}
          </button>
        ) : null}
        <button type="button" className="btn" onClick={copyLink}>
          <IconCopy size={16} />
          {copy.copyLink}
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

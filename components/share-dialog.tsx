"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { packBoard } from "@/lib/board";
import { copyText, hashForBoard } from "@/lib/share";
import { tweetIntent, whatsappIntent } from "@/lib/share-intent";
import { isShortId } from "@/lib/short-id";
import { renderWallpaper } from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { IconCopy, IconShare } from "./icons";
import { Sheet } from "./sheet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function isShortShare(url: string) {
  try {
    const path = new URL(url).pathname;
    const id = path.split("/").pop() ?? "";
    return path.startsWith("/b/") && isShortId(id);
  } catch {
    return false;
  }
}

export function ShareDialog({ open, onOpenChange }: Props) {
  const copy = useCopy();
  const [shortUrl, setShortUrl] = useState("");
  const canShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && "share" in navigator,
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const payload = packBoard(useBoardStore.getState());
    (async () => {
      try {
        const res = await fetch("/api/share", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("share");
        const data = (await res.json()) as { url?: string };
        if (!cancelled && data.url) setShortUrl(data.url);
      } catch {
        if (!cancelled) {
          const origin = window.location.origin;
          setShortUrl(`${origin}${hashForBoard(payload)}`);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const short = isShortShare(shortUrl);
  const tweet = short ? tweetIntent(shortUrl) : undefined;
  const wa = short ? whatsappIntent(shortUrl) : undefined;

  const copyLink = async () => {
    if (!shortUrl) return;
    const ok = await copyText(shortUrl);
    if (ok) toast(copy.linkCopied);
    else toast.error(copy.copyByHand);
  };

  const nativeShare = async () => {
    if (!short) return;
    try {
      const blob = await renderWallpaper(useBoardStore.getState(), "square");
      const file = new File([blob], "bingo-2027.png", { type: "image/png" });
      if (navigator.share) {
        const withFile = { files: [file], url: shortUrl } satisfies ShareData;
        if (navigator.canShare?.(withFile)) {
          await navigator.share(withFile);
          return;
        }
        const withText = { files: [file], text: shortUrl } satisfies ShareData;
        if (navigator.canShare?.(withText)) {
          await navigator.share(withText);
          return;
        }
        await navigator.share({ url: shortUrl });
        return;
      }
    } catch {
      // fallback
    }
    await copyLink();
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) setShortUrl("");
        onOpenChange(next);
      }}
      title={copy.shareTitle}
    >
      <p className="dialog-copy">{copy.shareBody}</p>
      <label className="share-link">
        <span className="sr-only">{copy.link}</span>
        <input
          className="share-link-input"
          readOnly
          value={shortUrl}
          onFocus={(e) => e.currentTarget.select()}
        />
      </label>
      <div className="share-actions">
        {canShare ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={nativeShare}
            disabled={!short}
          >
            <IconShare size={16} />
            {copy.share}
          </button>
        ) : null}
        <button
          type="button"
          className="btn"
          onClick={copyLink}
          disabled={!shortUrl}
        >
          <IconCopy size={16} />
          {copy.copyLink}
        </button>
        {wa ? (
          <a className="btn" href={wa} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        ) : (
          <span className="btn is-off">WhatsApp</span>
        )}
        {tweet ? (
          <a className="btn" href={tweet} target="_blank" rel="noreferrer">
            X
          </a>
        ) : (
          <span className="btn is-off">X</span>
        )}
      </div>
    </Sheet>
  );
}

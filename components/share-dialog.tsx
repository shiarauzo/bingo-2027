"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { packBoard } from "@/lib/board";
import { copyText, hashForBoard } from "@/lib/share";
import { tweetIntent, whatsappIntent } from "@/lib/share-intent";
import { isShortId } from "@/lib/short-id";
import { renderBoardPreview, renderWallpaper } from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { WallpaperSizes } from "./download-dialog";
import { IconBrandX, IconCopy, IconShare, IconWhatsApp } from "./icons";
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

function pillLabel(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith("/b/")) return parsed.pathname;
    if (parsed.hash) return parsed.hash;
    return `${parsed.host}${parsed.pathname}`;
  } catch {
    return url;
  }
}

export function ShareDialog({ open, onOpenChange }: Props) {
  const copy = useCopy();
  const [shortUrl, setShortUrl] = useState("");
  const [preview, setPreview] = useState("");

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

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let objectUrl = "";
    (async () => {
      try {
        const blob = await renderBoardPreview(useBoardStore.getState());
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setPreview(objectUrl);
      } catch {
        if (!cancelled) setPreview("");
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open]);

  const short = isShortShare(shortUrl);
  const tweet = short ? tweetIntent(shortUrl) : undefined;
  const wa = short ? whatsappIntent(shortUrl) : undefined;

  const copyLink = async () => {
    if (!shortUrl) return;
    const ok = await copyText(shortUrl);
    if (ok) {
      track("link_copied");
      toast(copy.linkCopied);
    } else toast.error(copy.copyByHand);
  };

  const nativeShare = async () => {
    if (!shortUrl) return;
    try {
      const blob = await renderWallpaper(useBoardStore.getState(), "square");
      const file = new File([blob], "bingo-2027.png", { type: "image/png" });
      if (navigator.share) {
        const withFile = { files: [file], url: shortUrl } satisfies ShareData;
        if (navigator.canShare?.(withFile)) {
          await navigator.share(withFile);
          track("share_native");
          return;
        }
        const withText = { files: [file], text: shortUrl } satisfies ShareData;
        if (navigator.canShare?.(withText)) {
          await navigator.share(withText);
          track("share_native");
          return;
        }
        await navigator.share({ url: shortUrl });
        track("share_native");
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
        if (!next) {
          setShortUrl("");
          setPreview("");
        }
        onOpenChange(next);
      }}
      title={copy.shareTitle}
    >
      {preview ? (
        <img
          className="share-thumb"
          src={preview}
          alt=""
          width={176}
          height={176}
        />
      ) : (
        <div className="share-thumb is-wait" aria-hidden="true" />
      )}
      <p className="dialog-copy">{copy.shareBody}</p>
      <div className="share-pill">
        <code>{shortUrl ? pillLabel(shortUrl) : "…"}</code>
        <button
          type="button"
          className="icon-btn"
          onClick={copyLink}
          disabled={!shortUrl}
          aria-label={copy.copyLink}
        >
          <IconCopy size={16} />
        </button>
      </div>
      <div className="share-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={nativeShare}
          disabled={!shortUrl}
        >
          <IconShare size={16} />
          {copy.share}
        </button>
        <button
          type="button"
          className="btn"
          onClick={copyLink}
          disabled={!shortUrl}
        >
          {copy.copyLink}
        </button>
      </div>
      <div className="share-social">
        {wa ? (
          <a
            className="share-brand"
            href={wa}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            onClick={() => track("share_whatsapp")}
          >
            <IconWhatsApp size={18} />
          </a>
        ) : (
          <span className="share-brand is-off" aria-hidden="true">
            <IconWhatsApp size={18} />
          </span>
        )}
        {tweet ? (
          <a
            className="share-brand"
            href={tweet}
            target="_blank"
            rel="noreferrer"
            aria-label="X"
            onClick={() => track("share_x")}
          >
            <IconBrandX size={16} />
          </a>
        ) : (
          <span className="share-brand is-off" aria-hidden="true">
            <IconBrandX size={16} />
          </span>
        )}
      </div>
      <p className="share-dl-label">{copy.downloadWallpaper}</p>
      <WallpaperSizes compact />
    </Sheet>
  );
}

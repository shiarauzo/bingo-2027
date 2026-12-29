"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { PACKS, stickersIn, type StickerPackId } from "@/lib/stickers";
import {
  WALLPAPER_PRESETS,
  downloadWallpaper,
  renderWallpaper,
  type WallpaperPresetId,
} from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { useStickerStore } from "@/store/use-stickers";
import { Sheet } from "./sheet";
import { StickerArt } from "./sticker-art";
import { StickerStage } from "./sticker-stage";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const RATIO: Record<WallpaperPresetId, string> = {
  phone: "39 / 84",
  desktop: "16 / 9",
  square: "1 / 1",
  story: "9 / 16",
};

const WALL_LABEL: Record<
  WallpaperPresetId,
  "wallPhone" | "wallDesktop" | "wallPost" | "wallStory"
> = {
  phone: "wallPhone",
  desktop: "wallDesktop",
  square: "wallPost",
  story: "wallStory",
};

const PACK_LABEL: Record<
  StickerPackId,
  "packGroovy" | "packPixel" | "packKawaii"
> = {
  groovy: "packGroovy",
  pixel: "packPixel",
  kawaii: "packKawaii",
};

function extras() {
  const { placed, on } = useStickerStore.getState();
  return { stickers: on ? placed : [] };
}

export function WallpaperSizes({ compact = false }: { compact?: boolean } = {}) {
  const board = useBoardStore((s) => s);
  const copy = useCopy();

  const save = async (id: WallpaperPresetId) => {
    try {
      await downloadWallpaper(board, id, extras());
      if (id === "phone" || id === "desktop") {
        track("wallpaper_downloaded", { format: id });
      }
      toast.success(copy.wallpaperSaved);
    } catch {
      toast.error(copy.wallpaperFail);
    }
  };

  if (compact) {
    const chips = WALLPAPER_PRESETS.filter(
      (preset) => preset.id === "phone" || preset.id === "desktop",
    );
    return (
      <div className="download-row">
        {chips.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="download-chip"
            onClick={() => save(preset.id)}
          >
            {copy[WALL_LABEL[preset.id]]} {preset.width}×{preset.height}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="download-grid">
      {WALLPAPER_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="download-card"
          onClick={() => save(preset.id)}
        >
          <span
            className="download-shape"
            style={{ aspectRatio: RATIO[preset.id] }}
          />
          <span className="download-label">{copy[WALL_LABEL[preset.id]]}</span>
          <span className="download-size">
            {preset.width} × {preset.height}
          </span>
        </button>
      ))}
    </div>
  );
}

export function DownloadDialog({ open, onOpenChange }: Props) {
  const copy = useCopy();
  const board = useBoardStore((s) => s);
  const pack = useStickerStore((s) => s.pack);
  const on = useStickerStore((s) => s.on);
  const placed = useStickerStore((s) => s.placed);
  const setPack = useStickerStore((s) => s.setPack);
  const setOn = useStickerStore((s) => s.setOn);
  const add = useStickerStore((s) => s.add);
  const [format, setFormat] = useState<WallpaperPresetId>("phone");
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!open) return;
    let live = true;
    const url = preview;
    renderWallpaper(board, format, { stickers: [] }).then((blob) => {
      if (!live) return;
      const next = URL.createObjectURL(blob);
      setPreview(next);
      if (url) URL.revokeObjectURL(url);
    });
    return () => {
      live = false;
    };
    // Stickers overlay the preview; only rerender the board image.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, format, board.cells, board.theme, board.background, board.title, board.name, board.grid, board.done]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const save = async (id: WallpaperPresetId) => {
    try {
      await downloadWallpaper(board, id, extras());
      if (id === "phone" || id === "desktop") {
        track("wallpaper_downloaded", { format: id });
      }
      toast.success(copy.wallpaperSaved);
    } catch {
      toast.error(copy.wallpaperFail);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={copy.downloadTitle}>
      <div className="download-studio">
        <StickerStage
          src={preview}
          ratio={RATIO[format]}
          format={format === "desktop" ? "desktop" : "phone"}
        />
        <div className="segment download-formats" role="group" aria-label={copy.downloadTitle}>
          <button
            type="button"
            className={format === "phone" ? "is-on" : ""}
            aria-pressed={format === "phone"}
            onClick={() => setFormat("phone")}
          >
            {copy.wallPhone}
          </button>
          <button
            type="button"
            className={format === "desktop" ? "is-on" : ""}
            aria-pressed={format === "desktop"}
            onClick={() => setFormat("desktop")}
          >
            {copy.wallDesktop}
          </button>
        </div>
        <div className="sticker-bar">
          <p className="look-label">{copy.stickers}</p>
          <div className="segment" role="group" aria-label={copy.stickers}>
            <button
              type="button"
              className={on ? "is-on" : ""}
              aria-pressed={on}
              onClick={() => setOn(true)}
            >
              {copy.stickersOn}
            </button>
            <button
              type="button"
              className={!on ? "is-on" : ""}
              aria-pressed={!on}
              onClick={() => setOn(false)}
            >
              {copy.stickersOff}
            </button>
          </div>
        </div>
        <div className="segment sticker-packs" role="tablist" aria-label={copy.stickers}>
          {PACKS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              className={pack === id ? "is-on" : ""}
              aria-selected={pack === id}
              onClick={() => setPack(id)}
            >
              {copy[PACK_LABEL[id]]}
            </button>
          ))}
        </div>
        <div className="sticker-tray">
          {stickersIn(pack).map((item) => (
            <button
              key={item.id}
              type="button"
              className="sticker-chip"
              aria-label={copy.stickerAdd}
              onClick={() => add(item.id, format === "desktop" ? "desktop" : "phone")}
            >
              <StickerArt id={item.id} size={52} />
            </button>
          ))}
        </div>
        <div className="download-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => save(format)}
          >
            {copy.download} {copy[WALL_LABEL[format]]}
          </button>
        </div>
        {placed.length ? (
          <p className="dialog-copy sticker-hint">{copy.stickerHint}</p>
        ) : null}
      </div>
    </Sheet>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { saveWallpaperBlob, wallpaperSavedCopy } from "@/lib/save-wallpaper";
import {
  PACKS,
  stickersIn,
  stickersOn,
  type StickerPackId,
} from "@/lib/stickers";
import {
  WALLPAPER_PRESETS,
  renderWallpaper,
  stampStickersOnBlob,
  wallpaperExportSize,
  wallpaperFilename,
  type WallpaperPresetId,
} from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy, useLocaleStore } from "@/store/use-locale";
import { useStickerStore } from "@/store/use-stickers";
import { IconCheck, IconDisplay, IconPhone } from "./icons";
import { Sheet, useSheetEdit } from "./sheet";
import { StickerArt } from "./sticker-art";
import { StickerEditor } from "./sticker-editor";
import { StickerStage } from "./sticker-stage";
import { StickerTray } from "./sticker-tray";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const RATIO: Record<WallpaperPresetId, string> = {
  phone: "1179 / 2556",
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

const PACK_LABEL: Record<StickerPackId, "packGroovy" | "packKawaii"> = {
  groovy: "packGroovy",
  kawaii: "packKawaii",
};

function RadioCard({
  selected,
  label,
  onSelect,
  children,
}: {
  selected: boolean;
  label: string;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={`radio-card${selected ? " is-on" : ""}`}
      onClick={onSelect}
    >
      <span className="radio-card-icon">{children}</span>
      <span className="radio-card-label">{label}</span>
      {selected ? (
        <span className="radio-card-check" aria-hidden="true">
          <IconCheck size={11} />
        </span>
      ) : null}
    </button>
  );
}

function extras(format: WallpaperPresetId) {
  const surface = format === "desktop" ? "desktop" : "phone";
  const { placed, on } = useStickerStore.getState();
  return { stickers: on ? stickersOn(placed, surface) : [] };
}

function exportKey(format: WallpaperPresetId) {
  const board = useBoardStore.getState();
  const locale = useLocaleStore.getState().locale;
  const { stickers } = extras(format);
  return JSON.stringify({
    format,
    locale,
    grid: board.grid,
    title: board.title,
    name: board.name,
    cells: board.cells,
    done: board.done,
    theme: board.theme,
    font: board.font,
    background: board.background,
    critter: board.critter,
    stickers,
  });
}

function useCachedExport(format: WallpaperPresetId, enabled: boolean) {
  const board = useBoardStore((s) => s);
  const locale = useLocaleStore((s) => s.locale);
  const placed = useStickerStore((s) => s.placed);
  const on = useStickerStore((s) => s.on);
  const [cached, setCached] = useState<{ key: string; blob: Blob } | null>(
    null,
  );
  const key = enabled ? exportKey(format) : "";

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const stickers = extras(format).stickers;
    renderWallpaper(board, format, { stickers }).then((blob) => {
      if (!live) return;
      setCached({ key, blob });
    });
    return () => {
      live = false;
    };
  }, [enabled, key, board, format, locale, placed, on]);

  const ready = Boolean(enabled && cached && cached.key === key);
  return {
    ready,
    blob: () => (cached && cached.key === key ? cached.blob : null),
  };
}

async function deliver(
  format: WallpaperPresetId,
  cached: Blob | null,
  copy: ReturnType<typeof useCopy>,
) {
  try {
    const blob = cached ?? (await renderWallpaper(
      useBoardStore.getState(),
      format,
      extras(format),
    ));
    const result = await saveWallpaperBlob(
      blob,
      wallpaperFilename(format, useLocaleStore.getState().locale),
    );
    if (!result.ok) {
      if (!result.aborted) toast.error(copy.wallpaperFail);
      return;
    }
    if (format === "phone" || format === "desktop") {
      track("wallpaper_downloaded", { format, method: result.method });
    }
    toast.success(copy[wallpaperSavedCopy(result.method)]);
  } catch {
    toast.error(copy.wallpaperFail);
  }
}

function SizeButton({
  preset,
  compact,
  copy,
}: {
  preset: (typeof WALLPAPER_PRESETS)[number];
  compact: boolean;
  copy: ReturnType<typeof useCopy>;
}) {
  const cache = useCachedExport(preset.id, true);
  if (compact) {
    return (
      <button
        type="button"
        className="download-chip"
        disabled={!cache.ready}
        onClick={() => deliver(preset.id, cache.blob(), copy)}
      >
        {`${copy[WALL_LABEL[preset.id]]} ${wallpaperExportSize(preset.id).width}×${wallpaperExportSize(preset.id).height}`}
      </button>
    );
  }
  return (
    <button
      type="button"
      className="download-card"
      disabled={!cache.ready}
      onClick={() => deliver(preset.id, cache.blob(), copy)}
    >
      <span
        className="download-shape"
        style={{ aspectRatio: RATIO[preset.id] }}
      />
      <span className="download-label">{copy[WALL_LABEL[preset.id]]}</span>
      <span className="download-size">
        {wallpaperExportSize(preset.id).width} × {wallpaperExportSize(preset.id).height}
      </span>
    </button>
  );
}

export function WallpaperSizes({ compact = false }: { compact?: boolean } = {}) {
  const copy = useCopy();
  const chips = compact
    ? WALLPAPER_PRESETS.filter(
        (preset) => preset.id === "phone" || preset.id === "desktop",
      )
    : WALLPAPER_PRESETS;

  return (
    <div className={compact ? "download-row" : "download-grid"}>
      {chips.map((preset) => (
        <SizeButton
          key={preset.id}
          preset={preset}
          compact={compact}
          copy={copy}
        />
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
  const edit = useSheetEdit();
  const [format, setFormat] = useState<WallpaperPresetId>("phone");
  const [preview, setPreview] = useState("");
  const [cached, setCached] = useState<{ key: string; blob: Blob } | null>(
    null,
  );
  const [editorOpen, setEditorOpen] = useState(false);
  const editorOpenRef = useRef(false);
  const key = open ? exportKey(format) : "";
  const exportReady = Boolean(open && cached && cached.key === key);
  const surface = format === "desktop" ? "desktop" : "phone";
  const openEditor = () => {
    editorOpenRef.current = true;
    setEditorOpen(true);
  };
  const closeEditor = (next: boolean) => {
    editorOpenRef.current = next;
    setEditorOpen(next);
  };

  useEffect(() => {
    if (!open) return;
    let live = true;
    const run = async () => {
      const stickers = extras(format).stickers;
      const boardPng = await renderWallpaper(board, format, { stickers: [] });
      if (!live) return;
      const next = URL.createObjectURL(boardPng);
      setPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return next;
      });
      const png = stickers.length
        ? await stampStickersOnBlob(boardPng, format, stickers)
        : boardPng;
      if (!live) return;
      setCached({ key, blob: png });
    };
    void run();
    return () => {
      live = false;
    };
  }, [open, key, format, board]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const save = (id: WallpaperPresetId) => {
    void deliver(id, cached && cached.key === key ? cached.blob : null, copy);
  };

  return (
    <>
    <Sheet
      open={open}
      onOpenChange={(next, details) => {
        if (!next) {
          if (editorOpenRef.current) return;
          if (details?.reason === "swipe" || details?.reason === "focusOut") {
            return;
          }
          closeEditor(false);
        }
        onOpenChange(next);
      }}
      title={copy.downloadTitle}
    >
      <div className="download-studio">
        <StickerStage
          src={preview}
          ratio={RATIO[format]}
          format={surface}
          naturalWidth={wallpaperExportSize(format).width}
          naturalHeight={wallpaperExportSize(format).height}
          tools={!edit}
          onOpenEditor={edit ? openEditor : undefined}
        />
        <div className="studio-group">
          <p className="look-label">{copy.wallSize}</p>
          <div
            className="radio-cards"
            role="radiogroup"
            aria-label={copy.wallSize}
          >
            <RadioCard
              selected={format === "phone"}
              label={copy.wallPhone}
              onSelect={() => setFormat("phone")}
            >
              <IconPhone size={18} />
            </RadioCard>
            <RadioCard
              selected={format === "desktop"}
              label={copy.wallDesktop}
              onSelect={() => setFormat("desktop")}
            >
              <IconDisplay size={18} />
            </RadioCard>
          </div>
        </div>
        <div className="studio-group">
          <p className="look-label">{copy.stickers}</p>
          <div
            className="radio-cards is-three"
            role="radiogroup"
            aria-label={copy.stickers}
          >
            <RadioCard
              selected={!on}
              label={copy.stickersNone}
              onSelect={() => setOn(false)}
            >
              <span className="radio-card-off" />
            </RadioCard>
            {PACKS.map((id) => {
              const peek = stickersIn(id)[0];
              return (
                <RadioCard
                  key={id}
                  selected={on && pack === id}
                  label={copy[PACK_LABEL[id]]}
                  onSelect={() => {
                    setPack(id);
                    setOn(true);
                  }}
                >
                  {peek ? <StickerArt id={peek.id} size={32} /> : null}
                </RadioCard>
              );
            })}
          </div>
        </div>
        {on ? (
          <StickerTray
            format={surface}
            onPick={edit ? openEditor : undefined}
          />
        ) : null}
        <div className="download-row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!exportReady}
            onClick={() => save(format)}
          >
            {format === "desktop" ? copy.downloadDesktop : copy.downloadPhone}
          </button>
        </div>
        {edit && on ? (
          <p className="dialog-copy sticker-hint">{copy.stickerHintMobile}</p>
        ) : stickersOn(placed, surface).length ? (
          <p className="dialog-copy sticker-hint">{copy.stickerHint}</p>
        ) : null}
      </div>
    </Sheet>
    {edit ? (
      <StickerEditor
        open={editorOpen}
        onOpenChange={closeEditor}
        src={preview}
        ratio={RATIO[format]}
        format={surface}
      />
    ) : null}
    </>
  );
}

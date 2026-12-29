"use client";

import { toast } from "sonner";
import { track } from "@/lib/analytics";
import {
  WALLPAPER_PRESETS,
  downloadWallpaper,
  type WallpaperPresetId,
} from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { Sheet } from "./sheet";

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

const WALL_LABEL: Record<WallpaperPresetId, "wallPhone" | "wallDesktop" | "wallPost" | "wallStory"> = {
  phone: "wallPhone",
  desktop: "wallDesktop",
  square: "wallPost",
  story: "wallStory",
};

export function WallpaperSizes({ compact = false }: { compact?: boolean } = {}) {
  const board = useBoardStore((s) => s);
  const copy = useCopy();

  const save = async (id: WallpaperPresetId) => {
    try {
      await downloadWallpaper(board, id);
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
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={copy.downloadTitle}>
      <p className="dialog-copy">{copy.downloadBody}</p>
      <WallpaperSizes />
    </Sheet>
  );
}

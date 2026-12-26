"use client";

import { toast } from "sonner";
import {
  WALLPAPER_PRESETS,
  downloadWallpaper,
  type WallpaperPresetId,
} from "@/lib/wallpaper";
import { useBoardStore } from "@/store/use-board";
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

export function DownloadDialog({ open, onOpenChange }: Props) {
  const board = useBoardStore((s) => s);

  const save = async (id: WallpaperPresetId) => {
    try {
      await downloadWallpaper(board, id);
      toast.success("Wallpaper descargado");
    } catch {
      toast.error("No se pudo descargar");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Descargar">
      <p className="dialog-copy">Elige el tamaño. Sale un PNG nítido.</p>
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
            <span className="download-label">{preset.label}</span>
            <span className="download-size">
              {preset.width} × {preset.height}
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

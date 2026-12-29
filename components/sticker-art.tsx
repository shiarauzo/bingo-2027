"use client";

import { useId } from "react";
import type { StickerId } from "@/lib/stickers";
import { STICKER_VIEWBOX, stickerMarkup } from "@/lib/stickers";

export function StickerArt({
  id,
  size,
}: {
  id: StickerId;
  size?: number;
}) {
  const fid = `cut${useId().replace(/:/g, "")}`;
  const dim = size ?? "100%";
  return (
    <svg
      width={dim}
      height={dim}
      viewBox={STICKER_VIEWBOX}
      className="sticker-art"
      overflow="visible"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: stickerMarkup(id, fid) }}
    />
  );
}

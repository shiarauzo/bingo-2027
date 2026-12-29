import type { StickerId } from "@/lib/stickers";
import { stickerInner } from "@/lib/stickers";

export function StickerArt({
  id,
  size = 56,
}: {
  id: StickerId;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className="sticker-art"
      overflow="visible"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: stickerInner(id) }}
    />
  );
}

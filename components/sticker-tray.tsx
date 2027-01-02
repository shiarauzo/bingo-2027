"use client";

import { stickersIn } from "@/lib/stickers";
import { useCopy } from "@/store/use-locale";
import { useStickerStore } from "@/store/use-stickers";
import { StickerArt } from "./sticker-art";

type Props = {
  format: "phone" | "desktop";
  onPick?: () => void;
};

export function StickerTray({ format, onPick }: Props) {
  const copy = useCopy();
  const pack = useStickerStore((s) => s.pack);
  const add = useStickerStore((s) => s.add);

  return (
    <div className="sticker-tray">
      {stickersIn(pack).map((item) => (
        <button
          key={item.id}
          type="button"
          className="sticker-chip"
          aria-label={copy.stickerAdd}
          onClick={() => {
            add(item.id, format);
            onPick?.();
          }}
        >
          <StickerArt id={item.id} size={56} />
        </button>
      ))}
    </div>
  );
}

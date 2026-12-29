"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import type { PlacedSticker } from "@/lib/stickers";
import { useCopy } from "@/store/use-locale";
import { useStickerStore } from "@/store/use-stickers";
import { StickerArt } from "./sticker-art";

type Props = {
  src: string;
  ratio: string;
  format: "phone" | "desktop";
};

export function StickerStage({ src, ratio, format }: Props) {
  const copy = useCopy();
  const placed = useStickerStore((s) => s.placed);
  const on = useStickerStore((s) => s.on);
  const selected = useStickerStore((s) => s.selected);
  const move = useStickerStore((s) => s.move);
  const drop = useStickerStore((s) => s.drop);
  const select = useStickerStore((s) => s.select);
  const remove = useStickerStore((s) => s.remove);
  const stage = useRef<HTMLDivElement>(null);
  const grab = useRef({ dx: 0, dy: 0 });
  const [lift, setLift] = useState<string | null>(null);

  const point = (event: PointerEvent) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
  };

  const onDown = (
    event: PointerEvent<HTMLButtonElement>,
    item: PlacedSticker,
  ) => {
    if (event.button) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const next = point(event);
    grab.current = { dx: next.x - item.x, dy: next.y - item.y };
    select(item.id);
    setLift(item.id);
  };

  const at = (event: PointerEvent) => {
    const next = point(event);
    return {
      x: next.x - grab.current.dx,
      y: next.y - grab.current.dy,
    };
  };

  const onMove = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    if (lift !== id) return;
    const next = at(event);
    move(id, next.x, next.y);
  };

  const onUp = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    if (lift !== id) return;
    const next = at(event);
    drop(id, next.x, next.y);
    setLift(null);
  };

  return (
    <div
      ref={stage}
      className={`sticker-stage is-${format}`}
      style={{ aspectRatio: ratio }}
    >
      {src ? (
        // Preview is a generated PNG of this board, not a photo asset.
        // eslint-disable-next-line @next/next/no-img-element
        <img className="sticker-stage-img" src={src} alt="" draggable={false} />
      ) : (
        <div className="sticker-stage-wait" />
      )}
      {on
        ? placed.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sticker ${lift === item.id ? "is-lift" : "is-rest"}${selected === item.id ? " is-picked" : ""}`}
              style={
                {
                  left: `${item.x * 100}%`,
                  top: `${item.y * 100}%`,
                  "--tilt": `${item.tilt}deg`,
                } as CSSProperties
              }
              aria-label={copy.stickerMove}
              onPointerDown={(event) => onDown(event, item)}
              onPointerMove={(event) => onMove(event, item.id)}
              onPointerUp={(event) => onUp(event, item.id)}
              onPointerCancel={(event) => onUp(event, item.id)}
            >
              <StickerArt id={item.sticker} size={52} />
            </button>
          ))
        : null}
      {on && selected && lift !== selected
        ? placed
            .filter((item) => item.id === selected)
            .map((item) => (
              <button
                key={`x-${item.id}`}
                type="button"
                className="sticker-x"
                style={{
                  left: `calc(${item.x * 100}% + 18px)`,
                  top: `calc(${item.y * 100}% - 22px)`,
                }}
                aria-label={copy.stickerRemove}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => remove(item.id)}
              >
                ×
              </button>
            ))
        : null}
    </div>
  );
}

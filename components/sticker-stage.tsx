"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import {
  STICKER_PREVIEW_PX,
  STICKER_STAGE_WIDTH,
  containWallpaper,
  stickersOn,
  type PlacedSticker,
} from "@/lib/stickers";
import { useCopy } from "@/store/use-locale";
import { useStickerStore } from "@/store/use-stickers";
import { StickerArt } from "./sticker-art";

type Props = {
  src: string;
  ratio: string;
  format: "phone" | "desktop";
  naturalWidth?: number;
  naturalHeight?: number;
  roomy?: boolean;
  tools?: boolean;
  onOpenEditor?: () => void;
};

type Pinch = {
  id: string;
  dist: number;
  angle: number;
  scale: number;
  tilt: number;
};

type Handle = {
  id: string;
  start: number;
  dist: number;
};

export function StickerStage({
  src,
  ratio,
  format,
  naturalWidth,
  naturalHeight,
  roomy = false,
  tools = true,
  onOpenEditor,
}: Props) {
  const copy = useCopy();
  const placed = stickersOn(
    useStickerStore((s) => s.placed),
    format,
  );
  const on = useStickerStore((s) => s.on);
  const selected = useStickerStore((s) => s.selected);
  const move = useStickerStore((s) => s.move);
  const drop = useStickerStore((s) => s.drop);
  const select = useStickerStore((s) => s.select);
  const remove = useStickerStore((s) => s.remove);
  const scaleTo = useStickerStore((s) => s.scale);
  const spin = useStickerStore((s) => s.spin);
  const stage = useRef<HTMLDivElement>(null);
  const grab = useRef({ dx: 0, dy: 0 });
  const pointers = useRef(
    new Map<number, { id: string; x: number; y: number }>(),
  );
  const pinch = useRef<Pinch | null>(null);
  const pinched = useRef<string | null>(null);
  const liftRef = useRef<string | null>(null);
  const handle = useRef<Handle | null>(null);
  const [lift, setLift] = useState<string | null>(null);
  const [pinchId, setPinchId] = useState<string | null>(null);

  const liftTo = (id: string | null) => {
    liftRef.current = id;
    setLift(id);
  };

  const point = (event: { clientX: number; clientY: number }) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
  };

  const pointersOn = (id: string) =>
    [...pointers.current.values()].filter((item) => item.id === id);

  const beginPinch = (id: string) => {
    const pts = pointersOn(id);
    if (pts.length < 2) return;
    const item = useStickerStore.getState().placed.find((p) => p.id === id);
    if (!item) return;
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    pinch.current = {
      id,
      dist: Math.hypot(dx, dy) || 1,
      angle: Math.atan2(dy, dx),
      scale: item.scale ?? 1,
      tilt: item.tilt,
    };
    pinched.current = id;
    setPinchId(id);
    liftTo(id);
  };

  const onDown = (
    event: PointerEvent<HTMLButtonElement>,
    item: PlacedSticker,
  ) => {
    if (event.button) return;
    event.preventDefault();
    event.stopPropagation();
    select(item.id);
    if (onOpenEditor) {
      onOpenEditor();
      return;
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic pointers in tests have no capture */
    }
    const next = point(event);
    pointers.current.set(event.pointerId, { id: item.id, ...next });
    if (pointersOn(item.id).length >= 2) {
      beginPinch(item.id);
      return;
    }
    grab.current = { dx: next.x - item.x, dy: next.y - item.y };
    liftTo(item.id);
  };

  const onStageDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!onOpenEditor || event.button) return;
    event.stopPropagation();
    const target = event.target as HTMLElement;
    if (target.closest(".sticker, .sticker-x, .sticker-scale")) return;
    onOpenEditor();
  };

  const onMove = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    const hit = pointers.current.get(event.pointerId);
    if (hit) {
      const next = point(event);
      pointers.current.set(event.pointerId, { ...hit, ...next });
    }
    if (pinch.current?.id === id) {
      const pts = pointersOn(id);
      if (pts.length < 2) return;
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const dist = Math.hypot(dx, dy) || 1;
      const angle = Math.atan2(dy, dx);
      const start = pinch.current;
      scaleTo(id, start.scale * (dist / start.dist));
      spin(id, start.tilt + ((angle - start.angle) * 180) / Math.PI);
      return;
    }
    if (liftRef.current !== id) return;
    const next = point(event);
    move(id, next.x - grab.current.dx, next.y - grab.current.dy);
  };

  const onUp = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    pointers.current.delete(event.pointerId);
    if (pinch.current?.id === id && pointersOn(id).length < 2) {
      pinch.current = null;
      setPinchId(null);
      const leftover = pointersOn(id)[0];
      const item = useStickerStore.getState().placed.find((p) => p.id === id);
      if (leftover && item) {
        grab.current = { dx: leftover.x - item.x, dy: leftover.y - item.y };
      }
    }
    if (pinched.current === id) {
      if (pointersOn(id).length > 0) return;
      pinched.current = null;
      liftTo(null);
      return;
    }
    if (liftRef.current !== id) return;
    const next = point(event);
    drop(id, next.x - grab.current.dx, next.y - grab.current.dy);
    liftTo(null);
  };

  const onHandleDown = (
    event: PointerEvent<HTMLButtonElement>,
    item: PlacedSticker,
  ) => {
    if (event.button) return;
    event.preventDefault();
    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic pointers in tests have no capture */
    }
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const cx = item.x * box.width;
    const cy = item.y * box.height;
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    handle.current = {
      id: item.id,
      start: item.scale ?? 1,
      dist: Math.hypot(px - cx, py - cy) || 1,
    };
    select(item.id);
  };

  const onHandleMove = (event: PointerEvent<HTMLButtonElement>) => {
    const active = handle.current;
    if (!active) return;
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const item = useStickerStore
      .getState()
      .placed.find((p) => p.id === active.id);
    if (!item) return;
    const cx = item.x * box.width;
    const cy = item.y * box.height;
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    const dist = Math.hypot(px - cx, py - cy) || 1;
    scaleTo(active.id, active.start * (dist / active.dist));
  };

  const onHandleUp = () => {
    handle.current = null;
  };

  const ratioParts = ratio.split("/").map((part) => Number(part.trim()));
  const stageRatio =
    ratioParts.length === 2 && ratioParts[1]
      ? ratioParts[0] / ratioParts[1]
      : format === "desktop"
        ? 16 / 9
        : 1179 / 2556;

  useLayoutEffect(() => {
    if (!roomy) return;
    const el = stage.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    const fit = () => {
      const styles = getComputedStyle(parent);
      const padX =
        Number.parseFloat(styles.paddingLeft) +
        Number.parseFloat(styles.paddingRight);
      const padY =
        Number.parseFloat(styles.paddingTop) +
        Number.parseFloat(styles.paddingBottom);
      const next = containWallpaper(
        parent.clientWidth - padX,
        parent.clientHeight - padY,
        stageRatio,
      );
      if (next.width < 2 || next.height < 2) return;
      el.style.width = `${next.width}px`;
      el.style.height = `${next.height}px`;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => {
      ro.disconnect();
      el.style.width = "";
      el.style.height = "";
    };
  }, [roomy, stageRatio]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      const state = useStickerStore.getState();
      const id = state.selected;
      if (!id) return;
      const item = state.placed.find((p) => p.id === id);
      if (!item) return;
      event.preventDefault();
      const dir = event.deltaY > 0 ? 0.92 : 1.08;
      state.scale(id, (item.scale ?? 1) * dir);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={stage}
      className={`sticker-stage is-${format}${roomy ? " is-roomy" : ""}${onOpenEditor ? " is-portal" : ""}`}
      style={
        {
          aspectRatio: ratio,
          "--sticker-n": STICKER_PREVIEW_PX,
          "--sticker-d": STICKER_STAGE_WIDTH[format],
          "--stage-ratio": stageRatio,
        } as CSSProperties
      }
      onPointerDown={onStageDown}
    >
      {src ? (
        // Preview is a generated PNG of this board, not a photo asset.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="sticker-stage-img"
          src={src}
          alt=""
          draggable={false}
          width={naturalWidth}
          height={naturalHeight}
        />
      ) : (
        <div className="sticker-stage-wait" />
      )}
      {onOpenEditor ? (
        <button
          type="button"
          className="sticker-stage-open"
          aria-label={copy.stickerEditor}
          onPointerDown={(event) => {
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.stopPropagation();
            onOpenEditor();
          }}
        />
      ) : null}
      {on
        ? placed.map((item) => {
            const size = item.scale ?? 1;
            const live = lift === item.id || pinchId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sticker${live ? (pinchId === item.id ? " is-pinch" : " is-lift") : " is-rest"}${selected === item.id ? " is-picked" : ""}`}
                style={
                  {
                    left: `${item.x * 100}%`,
                    top: `${item.y * 100}%`,
                    "--tilt": `${item.tilt}deg`,
                    "--scale": size,
                  } as CSSProperties
                }
                data-sticker-x={item.x}
                data-sticker-y={item.y}
                data-sticker-scale={size}
                data-sticker-tilt={item.tilt}
                aria-label={copy.stickerMove}
                onPointerDown={(event) => onDown(event, item)}
                onPointerMove={(event) => onMove(event, item.id)}
                onPointerUp={(event) => onUp(event, item.id)}
                onPointerCancel={(event) => onUp(event, item.id)}
              >
                <StickerArt id={item.sticker} />
              </button>
            );
          })
        : null}
      {on && tools && selected && lift !== selected && pinchId !== selected
        ? placed
            .filter((item) => item.id === selected)
            .map((item) => {
              const size = item.scale ?? 1;
              const reach = (roomy ? 28 : 20) + 14 * size;
              const xReach = roomy ? 22 * size : 18 * size;
              const yReach = roomy ? 26 * size : 22 * size;
              return (
                <span key={`tools-${item.id}`}>
                  <button
                    type="button"
                    className="sticker-x"
                    style={{
                      left: `calc(${item.x * 100}% + ${xReach}px)`,
                      top: `calc(${item.y * 100}% - ${yReach}px)`,
                    }}
                    aria-label={copy.stickerRemove}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => remove(item.id)}
                  >
                    ×
                  </button>
                  <button
                    type="button"
                    className="sticker-scale"
                    style={{
                      left: `calc(${item.x * 100}% + ${reach}px)`,
                      top: `calc(${item.y * 100}% + ${reach}px)`,
                    }}
                    aria-label={copy.stickerScale}
                    onPointerDown={(event) => onHandleDown(event, item)}
                    onPointerMove={onHandleMove}
                    onPointerUp={onHandleUp}
                    onPointerCancel={onHandleUp}
                  />
                </span>
              );
            })
        : null}
    </div>
  );
}

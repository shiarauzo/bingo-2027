"use client";

import { useEffect, useRef, useState } from "react";
import {
  type BackgroundState,
  drawBackground,
  getFluidTime,
  setFluidTime,
} from "@/lib/backgrounds";

function sameBackground(a: BackgroundState, b: BackgroundState) {
  return (
    a.kind === b.kind &&
    a.id === b.id &&
    (a.colors ?? []).join() === (b.colors ?? []).join()
  );
}

function SceneCanvas({ background }: { background: BackgroundState }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const animate = background.kind === "fluid" && !reduce;
    let frame = 0;
    const origin = performance.now() - getFluidTime() * 1000;
    let running = true;

    const viewport = () => {
      const host = canvas.parentElement;
      const vv = window.visualViewport;
      const w = Math.max(
        window.innerWidth,
        document.documentElement.clientWidth,
        host?.clientWidth ?? 0,
        Math.round(vv?.width ?? 0),
      );
      const h = Math.max(
        window.innerHeight,
        document.documentElement.clientHeight,
        host?.clientHeight ?? 0,
        Math.round(vv?.height ?? 0),
      );
      return { w, h };
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const { w, h } = viewport();
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (now: number) => {
      const seconds = animate ? (now - origin) / 1000 : 0;
      if (animate) setFluidTime(seconds);
      const { w, h } = viewport();
      drawBackground(ctx, w, h, background, seconds, animate);
    };

    size();
    paint(performance.now());

    const loop = (now: number) => {
      if (!running) return;
      if (!document.hidden) paint(now);
      if (animate) frame = requestAnimationFrame(loop);
    };
    if (animate) frame = requestAnimationFrame(loop);

    const onResize = () => {
      size();
      paint(performance.now());
    };
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, [background]);

  return <canvas ref={canvasRef} className="scene-fill" />;
}

type Layer = { key: number; background: BackgroundState };

function SceneLayer({
  background,
  enter,
  onEntered,
}: {
  background: BackgroundState;
  enter: boolean;
  onEntered: () => void;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(!enter);

  useEffect(() => {
    if (!enter) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setOn(true));
    });
    return () => cancelAnimationFrame(id);
  }, [enter]);

  useEffect(() => {
    const el = nodeRef.current;
    if (!el || !enter) return;
    const done = (event: TransitionEvent) => {
      if (event.target !== el) return;
      if (event.propertyName !== "opacity") return;
      onEntered();
    };
    el.addEventListener("transitionend", done);
    return () => el.removeEventListener("transitionend", done);
  }, [enter, onEntered]);

  return (
    <div
      ref={nodeRef}
      className={`scene-layer${enter ? " is-enter" : ""}${on ? " is-on" : ""}`}
    >
      <SceneCanvas background={background} />
    </div>
  );
}

export function AppBackground({ background }: { background: BackgroundState }) {
  const seq = useRef(0);
  const [layers, setLayers] = useState<Layer[]>(() => [
    { key: 0, background },
  ]);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setLayers((prev) => {
      const last = prev[prev.length - 1];
      if (last && sameBackground(last.background, background)) return prev;
      if (reduce) return [{ key: last?.key ?? 0, background }];
      const next = [...prev, { key: ++seq.current, background }];
      return next.length > 3 ? next.slice(-3) : next;
    });
  }, [background]);

  const settle = (key: number) => {
    setLayers((prev) => {
      const i = prev.findIndex((layer) => layer.key === key);
      if (i <= 0) return prev;
      return prev.slice(i);
    });
  };

  return (
    <div className="scene" aria-hidden="true">
      {layers.map((layer, i) => (
        <SceneLayer
          key={layer.key}
          background={layer.background}
          enter={i > 0}
          onEntered={() => settle(layer.key)}
        />
      ))}
    </div>
  );
}

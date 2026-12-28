"use client";

import { useEffect, useRef } from "react";
import {
  type BackgroundState,
  clampBlur,
  drawBackground,
  getFluidTime,
  resolveBackground,
  setFluidTime,
} from "@/lib/backgrounds";

export function AppBackground({ background }: { background: BackgroundState }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blur = clampBlur(background.blur);
  const resolved = resolveBackground(background);
  const fill =
    background.kind === "solid"
      ? resolved.color
      : background.kind === "gradient"
        ? resolved.css
        : undefined;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || background.kind !== "fluid") return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const animate = !reduce;
    let frame = 0;
    const origin = performance.now() - getFluidTime() * 1000;
    let running = true;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (now: number) => {
      const seconds = animate ? (now - origin) / 1000 : 0;
      if (animate) setFluidTime(seconds);
      drawBackground(
        ctx,
        window.innerWidth,
        window.innerHeight,
        background,
        seconds,
        animate,
      );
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

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [background]);

  const sceneStyle = blur
    ? {
        filter: `blur(${blur}px)`,
        transform: "scale(1.12)",
      }
    : undefined;

  return (
    <div className="scene" aria-hidden="true">
      {background.kind === "fluid" ? (
        <canvas ref={canvasRef} className="scene-fill" style={sceneStyle} />
      ) : (
        <div className="scene-fill" style={{ ...sceneStyle, background: fill }} />
      )}
    </div>
  );
}

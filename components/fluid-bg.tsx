"use client";

import { useEffect, useRef } from "react";
import {
  type BackgroundState,
  drawBackground,
  getFluidTime,
  setFluidTime,
} from "@/lib/backgrounds";

export function AppBackground({ background }: { background: BackgroundState }) {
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

  return (
    <div className="scene" aria-hidden="true">
      <canvas ref={canvasRef} className="scene-fill" />
    </div>
  );
}

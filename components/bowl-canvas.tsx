"use client";

import { useEffect, useRef } from "react";

const W = 96;
const H = 60;
const RND = 0.25;
const CYAN = "#8fd5f1";
const PERI = "#d2daff";
const SEG = 1.35;

function equalize(pts: Array<[number, number]>, step: number) {
  const out: Array<[number, number]> = [];
  if (!pts.length) return out;
  out.push(pts[0]);
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) continue;
    let pos = step - carry;
    while (pos <= len) {
      const t = pos / len;
      out.push([x0 + dx * t, y0 + dy * t]);
      pos += step;
    }
    carry = len - (pos - step);
  }
  const last = pts[pts.length - 1];
  const prev = out[out.length - 1];
  if (!prev || prev[0] !== last[0] || prev[1] !== last[1]) out.push(last);
  return out;
}

function bowlY(x: number, depth: number, shift: number) {
  const nx = ((x / W) * 2 - 1 - shift) * (1 + Math.abs(shift) * 0.4);
  const clamped = Math.min(1, Math.max(-1, nx));
  const p = 1 / RND;
  return Math.max(0, 1 - Math.pow(Math.abs(clamped), p)) * depth;
}

function paint(
  ctx: CanvasRenderingContext2D,
  t: number,
  q: number,
  reduce: boolean,
) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  const intro = reduce ? 1 : Math.min(1, t / 1600);
  const bloom = 1 - (1 - intro) ** 3;
  const breathY = reduce ? 0 : Math.sin(t * 0.00033 + 1.3) * 0.02;
  const breathX = reduce ? 0 : Math.sin(t * 0.0005) * 0.015;
  const flood = Math.min(1.25, Math.max(0, q));
  const depth = (0.34 + breathY) * bloom * H + flood * H * 1.08;
  const shift = breathX;

  const raw: Array<[number, number]> = [];
  const samples = 40;
  for (let i = 0; i <= samples; i++) {
    const x = W - (i / samples) * W;
    raw.push([x, bowlY(x, depth, shift)]);
  }
  const poly = equalize(raw, SEG);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  for (const [x, y] of poly) ctx.lineTo(x, y);
  ctx.closePath();

  const gy = Math.min(H, Math.max(8, depth));
  const grad = ctx.createLinearGradient(0, 0, 0, gy);
  grad.addColorStop(0, CYAN);
  grad.addColorStop(0.58, CYAN);
  grad.addColorStop(1, PERI);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.globalCompositeOperation = "lighter";
  const radial = ctx.createRadialGradient(W * 0.5, 0, 2, W * 0.5, 2, W * 0.72);
  radial.addColorStop(0, "rgba(143,213,241,0.45)");
  radial.addColorStop(1, "rgba(210,218,255,0)");
  ctx.fillStyle = radial;
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}

type Props = {
  q: number;
};

export function BowlCanvas({ q }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const qRef = useRef(q);

  useEffect(() => {
    qRef.current = q;
  }, [q]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const born = performance.now();
    let raf = 0;
    let live = true;

    const tick = (now: number) => {
      if (!live) return;
      paint(ctx, now - born, qRef.current, reduce);
      raf = requestAnimationFrame(tick);
    };

    if (reduce) {
      paint(ctx, 2000, qRef.current, true);
      const onScroll = () => paint(ctx, 2000, qRef.current, true);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }
    raf = requestAnimationFrame(tick);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="hl-bowl"
      width={W}
      height={H}
      aria-hidden="true"
    />
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  asGrid,
  completedLines,
  editableCount,
  markedCount,
  type Line,
} from "@/lib/board";
import { track } from "@/lib/analytics";
import { resolveBackground, type BackgroundState } from "@/lib/backgrounds";
import { useCopy } from "@/store/use-locale";
import type { Theme } from "@/lib/themes";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  vspin: number;
  w: number;
  h: number;
  color: string;
  born: number;
  life: number;
};

function lineKey(line: Line) {
  return `${line.kind}:${line.index}`;
}

function palette(background: BackgroundState, theme: Theme): string[] {
  const resolved = resolveBackground(background);
  const extras =
    resolved.fluid?.colors ??
    resolved.gradient?.blobs?.map((b) => b.color) ??
    (resolved.color ? [resolved.color] : []);
  return [...new Set([theme.done, theme.doneText, ...extras, "#F4EFE6", "#1A1A1A"])];
}

function cellPoint(index: number) {
  const el = document.querySelector<HTMLElement>(`[data-index="${index}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function lineOrigin(line: Line) {
  const points = line.cells.map(cellPoint).filter(Boolean) as {
    x: number;
    y: number;
  }[];
  if (!points.length) {
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }
  return {
    x: points.reduce((s, p) => s + p.x, 0) / points.length,
    y: points.reduce((s, p) => s + p.y, 0) / points.length,
  };
}

function spawn(
  particles: Particle[],
  origin: { x: number; y: number },
  colors: string[],
  count: number,
  now: number,
  spread: number,
) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const speed = 180 + Math.random() * 420;
    particles.push({
      x: origin.x,
      y: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 80,
      spin: Math.random() * Math.PI,
      vspin: (Math.random() - 0.5) * 8,
      w: 5 + Math.random() * 7,
      h: 3 + Math.random() * 5,
      color: colors[i % colors.length] ?? "#1A1A1A",
      born: now,
      life: 1000 + Math.random() * 280,
    });
  }
}

function pulse(cells: number[]) {
  for (const i of cells) {
    const el = document.querySelector<HTMLElement>(`[data-index="${i}"]`);
    if (!el) continue;
    el.classList.remove("is-fresh");
    void el.offsetWidth;
    el.classList.add("is-fresh");
    window.setTimeout(() => el.classList.remove("is-fresh"), 640);
  }
}

export function BingoBurst({
  done,
  ready,
  background,
  theme,
}: {
  done: boolean[];
  ready: boolean;
  background: BackgroundState;
  theme: Theme;
}) {
  const copy = useCopy();
  const prev = useRef<Set<string>>(new Set());
  const primed = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const frame = useRef(0);
  const hide = useRef(0);
  const [show, setShow] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!ready) return;
    const lines = completedLines(done);
    const keys = new Set(lines.map(lineKey));
    if (!primed.current) {
      primed.current = true;
      prev.current = keys;
      return;
    }
    const fresh = lines.filter((line) => !prev.current.has(lineKey(line)));
    prev.current = keys;
    if (!fresh.length) return;

    const grid = asGrid(done.length === 16 ? 4 : 5);
    const blackout = markedCount(done) >= editableCount(grid);
    track("bingo_line", { lines: fresh.length });
    if (blackout) track("blackout");

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setShow(true);
    setTick((n) => n + 1);
    window.clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setShow(false), 2300);

    if (reduce) return;

    const colors = palette(background, theme);
    const now = performance.now();
    const board = document.querySelector(".board");
    const box = board?.getBoundingClientRect();

    pulse(fresh.flatMap((line) => line.cells));

    if (blackout && box) {
      spawn(particles.current, { x: box.left + 24, y: box.bottom - 8 }, colors, 110, now, Math.PI * 0.95);
      spawn(particles.current, { x: box.right - 24, y: box.bottom - 8 }, colors, 110, now, Math.PI * 0.95);
      spawn(
        particles.current,
        { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        colors,
        70,
        now,
        Math.PI * 1.2,
      );
    } else {
      for (const line of fresh) {
        spawn(particles.current, lineOrigin(line), colors, 72, now, Math.PI * 0.7);
      }
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    cancelAnimationFrame(frame.current);
    const loop = (t: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const next: Particle[] = [];
      for (const p of particles.current) {
        const age = t - p.born;
        if (age > p.life) continue;
        p.vy += 520 * 0.016;
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        p.spin += p.vspin * 0.016;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.globalAlpha = Math.max(0, 1 - age / p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        next.push(p);
      }
      particles.current = next;
      if (next.length) frame.current = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
    frame.current = requestAnimationFrame(loop);
  }, [done, ready, background, theme]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      window.clearTimeout(hide.current);
    },
    [],
  );

  return (
    <>
      <canvas ref={canvasRef} className="bingo-burst" aria-hidden="true" />
      {show ? (
        <div key={tick} className="bingo-callouts" data-bingo="" aria-hidden="true">
          <p className="bingo-callout is-left">
            <span className="bingo-callout-word">{copy.bingo}</span>
          </p>
          <p className="bingo-callout is-right">
            <span className="bingo-callout-word">{copy.bingo}</span>
          </p>
        </div>
      ) : null}
    </>
  );
}

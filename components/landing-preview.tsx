"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { cellCount, isCenter, maxChars } from "@/lib/board";
import { drawBackground } from "@/lib/backgrounds";
import { useCopy } from "@/store/use-locale";
import { BoardLockup } from "./board-title";
import { IconStar } from "./icons";

export const PREVIEW_5 = {
  es: [
    "Correr 10K",
    "Leer 12 libros",
    "Viajar sola",
    "Un taller de cerámica",
    "Dejar el feed",
    "Cena con amigas",
    "Aprender a surfear",
    "Mudarme",
    "Un diario",
    "Plantar un árbol",
    "Hablar en público",
    "Cortar el azúcar",
    "Libre",
    "Ver a mis papás",
    "Un mes sin Uber",
    "Pintar algo",
    "Dormir 8 horas",
    "Un concierto",
    "Terminar la tesis",
    "Nadar en el mar",
    "Cocinar para 8",
    "Borrar fotos viejas",
    "Un idioma nuevo",
    "Mandar la carta",
    "Celebrar en enero",
  ],
  en: [
    "Run a 10K",
    "Read 12 books",
    "Travel alone",
    "A ceramics class",
    "Leave the feed",
    "Dinner with friends",
    "Learn to surf",
    "Move house",
    "Keep a journal",
    "Plant a tree",
    "Speak in public",
    "Cut the sugar",
    "Free",
    "See my parents",
    "A month without Uber",
    "Paint something",
    "Sleep 8 hours",
    "A concert",
    "Finish the thesis",
    "Swim in the sea",
    "Cook for 8",
    "Delete old photos",
    "A new language",
    "Send the letter",
    "Celebrate in January",
  ],
} as const;

export const PREVIEW_4 = {
  es: [
    "Correr 10K",
    "Leer 12 libros",
    "Viajar sola",
    "Un taller de cerámica",
    "Dejar el feed",
    "Cena con amigas",
    "Aprender a surfear",
    "Mudarme",
    "Un diario",
    "Plantar un árbol",
    "Hablar en público",
    "Ver a mis papás",
    "Pintar algo",
    "Dormir 8 horas",
    "Un concierto",
    "Celebrar en enero",
  ],
  en: [
    "Run a 10K",
    "Read 12 books",
    "Travel alone",
    "A ceramics class",
    "Leave the feed",
    "Dinner with friends",
    "Learn to surf",
    "Move house",
    "Keep a journal",
    "Plant a tree",
    "Speak in public",
    "See my parents",
    "Paint something",
    "Sleep 8 hours",
    "A concert",
    "Celebrate in January",
  ],
} as const;

export type CardTheme = "lavanda" | "durazno";

type CardProps = {
  grid: 4 | 5;
  theme: CardTheme;
  title: string;
  cells: string[];
  live?: boolean;
  interactive?: boolean;
  typingIndex?: number | null;
  typingText?: string;
  checked?: ReadonlySet<number>;
  popIndex?: number | null;
  lined?: boolean;
  onChange?: (index: number, value: string) => void;
  onInteract?: () => void;
};

function CardFluid({ id, live }: { id: CardTheme; live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const animate = live && !reduce;
    const origin = performance.now();
    let frame = 0;
    let running = true;

    let lastW = 0;
    let lastH = 0;
    const size = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      if (w === lastW && h === lastH) return { w, h };
      lastW = w;
      lastH = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const paint = (now: number) => {
      const { w, h } = size();
      const t = animate ? ((now - origin) / 1000) * 0.55 : 0;
      drawBackground(ctx, w, h, { kind: "fluid", id }, t, animate);
    };

    paint(performance.now());

    const loop = (now: number) => {
      if (!running) return;
      if (!document.hidden) paint(now);
      if (animate) frame = requestAnimationFrame(loop);
    };
    if (animate) frame = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => paint(performance.now()));
    ro.observe(host);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [id, live]);

  return <canvas ref={ref} className="lp-card-fluid" aria-hidden="true" />;
}

function Cell({
  index,
  grid,
  text,
  interactive,
  typing,
  done,
  pop,
  lined,
  onChange,
  onInteract,
}: {
  index: number;
  grid: 4 | 5;
  text: string;
  interactive: boolean;
  typing?: string;
  done?: boolean;
  pop?: boolean;
  lined?: boolean;
  onChange?: (value: string) => void;
  onInteract?: () => void;
}) {
  const copy = useCopy();
  const [editing, setEditing] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const free = isCenter(index, grid);
  const shown = typing ?? text;
  const limit = maxChars(grid);

  useEffect(() => {
    if (editing) area.current?.focus();
  }, [editing]);

  if (free) {
    return (
      <div className="lp-cell is-free">
        <IconStar size={14} />
        <span>{copy.free}</span>
      </div>
    );
  }

  if (editing && interactive) {
    return (
      <textarea
        ref={area}
        className="lp-cell is-edit"
        value={text}
        maxLength={limit}
        rows={3}
        aria-label={copy.cellGoalAria(index + 1)}
        onChange={(e) => onChange?.(e.target.value.slice(0, limit))}
        onBlur={() => setEditing(false)}
        onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            setEditing(false);
          }
          if (e.key === "Escape") setEditing(false);
        }}
      />
    );
  }

  if (!interactive) {
    const mark = done ? " is-done" : "";
    const bounce = pop ? " is-pop" : "";
    const line = lined && done ? " in-line" : "";
    return (
      <div className={`lp-cell${mark}${bounce}${line}${typing != null ? " is-typing" : ""}`}>
        {done ? <span className="lp-tick">✓</span> : null}
        <span>
          {shown}
          {typing != null ? <i className="lp-caret" aria-hidden="true" /> : null}
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`lp-cell${typing != null ? " is-typing" : ""}`}
      aria-label={copy.cellGoalAria(index + 1)}
      onClick={() => {
        onInteract?.();
        setEditing(true);
      }}
    >
      <span>
        {shown}
        {typing != null ? <i className="lp-caret" aria-hidden="true" /> : null}
      </span>
    </button>
  );
}

export function LandingCard({
  grid,
  theme,
  title,
  cells,
  live = true,
  interactive = false,
  typingIndex = null,
  typingText,
  checked,
  popIndex = null,
  lined = false,
  onChange,
  onInteract,
}: CardProps) {
  const copy = useCopy();
  const count = cellCount(grid);

  return (
    <article
      className="lp-card"
      data-theme={theme}
      data-grid={grid}
      data-ink="dark"
      aria-label={copy.previewAria}
    >
      {live ? <CardFluid id={theme} live={live} /> : <div className="lp-card-fill" />}
      <div className="lp-card-chrome">
        <div className="lp-card-title">
          <BoardLockup title={title} compact />
        </div>
        <div className="lp-board" data-grid={grid}>
          {Array.from({ length: count }, (_, i) => (
            <Cell
              key={`${grid}-${i}`}
              index={i}
              grid={grid}
              text={cells[i] ?? ""}
              interactive={interactive}
              typing={typingIndex === i ? typingText : undefined}
              done={checked?.has(i)}
              pop={popIndex === i}
              lined={lined}
              onChange={(value) => onChange?.(i, value)}
              onInteract={onInteract}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

export function CardGhost({ grid }: { grid: 4 | 5 }) {
  return (
    <div className="lp-ghost" data-grid={grid} aria-hidden="true">
      <div className="lp-ghost-title" />
      <div className="lp-ghost-board" data-grid={grid} />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CardGhost,
  LandingCard,
  PREVIEW_4,
  PREVIEW_5,
} from "./landing-preview";
import { LangToggle } from "./lang-toggle";
import { Mark } from "./mark";
import { IconCoffee } from "./icons";
import { defaultTitle } from "@/lib/i18n";
import { KOFI_URL } from "@/lib/kofi";
import { useCopy, useLocaleStore } from "@/store/use-locale";

const TYPE_INDEX = 6;
const COLS = 18;
const ROWS = 7;

function mix(a: number[], b: number[], t: number) {
  return a.map((v, i) => Math.round(v + (b[i]! - v) * t));
}

function hash(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function Mosaic() {
  const tiles = Array.from({ length: COLS * ROWS }, (_, i) => {
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    const t = c / (COLS - 1);
    const [red, g, b] = mix([142, 196, 240], [214, 186, 245], t);
    const sparkle = hash(i + 3) > 0.86 && r < 3;
    const opacity = Math.max(0.06, 0.78 - r * 0.11) * (0.82 + hash(i) * 0.28);
    return { i, red, g, b, sparkle, opacity };
  });

  return (
    <div className="lp-mosaic" aria-hidden="true">
      {tiles.map((tile) => (
        <span
          key={tile.i}
          className={tile.sparkle ? "is-sparkle" : undefined}
          style={{
            background: tile.sparkle
              ? `linear-gradient(160deg, #ffffff, rgb(${tile.red} ${tile.g} ${tile.b}))`
              : `rgb(${tile.red} ${tile.g} ${tile.b})`,
            opacity: tile.sparkle ? Math.min(1, tile.opacity + 0.18) : tile.opacity,
          }}
        />
      ))}
    </div>
  );
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOut(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

function useTypewriter(text: string, active: boolean) {
  const [out, setOut] = useState("");

  useEffect(() => {
    if (!active) return;
    let i = 0;
    let dir: 1 | -1 = 1;
    let timer = 0;
    const step = () => {
      i += dir;
      if (i >= text.length) {
        i = text.length;
        setOut(text);
        dir = -1;
        timer = window.setTimeout(step, 1500);
        return;
      }
      if (i <= 0) {
        i = 0;
        dir = 1;
        setOut("");
        timer = window.setTimeout(step, 420);
        return;
      }
      setOut(text.slice(0, i));
      timer = window.setTimeout(step, dir === 1 ? 64 : 32);
    };
    timer = window.setTimeout(step, 700);
    return () => window.clearTimeout(timer);
  }, [text, active]);

  return active ? out : "";
}

export function Landing() {
  const copy = useCopy();
  const locale = useLocaleStore((s) => s.locale);
  const reduce = usePrefersReducedMotion();
  const [dirty, setDirty] = useState(false);
  const [override, setOverride] = useState<string[] | null>(null);
  const cells5 = override ?? [...PREVIEW_5[locale]];

  const flyerRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const landSlotRef = useRef<HTMLDivElement>(null);

  const seed = PREVIEW_5[locale][TYPE_INDEX] ?? "";
  const typingOn = !dirty && !reduce;
  const typed = useTypewriter(seed, typingOn);

  useEffect(() => {
    const flyer = flyerRef.current;
    const from = heroSlotRef.current;
    const to = landSlotRef.current;
    if (!flyer || !from || !to) return;

    if (reduce) return;

    let raf = 0;
    const measure = () => {
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.62;
      const end = vh * 0.2;
      const p = clamp01((start - b.top) / Math.max(1, start - end));
      const e = easeInOut(p);
      const ax = a.left + a.width / 2;
      const ay = a.top + a.height / 2;
      const bx = b.left + b.width / 2;
      const by = b.top + b.height / 2;
      const x = lerp(ax, bx, e);
      const y = lerp(ay, by, e);
      const s = lerp(a.width / Math.max(1, b.width), 1, e);
      const r = lerp(-4, 0, e);
      flyer.style.width = `${b.width}px`;
      flyer.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${r}deg) scale(${s})`;
      flyer.style.visibility = "visible";
      flyer.style.willChange = p > 0.01 && p < 0.99 ? "transform" : "auto";
      flyer.classList.toggle("is-landed", p > 0.92);
      raf = 0;
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  const onChange5 = (index: number, value: string) => {
    setOverride((prev) => {
      const next = [...(prev ?? PREVIEW_5[locale])];
      next[index] = value;
      return next;
    });
  };

  const onInteract = () => {
    if (dirty) return;
    setDirty(true);
    setOverride((prev) => {
      const next = [...(prev ?? PREVIEW_5[locale])];
      if (typed) next[TYPE_INDEX] = typed;
      return next;
    });
  };

  const title = defaultTitle(locale);
  const fiveCard = (
    <LandingCard
      grid={5}
      theme="aurora"
      title={title}
      cells={cells5}
      live
      interactive
      typingIndex={typingOn ? TYPE_INDEX : null}
      typingText={typingOn ? typed : undefined}
      onChange={onChange5}
      onInteract={onInteract}
    />
  );

  return (
    <div className="lp" data-lang={locale}>
      <div className="lp-glow" aria-hidden="true" />
      <Mosaic />

      <header className="lp-bar">
        <Link href="/" className="lp-brand">
          <Mark size={22} />
          <span>Bingo 2027</span>
        </Link>
        <LangToggle />
      </header>

      <section className="lp-hero">
        <h1>{copy.heroTitle}</h1>
        <p className="lp-sub">{copy.heroSub}</p>
        <Link className="lp-cta" href="/crear">
          {copy.ctaCard}
        </Link>

        <div className="lp-pair">
          <div className="lp-slot is-left" ref={heroSlotRef}>
            {reduce ? fiveCard : <CardGhost grid={5} />}
          </div>
          <div className="lp-slot is-right">
            <LandingCard
              grid={4}
              theme="ocean"
              title={title}
              cells={[...PREVIEW_4[locale]]}
              live
            />
          </div>
        </div>
      </section>

      <section className="lp-edit" id="write">
        <div className="lp-edit-card" ref={landSlotRef}>
          {reduce ? (
            <LandingCard
              grid={5}
              theme="aurora"
              title={title}
              cells={cells5}
              live
              interactive
              typingIndex={typingOn ? TYPE_INDEX : null}
              typingText={typingOn ? typed : undefined}
              onChange={onChange5}
              onInteract={onInteract}
            />
          ) : (
            <CardGhost grid={5} />
          )}
        </div>
        <div className="lp-edit-copy">
          <h2>{copy.editLead}</h2>
          <Link className="lp-edit-cta" href="/crear">
            {copy.editCta}
          </Link>
        </div>
      </section>

      {!reduce ? (
        <div className="lp-flyer" ref={flyerRef}>
          {fiveCard}
        </div>
      ) : null}

      <footer className="lp-foot">
        <a href={KOFI_URL} rel="noreferrer" target="_blank">
          <IconCoffee size={14} />
          {copy.kofi}
        </a>
      </footer>
    </div>
  );
}

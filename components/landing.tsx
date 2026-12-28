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
const CHECK_LINE = [0, 1, 2, 3];
const DAMP = 0.12;

function EdgeGlow() {
  return (
    <div className="lp-aura" aria-hidden="true">
      <span className="lp-silk is-right" />
      <span className="lp-silk is-left" />
      <span className="lp-bloom is-tl" />
      <span className="lp-bloom is-tr" />
      <span className="lp-bloom is-r" />
      <span className="lp-bloom is-br" />
      <span className="lp-bloom is-bl" />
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

function useCheckOff(reduce: boolean) {
  const [count, setCount] = useState(reduce ? 3 : 0);
  const [pop, setPop] = useState<number | null>(null);

  useEffect(() => {
    if (reduce) return;
    let step = 0;
    let timer = 0;
    const tick = () => {
      if (step < CHECK_LINE.length) {
        const index = CHECK_LINE[step]!;
        setPop(index);
        setCount(step + 1);
        step += 1;
        timer = window.setTimeout(tick, 1900);
        return;
      }
      setPop(null);
      timer = window.setTimeout(() => {
        step = 0;
        setCount(0);
        timer = window.setTimeout(tick, 640);
      }, 1400);
    };
    timer = window.setTimeout(tick, 800);
    return () => window.clearTimeout(timer);
  }, [reduce]);

  const checked = new Set(CHECK_LINE.slice(0, count));
  return { checked, pop, lined: count === CHECK_LINE.length };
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
  const runwayRef = useRef<HTMLDivElement>(null);
  const marks = useCheckOff(reduce);

  const seed = PREVIEW_5[locale][TYPE_INDEX] ?? "";
  const typingOn = !dirty && !reduce;
  const typed = useTypewriter(seed, typingOn);

  useEffect(() => {
    const flyer = flyerRef.current;
    const from = heroSlotRef.current;
    const to = landSlotRef.current;
    const runway = runwayRef.current;
    if (!flyer || !from || !to || !runway) return;
    if (reduce) return;

    let raf = 0;
    let current = 0;
    let running = true;

    const readTarget = () => {
      const r = runway.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const travel = Math.max(1, r.height - vh * 0.28);
      return clamp01(-r.top / travel);
    };

    const paint = () => {
      const target = readTarget();
      current += (target - current) * DAMP;
      if (Math.abs(target - current) < 0.0004) current = target;
      const e = easeInOut(current);
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const ax = a.left + a.width / 2;
      const ay = a.top + a.height / 2;
      const bx = b.left + b.width / 2;
      const by = b.top + b.height / 2;
      const x = lerp(ax, bx, e);
      const y = lerp(ay, by, e);
      const s = lerp(a.width / Math.max(1, b.width), 1, e);
      const lift = Math.sin(current * Math.PI);
      const rotY = Math.sin(current * Math.PI) * -16;
      const rotX = Math.sin(current * Math.PI * 2) * 7;
      const rotZ = lerp(-4, 0, e) + lift * 4;
      flyer.style.width = `${b.width}px`;
      flyer.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${s})`;
      flyer.style.filter = `drop-shadow(0 ${18 + lift * 32}px ${42 + lift * 36}px rgba(20, 28, 48, ${0.16 + lift * 0.2}))`;
      flyer.style.visibility = "visible";
      flyer.style.willChange = current > 0.01 && current < 0.99 ? "transform" : "auto";
      flyer.classList.toggle("is-landed", current > 0.92);
      if (running) raf = requestAnimationFrame(paint);
    };

    raf = requestAnimationFrame(paint);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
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
      theme="lavanda"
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
      <EdgeGlow />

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
              theme="durazno"
              title={title}
              cells={[...PREVIEW_4[locale]]}
              live
              checked={marks.checked}
              popIndex={marks.pop}
              lined={marks.lined}
            />
          </div>
        </div>
      </section>

      <div className="lp-runway" ref={runwayRef} aria-hidden="true" />

      <section className="lp-edit" id="write">
        <div className="lp-edit-card" ref={landSlotRef}>
          {reduce ? (
            <LandingCard
              grid={5}
              theme="lavanda"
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

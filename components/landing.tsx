"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LandingCard, PREVIEW_4, PREVIEW_5 } from "./landing-preview";
import { LangToggle } from "./lang-toggle";
import { KofiFoot } from "./kofi-foot";
import { Mark, Wordmark } from "./mark";
import { ProductHuntBadge } from "./product-hunt-badge";
import { StarBanner } from "./star-banner";
import { track } from "@/lib/analytics";
import { defaultTitle } from "@/lib/i18n";
import { useCopy, useLocaleStore } from "@/store/use-locale";
import { ThemePaint } from "./theme-paint";

const TYPE_INDEX = 5;
const CHECK_LINE = [0, 1, 2, 3];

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

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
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
  const narrow = useNarrow();
  const marks = useCheckOff(reduce);
  const frontGrid = narrow ? 4 : 5;
  const frontCells = narrow ? PREVIEW_4[locale] : PREVIEW_5[locale];
  const seed = frontCells[TYPE_INDEX] ?? "";
  const typed = useTypewriter(seed, !reduce);
  const title = defaultTitle(locale);

  return (
    <div className="lp" data-lang={locale}>
      <ThemePaint color="#ffffff" />
      <EdgeGlow />
      <StarBanner />

      <header className="lp-bar">
        <Link href="/" className="lp-brand">
          <Mark size={22} />
          <Wordmark />
        </Link>
        <LangToggle />
      </header>

      <section className="lp-hero">
        <h1>{copy.heroTitle}</h1>
        <p className="lp-sub">{copy.heroSub}</p>
        <div className="lp-actions">
          <Link
            className="lp-cta"
            href="/crear"
            onClick={() => track("landing_cta_clicked")}
          >
            {copy.ctaCard}
          </Link>
          <ProductHuntBadge />
        </div>

        <div className="lp-pair">
          <div className="lp-slot is-left">
            <LandingCard
              grid={frontGrid}
              theme="lavanda"
              title={title}
              cells={[...frontCells]}
              live
              typingIndex={!reduce ? TYPE_INDEX : null}
              typingText={!reduce ? typed : undefined}
            />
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

      <KofiFoot variant="lp" />
    </div>
  );
}

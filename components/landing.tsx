"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BowlCanvas } from "./bowl-canvas";
import { LandingPreview } from "./landing-preview";
import { LangToggle } from "./lang-toggle";
import { Letters } from "./letters";
import { Mark } from "./mark";
import { useCopy, useLocaleStore } from "@/store/use-locale";

const GITHUB = "https://github.com/shiarauzo/bingo-2027";

const TILES = [
  "#c8e7f6",
  "#d2daff",
  "#cfe4fb",
  "#ddd4ff",
  "#bfe0f4",
  "#e4dcff",
  "#c5dff8",
  "#d8e8ff",
  "#eadcff",
  "#c9ebf7",
];

function Cta({
  href,
  children,
  large,
}: {
  href: string;
  children: string;
  large?: boolean;
}) {
  return (
    <Link className={`btn${large ? " lg" : ""}`} href={href}>
      <span>{children}</span>
      <span className="go" aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <path
            d="M6 3.2 11 8l-5 4.8"
            fill="none"
            stroke="#0b1d3a"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </Link>
  );
}

export function Landing() {
  const copy = useCopy();
  const locale = useLocaleStore((s) => s.locale);
  const [q, setQ] = useState(0);
  const [heroP, setHeroP] = useState(0);
  const [stmtP, setStmtP] = useState(0);
  const [splitP, setSplitP] = useState(0);
  const stmtRef = useRef<HTMLElement>(null);
  const splitRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const born = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (motion.matches) {
        setHeroP(1);
        return;
      }
      const t = Math.min(1, (now - born) / 1100);
      setHeroP(1 - (1 - t) ** 3);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [locale]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const vh = window.innerHeight || 1;
      setQ(window.scrollY / vh);
      const stmt = stmtRef.current;
      if (stmt) {
        const span = Math.max(1, stmt.offsetHeight - vh);
        setStmtP(Math.min(1, Math.max(0, (window.scrollY - stmt.offsetTop) / span)));
      }
      const split = splitRef.current;
      if (split) {
        const top = split.getBoundingClientRect().top;
        setSplitP(Math.min(1, Math.max(0, 1 - top / vh)));
      }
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
  }, []);

  const navOn = stmtP > 0.4;
  const zoom = 1.08 - 0.08 * splitP;

  return (
    <div className={`hl${navOn ? " is-nav" : ""}`} data-lang={locale}>
      <BowlCanvas q={q} />

      <header id="nav" className={navOn ? "on" : undefined}>
        <Link href="/" className="hl-brand">
          <Mark size={22} />
          <span>Bingo 2027</span>
        </Link>
        <nav className="hl-links" aria-label="Bingo 2027">
          <a href="#how">{copy.navHow}</a>
          <a href="#walls">{copy.navWalls}</a>
          <a href={GITHUB} rel="noreferrer" target="_blank">
            {copy.github}
          </a>
        </nav>
        <div className="hl-nav-end">
          <LangToggle />
          <Link className="navcta" href="/crear">
            {copy.cta}
          </Link>
        </div>
      </header>

      <section className="hl-hero">
        <div className="hl-tiles" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              style={{
                background: TILES[i % TILES.length],
                opacity: 0.42 + (i % 5) * 0.08,
                transform: `translateY(${(i % 3) * 3}px) scale(${0.86 + (i % 4) * 0.05})`,
              }}
            />
          ))}
        </div>
        <div className="hl-hero-inner">
          <ul className="hl-pills">
            {copy.pills.map((pill) => (
              <li key={pill}>{pill}</li>
            ))}
          </ul>
          <h1>
            <span className="hl-h1">
              <Letters
                text={copy.heroLine1}
                progress={heroP}
                highlight="2027"
              />
            </span>
            <span className="hl-h1">
              <Letters text={copy.heroLine2} progress={heroP} />
            </span>
          </h1>
          <p className="hl-sub">{copy.heroSub}</p>
          <div className="hl-cta-row">
            <Cta href="/crear" large>
              {copy.cta}
            </Cta>
            <a className="hl-quiet" href="#ejemplo">
              {copy.seeExample}
            </a>
          </div>
        </div>
        <ul className="hl-marks">
          {copy.marks.map((mark, i) => (
            <li key={mark} style={{ animationDelay: `${180 + i * 55}ms` }}>
              {mark}
            </li>
          ))}
        </ul>
      </section>

      <section className="hl-stmt" id="how" ref={stmtRef}>
        <div className="hl-stmt-pin">
          <p>
            {copy.statement.map((line, i) => (
              <span className="hl-stmt-line" key={line}>
                <Letters
                  text={line}
                  progress={Math.min(
                    1,
                    Math.max(0, (stmtP - 0.06) / 0.4 - i * 0.06),
                  )}
                />
              </span>
            ))}
          </p>
        </div>
      </section>

      <section className="hl-split" id="walls" ref={splitRef}>
        <div className="hl-split-copy">
          <span className="hl-guide" aria-hidden="true" />
          <h2>
            <Letters
              text={copy.splitTitle}
              progress={Math.max(0, splitP * 1.2)}
              ink="#ffffff"
              accent="#5c6f92"
              mid="#8fe6f4"
            />
          </h2>
          <ul className="hl-rows">
            {copy.splitRows.map((row, i) => (
              <li
                key={row.title}
                style={{
                  opacity: Math.min(1, Math.max(0, splitP * 1.8 - 0.15 - i * 0.12)),
                  transform: `translateY(${Math.max(0, 12 - splitP * 22)}px)`,
                }}
              >
                <strong>{row.title}</strong>
                <span>{row.body}</span>
              </li>
            ))}
          </ul>
          <Cta href="/crear" large>
            {copy.cta}
          </Cta>
          <a className="hl-git" href={GITHUB} rel="noreferrer" target="_blank">
            {copy.github}
          </a>
        </div>
        <div className="hl-split-show" id="ejemplo">
          <div className="hl-stage" style={{ transform: `scale(${zoom})` }}>
            <LandingPreview tone="navy" />
            <div className="hl-phone" aria-hidden="true">
              <div className="hl-phone-bar" />
              <p className="hl-phone-time">9:41</p>
              <p className="hl-phone-date">
                {locale === "es" ? "Lun 4 ene" : "Mon 4 Jan"}
              </p>
              <LandingPreview tone="navy" compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import {
  accentForBackground,
  accentVars,
  resolveBackground,
} from "@/lib/backgrounds";
import { AppBackground } from "./fluid-bg";
import { LandingPreview } from "./landing-preview";
import { LangToggle } from "./lang-toggle";
import { Mark } from "./mark";
import { defaultTitle } from "@/lib/i18n";
import { useCopy, useLocaleStore } from "@/store/use-locale";

const AURORA = { kind: "fluid" as const, id: "aurora" };
const GITHUB = "https://github.com/shiarauzo/bingo-2027";

export function Landing() {
  const copy = useCopy();
  const locale = useLocaleStore((s) => s.locale);
  const resolved = resolveBackground(AURORA);
  const tone = accentForBackground(AURORA);

  return (
    <div
      className="app landing"
      data-ink="light"
      data-glass="true"
      style={
        {
          ...accentVars(tone),
          "--scene": resolved.fluid?.base ?? "#04151C",
          "--surface": "#161C32",
          "--text": "#F2F4FF",
          "--muted": "#C5CBE8",
          "--bg": "#04151C",
          "--board-font": "var(--font-clara)",
        } as CSSProperties
      }
    >
      <AppBackground background={AURORA} />
      <header className="land-bar">
        <div className="land-nav">
          <Link href="/" className="brand glass">
            <Mark />
            <span className="brand-name">Bingo 2027</span>
          </Link>
          <div className="land-nav-actions">
            <LangToggle />
            <a className="btn" href={GITHUB} rel="noreferrer" target="_blank">
              {copy.github}
            </a>
            <Link className="btn btn-primary" href="/crear">
              {copy.cta}
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="land-hero">
          <div className="land-copy">
            <h1>{copy.heroTitle}</h1>
            <p className="land-sub">{copy.heroSub}</p>
            <div className="land-cta-row">
              <Link className="btn btn-primary" href="/crear">
                {copy.cta}
              </Link>
              <a className="land-secondary" href="#ejemplo">
                {copy.seeExample}
              </a>
            </div>
          </div>
          <div className="land-showcase" id="ejemplo">
            <LandingPreview />
            <div className="phone" aria-hidden="true">
              <div className="phone-notch" />
              <div className="phone-screen">
                <p className="phone-kicker">Bingo 2027</p>
                <p className="phone-title">{defaultTitle(locale)}</p>
                <LandingPreview compact />
              </div>
            </div>
          </div>
        </section>

        <section className="land-bento" aria-label={copy.bentoLabel}>
          {copy.bento.map((card) => (
            <article className="land-card glass" key={card.title}>
              <h2>{card.title}</h2>
              <p>{card.body}</p>
            </article>
          ))}
        </section>

        <section className="land-bottom">
          <h2>{copy.bottomCta}</h2>
          <Link className="btn btn-primary" href="/crear">
            {copy.cta}
          </Link>
        </section>
      </main>

      <footer className="land-foot">
        <a href={GITHUB} rel="noreferrer" target="_blank">
          github.com/shiarauzo/bingo-2027
        </a>
      </footer>
    </div>
  );
}

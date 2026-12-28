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
import { Mark } from "./mark";

const AURORA = { kind: "fluid" as const, id: "aurora" };
const GITHUB = "https://github.com/shiarauzo/bingo-2027";

const BENTO = [
  {
    title: "150+ ideas aleatorias",
    body: "Aleatorio llena las casillas vacías con metas en español, sin repetir.",
  },
  {
    title: "Fondos fluidos tipo iPhone",
    body: "Aurora, Midnight, Océano y más. El acento se acomoda solo al fondo.",
  },
  {
    title: "Wallpapers listos",
    body: "Celular 1179×2556, escritorio 2560×1440, historia y post. Un PNG nítido.",
  },
  {
    title: "Comparte con un link",
    body: "Sin cuentas. El otro ve tu bingo, no lo edita.",
  },
];

export function Landing() {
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
            <a className="btn" href={GITHUB} rel="noreferrer" target="_blank">
              GitHub
            </a>
            <Link className="btn btn-primary" href="/crear">
              Crear mi bingo
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="land-hero">
          <div className="land-copy">
            <h1>Tu 2027 en un tablero de bingo</h1>
            <p className="land-sub">
              5×5 con centro libre, fondos fluidos tipo iPhone y wallpaper listo
              para descargar — gratis y sin registro.
            </p>
            <div className="land-cta-row">
              <Link className="btn btn-primary" href="/crear">
                Crear mi bingo
              </Link>
              <a className="land-secondary" href="#ejemplo">
                Ver ejemplo
              </a>
            </div>
          </div>
          <div className="land-showcase" id="ejemplo">
            <LandingPreview />
            <div className="phone" aria-hidden="true">
              <div className="phone-notch" />
              <div className="phone-screen">
                <p className="phone-kicker">Bingo 2027</p>
                <p className="phone-title">Mi Bingo 2027</p>
                <LandingPreview compact />
              </div>
            </div>
          </div>
        </section>

        <section className="land-bento" aria-label="Qué incluye">
          {BENTO.map((card) => (
            <article className="land-card glass" key={card.title}>
              <h2>{card.title}</h2>
              <p>{card.body}</p>
            </article>
          ))}
        </section>

        <section className="land-bottom">
          <h2>Empieza tu Bingo 2027 ahora</h2>
          <Link className="btn btn-primary" href="/crear">
            Crear mi bingo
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

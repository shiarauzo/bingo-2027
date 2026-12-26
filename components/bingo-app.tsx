"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { resolveBackground } from "@/lib/backgrounds";
import { completedLines, emptyCount } from "@/lib/board";
import { THEMES, getFont, themeVars } from "@/lib/themes";
import { useBoardStore } from "@/store/use-board";
import { BingoBurst } from "./bingo-burst";
import { BingoGrid } from "./bingo-grid";
import { ClearDialog } from "./clear-dialog";
import { DownloadDialog } from "./download-dialog";
import { AppBackground } from "./fluid-bg";
import { IconDownload, IconShare } from "./icons";
import { LookPanel } from "./look-panel";
import { Mark } from "./mark";
import { ShareDialog } from "./share-dialog";
import { Sheet } from "./sheet";

export function BingoApp() {
  const hydrated = useBoardStore((s) => s.hydrated);
  const title = useBoardStore((s) => s.title);
  const name = useBoardStore((s) => s.name);
  const theme = useBoardStore((s) => s.theme);
  const font = useBoardStore((s) => s.font);
  const background = useBoardStore((s) => s.background);
  const mode = useBoardStore((s) => s.mode);
  const readOnly = useBoardStore((s) => s.readOnly);
  const done = useBoardStore((s) => s.done);
  const cells = useBoardStore((s) => s.cells);
  const setTitle = useBoardStore((s) => s.setTitle);
  const setName = useBoardStore((s) => s.setName);
  const setTheme = useBoardStore((s) => s.setTheme);
  const setFont = useBoardStore((s) => s.setFont);
  const setBackground = useBoardStore((s) => s.setBackground);
  const setMode = useBoardStore((s) => s.setMode);
  const fillEmpty = useBoardStore((s) => s.fillEmpty);
  const rerollAll = useBoardStore((s) => s.rerollAll);
  const startMine = useBoardStore((s) => s.startMine);

  const [shareOpen, setShareOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);

  useEffect(() => {
    useBoardStore.getState().hydrate();
    const onHash = () => useBoardStore.getState().hydrate();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const themeDef = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  const fontDef = getFont(font);
  const resolvedBg = resolveBackground(background);
  const bingoLines = completedLines(done);
  const vacancies = emptyCount(cells);

  const onRandom = () => {
    if (vacancies === 0) {
      toast("No hay casillas vacías");
      return;
    }
    const filled = fillEmpty();
    toast(filled === 1 ? "Llené 1 casilla" : `Llené ${filled} casillas`);
  };

  const onReroll = () => {
    const changed = rerollAll();
    toast(changed ? "Nuevas metas" : "Nada que cambiar");
  };

  const lookProps = {
    theme,
    font,
    background,
    onTheme: setTheme,
    onFont: setFont,
    onBackground: setBackground,
  };

  return (
    <div
      className="app"
      data-theme={theme}
      data-font={font}
      data-ink={resolvedBg.ink}
      data-glass={resolvedBg.glass ? "true" : "false"}
      style={
        {
          ...themeVars(themeDef),
          "--board-font": `var(${fontDef.cssVar})`,
          "--scene":
            resolvedBg.color ??
            resolvedBg.fluid?.base ??
            resolvedBg.gradient?.base ??
            themeDef.bg,
          background:
            background.kind === "solid"
              ? resolvedBg.color
              : background.kind === "gradient"
                ? resolvedBg.css
                : "transparent",
        } as CSSProperties
      }
    >
      <AppBackground background={background} />
      <header className="top">
        <div className="brand">
          <Mark />
          <span className="brand-name">Bingo 2027</span>
        </div>
        <div className="top-actions">
          <button
            type="button"
            className="btn"
            onClick={() => setShareOpen(true)}
          >
            <IconShare size={16} />
            Compartir
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setDownloadOpen(true)}
          >
            <IconDownload size={16} />
            Descargar
          </button>
        </div>
      </header>

      {readOnly ? (
        <div className="banner">
          <p>Estás viendo un bingo compartido.</p>
          <button type="button" className="btn btn-primary" onClick={startMine}>
            Haz el tuyo
          </button>
        </div>
      ) : null}

      <main className="main">
        <div className="masthead">
          {hydrated && !readOnly ? (
            <input
              className="title-input"
              value={title}
              maxLength={48}
              aria-label="Título del bingo"
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (!title.trim()) setTitle("Mi Bingo 2027");
              }}
            />
          ) : (
            <p className="title-input">{title}</p>
          )}
          {hydrated && !readOnly ? (
            <input
              className="name-input"
              value={name}
              maxLength={40}
              aria-label="Nombre o handle, opcional"
              placeholder="tu nombre o @handle"
              onChange={(e) => setName(e.target.value)}
            />
          ) : (
            <p className="name-input">{name || "\u00a0"}</p>
          )}
        </div>

        <BingoGrid />

        <p
          className={`bingo-status ${bingoLines.length ? "" : "muted"} ${
            bingoLines.length === 0 && (readOnly || mode !== "check")
              ? "is-blank"
              : ""
          }`}
          aria-live="polite"
        >
          {bingoLines.length === 1
            ? "Bingo"
            : bingoLines.length > 1
              ? `${bingoLines.length} líneas`
              : mode === "check" && !readOnly
                ? "Toca una casilla cuando la cumplas"
                : "\u00a0"}
        </p>

        {readOnly ? null : (
          <>
            <div className="toolbar">
              <div className="segment" role="group" aria-label="Modo">
                <button
                  type="button"
                  className={mode === "edit" ? "is-on" : ""}
                  aria-pressed={mode === "edit"}
                  onClick={() => setMode("edit")}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className={mode === "check" ? "is-on" : ""}
                  aria-pressed={mode === "check"}
                  onClick={() => setMode("check")}
                >
                  Marcar
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onRandom}
              >
                Aleatorio
              </button>
              <button type="button" className="btn" onClick={onReroll}>
                Rellenar todo
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setClearOpen(true)}
              >
                Limpiar
              </button>
              <button
                type="button"
                className="btn look-trigger"
                onClick={() => setLookOpen(true)}
              >
                Apariencia
              </button>
            </div>

            <div className="look-inline">
              <LookPanel {...lookProps} />
            </div>
          </>
        )}
      </main>

      <BingoBurst lines={bingoLines.length} ready={hydrated} />
      <ShareDialog open={shareOpen} onOpenChange={setShareOpen} />
      <DownloadDialog open={downloadOpen} onOpenChange={setDownloadOpen} />
      <ClearDialog open={clearOpen} onOpenChange={setClearOpen} />
      <Sheet
        open={lookOpen}
        onOpenChange={setLookOpen}
        title="Apariencia"
      >
        <LookPanel {...lookProps} />
      </Sheet>
    </div>
  );
}

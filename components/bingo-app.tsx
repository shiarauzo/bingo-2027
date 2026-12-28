"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import {
  accentVars,
  resolveBackground,
  resolvedAccent,
} from "@/lib/backgrounds";
import {
  asGrid,
  completedLines,
  editableCount,
  emptyCount,
  filledCount,
  markedCount,
} from "@/lib/board";
import { defaultTitle, isDefaultTitle } from "@/lib/i18n";
import { toastUndo } from "@/lib/undo-toast";
import { THEMES, getFont, themeVars } from "@/lib/themes";
import { useBoardStore } from "@/store/use-board";
import { useCopy, useLocaleStore } from "@/store/use-locale";
import { BingoBurst } from "./bingo-burst";
import { BingoGrid } from "./bingo-grid";
import { CellEditor } from "./cell-editor";
import { ClearDialog } from "./clear-dialog";
import { DownloadDialog } from "./download-dialog";
import { AppBackground } from "./fluid-bg";
import { IconDownload, IconShare } from "./icons";
import { Mark } from "./mark";
import { MoreMenu } from "./more-menu";
import { ShareDialog } from "./share-dialog";

export function BingoApp() {
  const hydrated = useBoardStore((s) => s.hydrated);
  const title = useBoardStore((s) => s.title);
  const name = useBoardStore((s) => s.name);
  const theme = useBoardStore((s) => s.theme);
  const font = useBoardStore((s) => s.font);
  const background = useBoardStore((s) => s.background);
  const accentLocked = useBoardStore((s) => s.accentLocked);
  const mode = useBoardStore((s) => s.mode);
  const readOnly = useBoardStore((s) => s.readOnly);
  const done = useBoardStore((s) => s.done);
  const cells = useBoardStore((s) => s.cells);
  const grid = asGrid(useBoardStore((s) => s.grid));
  const setTitle = useBoardStore((s) => s.setTitle);
  const setName = useBoardStore((s) => s.setName);
  const setTheme = useBoardStore((s) => s.setTheme);
  const setFont = useBoardStore((s) => s.setFont);
  const setBackground = useBoardStore((s) => s.setBackground);
  const setGrid = useBoardStore((s) => s.setGrid);
  const setMode = useBoardStore((s) => s.setMode);
  const fillEmpty = useBoardStore((s) => s.fillEmpty);
  const rerollAll = useBoardStore((s) => s.rerollAll);
  const startMine = useBoardStore((s) => s.startMine);
  const shareError = useBoardStore((s) => s.shareError);
  const dismissShareError = useBoardStore((s) => s.dismissShareError);
  const undo = useBoardStore((s) => s.undo);
  const copy = useCopy();

  const router = useRouter();
  const [shareOpen, setShareOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [cellIndex, setCellIndex] = useState<number | null>(null);

  useEffect(() => {
    useLocaleStore.getState().hydrate();
    useBoardStore.getState().hydrate();
    const locale = useLocaleStore.getState().locale;
    const current = useBoardStore.getState();
    if (isDefaultTitle(current.title)) current.setTitle(defaultTitle(locale));
    const onHash = () => useBoardStore.getState().hydrate();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") {
        return;
      }
      if (event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      event.preventDefault();
      if (undo()) toast(copy.undone);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, copy.undone]);

  const themeDef = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  const fontDef = getFont(font);
  const resolvedBg = resolveBackground(background);
  const tone = resolvedAccent(background, accentLocked, {
    free: themeDef.free,
    freeText: themeDef.freeText,
    accent: themeDef.accent,
  });
  const bingoLines = completedLines(done);
  const vacancies = emptyCount(cells);
  const filled = filledCount(cells);
  const marked = markedCount(done);
  const total = editableCount(grid);

  const onRandom = () => {
    if (vacancies === 0) {
      toast(copy.noEmpty);
      return;
    }
    const added = fillEmpty();
    toastUndo(copy.filledToast(added));
  };

  const onReroll = () => {
    const changed = rerollAll();
    if (changed) toastUndo(copy.newGoals);
    else toast(copy.nothingToChange);
  };

  const look = {
    theme,
    font,
    background,
    grid,
    onTheme: setTheme,
    onFont: setFont,
    onBackground: setBackground,
    onGrid: setGrid,
  };

  return (
    <div
      className="app"
      data-theme={theme}
      data-font={font}
      data-grid={grid}
      data-ink={resolvedBg.ink}
      data-glass={resolvedBg.glass ? "true" : "false"}
      style={
        {
          ...themeVars(themeDef),
          ...accentVars(tone),
          ...(resolvedBg.ink === "light"
            ? {
                "--text": "#F4EFE6",
                "--muted": "#C8C2B8",
                "--surface": "#1B1A17",
                "--line": "rgba(255,255,255,0.16)",
                "--bg": "#11100E",
              }
            : {}),
          "--board-font": `var(${fontDef.cssVar})`,
          "--scene":
            resolvedBg.color ??
            resolvedBg.fluid?.base ??
            resolvedBg.gradient?.base ??
            themeDef.bg,
          background: "transparent",
        } as CSSProperties
      }
    >
      <AppBackground background={background} />
      <header className="top">
        <Link href="/" className="brand glass">
          <Mark />
          <span className="brand-name">Bingo 2027</span>
        </Link>
        <div className="top-actions">
          {mode === "check" && !readOnly ? (
            <button
              type="button"
              className="btn mode-pill"
              onClick={() => setMode("edit")}
            >
              {copy.mark} {marked}/{total}
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            onClick={() => setShareOpen(true)}
          >
            <IconShare size={16} />
            {copy.share}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setDownloadOpen(true)}
          >
            <IconDownload size={16} />
            {copy.download}
          </button>
          {readOnly ? null : (
            <MoreMenu
              open={moreOpen}
              onOpenChange={(next) => {
                setMoreOpen(next);
                if (!next) setLookOpen(false);
              }}
              mode={mode}
              filled={filled}
              marked={marked}
              lookOpen={lookOpen}
              onLookOpenChange={setLookOpen}
              onMode={setMode}
              onRandom={() => {
                onRandom();
                setMoreOpen(false);
              }}
              onReroll={() => {
                onReroll();
                setMoreOpen(false);
              }}
              onClear={() => {
                setMoreOpen(false);
                setClearOpen(true);
              }}
              look={look}
            />
          )}
        </div>
      </header>

      {shareError ? (
        <div className="banner glass" role="alert">
          <p>{copy.shareError}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={dismissShareError}
          >
            {copy.dismissShare}
          </button>
        </div>
      ) : null}

      {readOnly ? (
        <div className="banner glass">
          <p>{copy.sharedBanner}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              startMine();
              router.push("/crear");
            }}
          >
            {copy.makeMine}
          </button>
        </div>
      ) : null}

      <main className="main">
        <div className="masthead glass">
          {hydrated && !readOnly ? (
            <label className="field">
              <input
                className="title-input"
                value={title}
                maxLength={48}
                aria-label={copy.titleAria}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => {
                  if (!title.trim()) setTitle(defaultTitle(useLocaleStore.getState().locale));
                }}
              />
              <span className="char-count">{title.length}/48</span>
            </label>
          ) : (
            <p className="title-input">{title}</p>
          )}
          {hydrated && !readOnly ? (
            <label className="field">
              <input
                className="name-input"
                value={name}
                maxLength={40}
                aria-label={copy.nameAria}
                placeholder={copy.namePlaceholder}
                onChange={(e) => setName(e.target.value)}
              />
              <span className="char-count">{name.length}/40</span>
            </label>
          ) : (
            <p className="name-input">{name || "\u00a0"}</p>
          )}
        </div>

        <BingoGrid onEditCell={setCellIndex} />

        <p
          className={`bingo-status ${bingoLines.length ? "glass" : "muted"} ${
            bingoLines.length === 0 && (readOnly || mode !== "check")
              ? "is-blank"
              : ""
          }`}
          aria-live="polite"
        >
          {bingoLines.length === 1
            ? copy.bingo
            : bingoLines.length > 1
              ? copy.lines(bingoLines.length)
              : mode === "check" && !readOnly
                ? copy.markHint
                : "\u00a0"}
        </p>
      </main>

      <BingoBurst lines={bingoLines.length} ready={hydrated} />
      <ShareDialog open={shareOpen} onOpenChange={setShareOpen} />
      <DownloadDialog open={downloadOpen} onOpenChange={setDownloadOpen} />
      <ClearDialog open={clearOpen} onOpenChange={setClearOpen} />
      <CellEditor index={cellIndex} onIndexChange={setCellIndex} />
    </div>
  );
}

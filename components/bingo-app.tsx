"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import {
  accentVars,
  resolveBackground,
  resolvedAccent,
} from "@/lib/backgrounds";
import { critterFor } from "@/lib/critters";
import {
  asGrid,
  completedLines,
  editableCount,
  emptyCount,
  filledCount,
  markedCount,
  type BoardState,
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
import { BoardLockup } from "./board-title";
import { CritterAvatar } from "./critter";
import { Mark, Wordmark } from "./mark";
import { MoreMenu } from "./more-menu";
import { ShareDialog } from "./share-dialog";

export function BingoApp({ shared }: { shared?: BoardState } = {}) {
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
  const storedCritter = useBoardStore((s) => s.critter);
  const rerollPet = useBoardStore((s) => s.rerollCritter);
  const shareError = useBoardStore((s) => s.shareError);
  const dismissShareError = useBoardStore((s) => s.dismissShareError);
  const undo = useBoardStore((s) => s.undo);
  const copy = useCopy();
  const [shareOpen, setShareOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [cellIndex, setCellIndex] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);

  useEffect(() => {
    useLocaleStore.getState().hydrate();
    if (shared) {
      useBoardStore.setState({
        ...shared,
        readOnly: true,
        hydrated: true,
        mode: "check",
        history: [],
        shareError: false,
      });
      return;
    }
    useBoardStore.getState().hydrate();
    const locale = useLocaleStore.getState().locale;
    const current = useBoardStore.getState();
    if (isDefaultTitle(current.title)) current.setTitle(defaultTitle(locale));
    const onHash = () => useBoardStore.getState().hydrate();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [shared]);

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
  const critterId = critterFor(name, storedCritter);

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
      className={`app${readOnly ? " is-shared" : ""}`}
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
      {readOnly ? (
        <header className="share-bar">
          <Link href="/" className="brand">
            <Mark />
            <Wordmark />
          </Link>
          <p className="share-bar-copy">{copy.sharedBanner}</p>
          <Link
            href="/crear"
            className="btn btn-primary"
            onClick={() => startMine()}
          >
            {copy.makeMine}
          </Link>
        </header>
      ) : (
        <header className="top">
          <Link href="/" className="brand">
            <Mark />
            <Wordmark />
          </Link>
          <div className="top-actions">
            {mode === "check" ? (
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
          </div>
        </header>
      )}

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

      <main className="main">
        <div className="board-head">
          {hydrated && !readOnly && editingTitle ? (
            <label className="field">
              <input
                className="title-input"
                value={title}
                maxLength={48}
                aria-label={copy.titleAria}
                autoFocus
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => {
                  if (!title.trim()) setTitle(defaultTitle(useLocaleStore.getState().locale));
                  setEditingTitle(false);
                }}
              />
              <span className="char-count">{title.length}/48</span>
            </label>
          ) : (
            <button
              type="button"
              className="board-head-title"
              aria-label={copy.titleAria}
              onClick={() => {
                if (hydrated && !readOnly) setEditingTitle(true);
              }}
            >
              <BoardLockup title={title} />
            </button>
          )}
          {hydrated && !readOnly ? (
            <div className="board-lockup-tag">
              {critterId ? (
                <CritterAvatar
                  key="pet"
                  id={critterId}
                  ink={resolvedBg.ink}
                  onReroll={rerollPet}
                />
              ) : null}
              <input
                className="name-input"
                value={name}
                maxLength={40}
                size={Math.max(8, (name || copy.namePlaceholder).length)}
                aria-label={copy.nameAria}
                placeholder={copy.namePlaceholder}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          ) : name ? (
            <p className="board-lockup-tag">
              {critterId ? (
                <CritterAvatar key="pet" id={critterId} ink={resolvedBg.ink} />
              ) : null}
              {name}
            </p>
          ) : readOnly ? null : (
            <p className="board-lockup-tag is-empty">{copy.namePlaceholder}</p>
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

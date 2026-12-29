"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { asGrid, cellNumber, isCenter, maxChars } from "@/lib/board";
import { useBoardStore } from "@/store/use-board";
import { useCopy, useLocaleStore } from "@/store/use-locale";
import { useFitCellFont } from "./use-fit-cell-font";
import { IconCheck, IconDice, IconLock, IconStar } from "./icons";

type Props = {
  index: number;
  inLine: boolean;
  stagger: string;
  sheetEdit?: boolean;
  onEditCell?: (index: number) => void;
};

export function BingoCell({
  index,
  inLine,
  stagger,
  sheetEdit = false,
  onEditCell,
}: Props) {
  const grid = asGrid(useBoardStore((s) => s.grid));
  const text = useBoardStore((s) => s.cells[index]);
  const done = useBoardStore((s) => s.done[index]);
  const locked = useBoardStore((s) => s.locked[index]);
  const mode = useBoardStore((s) => s.mode);
  const readOnly = useBoardStore((s) => s.readOnly);
  const setCell = useBoardStore((s) => s.setCell);
  const toggleDone = useBoardStore((s) => s.toggleDone);
  const toggleLock = useBoardStore((s) => s.toggleLock);
  const shuffleCell = useBoardStore((s) => s.shuffleCell);
  const copy = useCopy();
  const locale = useLocaleStore((s) => s.locale);

  const free = isCenter(index, grid);
  const areaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const longPress = useRef<number | null>(null);
  const pressed = useRef(false);

  const editing = !readOnly && mode === "edit" && !free;
  const limit = maxChars(grid);
  const nearLimit = text.length >= limit - 8;

  useEffect(() => {
    return () => {
      if (longPress.current) window.clearTimeout(longPress.current);
    };
  }, []);

  const number = cellNumber(index, grid);
  const label = free
    ? copy.freeAria
    : text
      ? copy.cellFilledAria(number, text)
      : copy.cellEmptyAria(number);

  const startPress = () => {
    if (readOnly || free || mode === "check") return;
    pressed.current = false;
    longPress.current = window.setTimeout(() => {
      pressed.current = true;
      toggleDone(index);
    }, 550);
  };

  const endPress = () => {
    if (longPress.current) window.clearTimeout(longPress.current);
  };

  const delay = { "--stagger": stagger } as CSSProperties;
  const { fontSize, tight } = useFitCellFont(text, areaRef, grid);
  const textStyle = fontSize ? ({ fontSize: `${fontSize}px` } as CSSProperties) : undefined;
  const textClass = `cell-text${tight ? " is-tight" : ""}`;
  const inputClass = `cell-input${tight ? " is-tight" : ""}`;
  const openSheet = () => onEditCell?.(index);

  if (free) {
    return (
      <div
        className="cell cell-free"
        role="gridcell"
        data-index={index}
        aria-label={label}
        aria-disabled="true"
        style={delay}
      >
        <IconStar size={22} />
        <span>{copy.free}</span>
      </div>
    );
  }

  if (readOnly || mode === "check") {
    return (
      <button
        type="button"
        className={`cell ${done ? "is-done" : ""} ${inLine ? "in-line" : ""}`}
        data-index={index}
        aria-label={label}
        aria-pressed={done}
        disabled={readOnly}
        style={delay}
        onClick={() => toggleDone(index)}
      >
        <div ref={areaRef} className="cell-area">
          <span className={textClass} lang={locale} style={textStyle}>
            {text}
          </span>
        </div>
        {done ? (
          <span className="cell-tick" aria-hidden="true">
            <IconCheck size={11} />
          </span>
        ) : null}
      </button>
    );
  }

  if (sheetEdit) {
    return (
      <button
        type="button"
        className={`cell cell-edit ${done ? "is-done" : ""} ${inLine ? "in-line" : ""} ${locked ? "is-locked" : ""}`}
        data-index={index}
        aria-label={label}
        style={delay}
        onClick={openSheet}
      >
        <div ref={areaRef} className="cell-area">
          {text ? (
            <span className={textClass} lang={locale} style={textStyle}>
              {text}
            </span>
          ) : (
            <span className="cell-empty">{copy.goalPlaceholder}</span>
          )}
        </div>
        {done ? (
          <span className="cell-tick" aria-hidden="true">
            <IconCheck size={11} />
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <div
      className={`cell cell-edit ${done ? "is-done" : ""} ${inLine ? "in-line" : ""} ${locked ? "is-locked" : ""}`}
      role="gridcell"
      data-index={index}
      aria-label={label}
      style={delay}
      onPointerDown={startPress}
      onPointerUp={endPress}
      onPointerLeave={endPress}
      onPointerCancel={endPress}
    >
      <div ref={areaRef} className="cell-area">
        <textarea
          ref={inputRef}
          className={inputClass}
          lang={locale}
          value={text}
          maxLength={limit}
          rows={4}
          spellCheck
          aria-label={label}
          placeholder={copy.goalPlaceholder}
          style={textStyle}
          onChange={(e) => {
            if (pressed.current) return;
            setCell(index, e.target.value.slice(0, limit));
          }}
          onClick={(e) => {
            if (pressed.current) {
              e.preventDefault();
              pressed.current = false;
            }
          }}
        />
      </div>
      {done ? (
        <span className="cell-tick" aria-hidden="true">
          <IconCheck size={11} />
        </span>
      ) : null}
      {editing && nearLimit ? (
        <span className="char-count is-cell">
          {text.length}/{limit}
        </span>
      ) : null}
      {editing ? (
        <div className="cell-tools">
          <button
            type="button"
            className="icon-btn"
            aria-label={copy.shuffleGoal}
            onClick={(e) => {
              e.stopPropagation();
              shuffleCell(index);
            }}
          >
            <IconDice size={14} />
          </button>
          <button
            type="button"
            className={`icon-btn ${locked ? "is-on" : ""}`}
            aria-label={locked ? copy.unlock : copy.lock}
            aria-pressed={locked}
            onClick={(e) => {
              e.stopPropagation();
              toggleLock(index);
            }}
          >
            <IconLock size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

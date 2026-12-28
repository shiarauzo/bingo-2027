"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { MAX_CHARS, asGrid, cellNumber, isCenter } from "@/lib/board";
import { canvasMeasure, fitText } from "@/lib/fit-text";
import { getFont } from "@/lib/themes";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";
import { IconDice, IconLock, IconStar } from "./icons";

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
  const font = useBoardStore((s) => s.font);
  const mode = useBoardStore((s) => s.mode);
  const readOnly = useBoardStore((s) => s.readOnly);
  const setCell = useBoardStore((s) => s.setCell);
  const toggleDone = useBoardStore((s) => s.toggleDone);
  const toggleLock = useBoardStore((s) => s.toggleLock);
  const shuffleCell = useBoardStore((s) => s.shuffleCell);
  const copy = useCopy();

  const free = isCenter(index, grid);
  const areaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const longPress = useRef<number | null>(null);
  const pressed = useRef(false);

  const family = getFont(font).family;
  const editing = !readOnly && mode === "edit" && !free;

  useLayoutEffect(() => {
    const box = areaRef.current;
    const field = inputRef.current;
    if (!box) return;

    const apply = () => {
      const w = box.clientWidth - 8;
      const h = box.clientHeight - 8;
      if (w < 8 || h < 8) return;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const quote =
        getComputedStyle(box).fontFamily ||
        (family.includes(" ") ? `"${family}"` : family);
      const raw = canvasMeasure(ctx, quote, 500);
      const measureAt = (size: number, value: string) => raw(size, value) * 1.2;
      const fitted = fitText({
        text: text || "",
        maxWidth: w,
        maxHeight: h,
        measureAt,
        minSize: 7,
        maxSize: Math.min(17, h * 0.36),
        lineHeight: 1.12,
      });
      box.style.setProperty("--cell-size", `${fitted.fontSize}px`);
      if (field) field.style.fontSize = `${fitted.fontSize}px`;
      const label = box.querySelector(".cell-text") as HTMLElement | null;
      if (label) {
        label.style.fontSize = `${fitted.fontSize}px`;
        label.textContent = fitted.lines.join("\n") || text;
      }
    };

    apply();
    const later = window.setTimeout(apply, 420);
    void document.fonts.ready.then(apply);
    const ro = new ResizeObserver(apply);
    ro.observe(box);
    return () => {
      window.clearTimeout(later);
      ro.disconnect();
    };
  }, [text, family, done, mode]);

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
          <span className="cell-text">{text}</span>
        </div>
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
            <span className="cell-text">{text}</span>
          ) : (
            <span className="cell-empty">{copy.goalPlaceholder}</span>
          )}
        </div>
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
          className="cell-input"
          value={text}
          maxLength={MAX_CHARS}
          rows={3}
          spellCheck
          aria-label={label}
          placeholder={copy.goalPlaceholder}
          onChange={(e) => {
            if (pressed.current) return;
            setCell(index, e.target.value);
          }}
          onClick={(e) => {
            if (pressed.current) {
              e.preventDefault();
              pressed.current = false;
            }
          }}
        />
      </div>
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

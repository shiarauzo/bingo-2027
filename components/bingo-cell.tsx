"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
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

function CellCopy({
  text,
  locale,
  fontSize,
  tight,
  areaRef,
  inputRef,
  editable,
  limit,
  label,
  placeholder,
  onChange,
  onClick,
}: {
  text: string;
  locale: string;
  fontSize?: number;
  tight: boolean;
  areaRef: RefObject<HTMLDivElement | null>;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  editable: boolean;
  limit: number;
  label: string;
  placeholder: string;
  onChange?: (value: string) => void;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const style = fontSize
    ? ({ fontSize: `${fontSize}px` } as CSSProperties)
    : undefined;
  const className = `cell-copy${tight ? " is-tight" : ""}`;
  return (
    <div ref={areaRef} className="cell-area">
      {editable ? (
        <textarea
          ref={inputRef}
          className={className}
          lang={locale}
          value={text}
          maxLength={limit}
          rows={4}
          spellCheck
          aria-label={label}
          placeholder={placeholder}
          style={style}
          onChange={(e) => onChange?.(e.target.value)}
          onClick={onClick}
        />
      ) : (
        <span
          className={text ? className : `${className} cell-empty`}
          lang={locale}
          style={text ? style : undefined}
        >
          {text || placeholder}
        </span>
      )}
    </div>
  );
}

function CheckBadge() {
  return (
    <span className="cell-tick" aria-hidden="true">
      <IconCheck size={11} />
    </span>
  );
}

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

  const copyProps = {
    text,
    locale,
    fontSize,
    tight,
    areaRef,
    limit,
    label,
    placeholder: copy.goalPlaceholder,
  };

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
        <CellCopy {...copyProps} editable={false} />
        {done ? <CheckBadge /> : null}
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
        <CellCopy
          {...copyProps}
          editable={false}
          text={text}
          placeholder={copy.goalPlaceholder}
        />
        {done ? <CheckBadge /> : null}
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
      <CellCopy
        {...copyProps}
        inputRef={inputRef}
        editable
        onChange={(value) => {
          if (pressed.current) return;
          setCell(index, value.slice(0, limit));
        }}
        onClick={(e) => {
          if (pressed.current) {
            e.preventDefault();
            pressed.current = false;
          }
        }}
      />
      {done ? <CheckBadge /> : null}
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

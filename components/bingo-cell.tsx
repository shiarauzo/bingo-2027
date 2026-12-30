"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type RefCallback,
  type RefObject,
} from "react";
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

function CellText({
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
  fontSize: number;
  tight: boolean;
  areaRef: RefCallback<HTMLDivElement>;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  editable: boolean;
  limit: number;
  label: string;
  placeholder: string;
  onChange?: (value: string) => void;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const style = { fontSize: `${fontSize}px` } as CSSProperties;
  const className = `cell-copy${tight ? " is-tight" : ""}${text ? "" : " cell-empty"}`;
  return (
    <div ref={areaRef} className="cell-area">
      <textarea
        ref={inputRef}
        className={className}
        data-cell-text=""
        data-font-size={fontSize ?? ""}
        lang={locale}
        value={text}
        readOnly={!editable}
        tabIndex={editable ? 0 : -1}
        maxLength={limit}
        rows={1}
        cols={1}
        spellCheck={editable}
        aria-hidden={!editable}
        aria-label={editable ? label : undefined}
        placeholder={placeholder}
        style={style}
        onChange={(e) => onChange?.(e.target.value)}
        onClick={onClick}
      />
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
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const longPress = useRef<number | null>(null);
  const pressed = useRef(false);

  const markMode = readOnly || mode === "check";
  const canType = !markMode && !sheetEdit;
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
  const { fontSize, tight, areaRef } = useFitCellFont(text, grid);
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
        <span className="free-year">{copy.free}</span>
      </div>
    );
  }

  const activate = () => {
    if (markMode) {
      if (!readOnly) toggleDone(index);
      return;
    }
    if (sheetEdit) openSheet();
  };

  const onKeyActivate = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!markMode && !sheetEdit) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    activate();
  };

  return (
    <div
      className={`cell ${canType ? "cell-edit" : ""} ${done ? "is-done" : ""} ${inLine ? "in-line" : ""} ${locked ? "is-locked" : ""}`}
      role={markMode || sheetEdit ? "button" : "gridcell"}
      data-index={index}
      aria-label={label}
      aria-pressed={markMode ? done : undefined}
      aria-disabled={markMode && readOnly ? true : undefined}
      tabIndex={markMode && !readOnly ? 0 : undefined}
      style={delay}
      onClick={markMode || sheetEdit ? activate : undefined}
      onKeyDown={onKeyActivate}
      onPointerDown={canType ? startPress : undefined}
      onPointerUp={canType ? endPress : undefined}
      onPointerLeave={canType ? endPress : undefined}
      onPointerCancel={canType ? endPress : undefined}
    >
      <CellText
        text={text}
        locale={locale}
        fontSize={fontSize}
        tight={tight}
        areaRef={areaRef}
        inputRef={inputRef}
        editable={canType}
        limit={limit}
        label={label}
        placeholder={copy.goalPlaceholder}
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
      {canType && nearLimit ? (
        <span className="char-count is-cell">
          {text.length}/{limit}
        </span>
      ) : null}
      {canType ? (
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

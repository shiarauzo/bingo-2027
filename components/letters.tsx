"use client";

import type { CSSProperties } from "react";

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (n: number, s: number) => (n >> s) & 255;
  const r = Math.round(ch(pa, 16) + (ch(pb, 16) - ch(pa, 16)) * t);
  const g = Math.round(ch(pa, 8) + (ch(pb, 8) - ch(pa, 8)) * t);
  const bl = Math.round(ch(pa, 0) + (ch(pb, 0) - ch(pa, 0)) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

type Props = {
  text: string;
  progress: number;
  ink?: string;
  accent?: string;
  mid?: string;
  highlight?: string;
  highlightColor?: string;
  reduce?: boolean;
};

export function Letters({
  text,
  progress,
  ink = "#0b1d3a",
  accent = "#3f7cff",
  mid,
  highlight,
  highlightColor = "#5b7cf0",
  reduce = false,
}: Props) {
  const chars = Array.from(text);
  const n = Math.max(chars.length, 1);
  const hiStart =
    highlight && highlight.length ? text.indexOf(highlight) : -1;
  const hiEnd = hiStart >= 0 && highlight ? hiStart + highlight.length : -1;

  return (
    <span className="hl-letters">
      {chars.map((ch, i) => {
        const local = reduce
          ? 1
          : Math.min(1, Math.max(0, progress * (n + 3) - i));
        const blur = (1 - local) * 8;
        const final =
          hiStart >= 0 && i >= hiStart && i < hiEnd ? highlightColor : ink;
        const via = mid ?? accent;
        const color =
          local <= 0
            ? accent
            : local < 0.5
              ? mix(accent, via, local / 0.5)
              : mix(via, final, (local - 0.5) / 0.5);
        const style = {
          color,
          display: ch === " " ? "inline" : "inline-block",
          filter: blur > 0.2 ? `blur(${blur}px)` : "none",
          opacity: local <= 0 ? 0 : 0.35 + local * 0.65,
        } as CSSProperties;
        return (
          <span key={`${ch}-${i}`} style={style}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}

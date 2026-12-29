"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { browserMeasure, fitCellFont } from "@/lib/fit-text";

export function useFitCellFont(text: string, grid: 4 | 5) {
  const fallback = grid === 4 ? 15 : 13;
  const [fontSize, setFontSize] = useState(fallback);
  const [tight, setTight] = useState(false);
  const node = useRef<HTMLElement | null>(null);

  const fit = useCallback(
    (el: HTMLElement | null) => {
      node.current = el;
      if (!el) return;
      const cell = el.closest(".cell") as HTMLElement | null;
      const box = cell ?? el;
      const width = Math.max(8, el.clientWidth);
      if (width < 4) return;
      const compact = width < 72;
      const maxSize = grid === 4 ? (compact ? 12 : 15) : compact ? 10 : 13;
      const family = getComputedStyle(box).fontFamily || "sans-serif";
      const weight = parseInt(getComputedStyle(box).fontWeight, 10) || 500;
      const next = fitCellFont({
        text,
        maxWidth: width,
        minSize: 8,
        maxSize,
        measureAt: browserMeasure(family, weight),
      });
      setFontSize(next.fontSize);
      setTight(next.tight);
    },
    [text, grid],
  );

  useLayoutEffect(() => {
    fit(node.current);
    const el = node.current;
    if (!el) return;
    const ro = new ResizeObserver(() => fit(node.current));
    ro.observe(el);
    const cell = el.closest(".cell");
    if (cell) ro.observe(cell);
    return () => ro.disconnect();
  }, [fit]);

  return { fontSize, tight, areaRef: fit };
}

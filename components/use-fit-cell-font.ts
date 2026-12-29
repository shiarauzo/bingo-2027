"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import { browserMeasure, fitCellFont } from "@/lib/fit-text";

export function useFitCellFont(
  text: string,
  areaRef: RefObject<HTMLElement | null>,
  grid: 4 | 5,
) {
  const [fontSize, setFontSize] = useState<number>();
  const [tight, setTight] = useState(false);

  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;

    const run = () => {
      const style = getComputedStyle(el);
      const pad =
        parseFloat(style.getPropertyValue("--cell-copy-pad")) ||
        parseFloat(getComputedStyle(el.parentElement ?? el).getPropertyValue("--cell-copy-pad")) ||
        2;
      const width = Math.max(8, el.clientWidth - pad * 2);
      const compact = width < 72;
      const maxSize = grid === 4 ? (compact ? 12 : 15) : compact ? 10 : 13;
      const cell = el.closest(".cell");
      const cellStyle = cell ? getComputedStyle(cell) : style;
      const family = cellStyle.fontFamily || "sans-serif";
      const weight = parseInt(cellStyle.fontWeight, 10) || 500;
      const next = fitCellFont({
        text,
        maxWidth: width,
        minSize: 8,
        maxSize,
        measureAt: browserMeasure(family, weight),
      });
      setFontSize(next.fontSize);
      setTight(next.tight);
    };

    run();
    const ro = new ResizeObserver(run);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text, grid, areaRef]);

  return { fontSize, tight };
}

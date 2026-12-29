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
      const width = Math.max(8, el.clientWidth - 2);
      const compact = width < 72;
      const maxSize = grid === 4 ? (compact ? 12 : 15) : compact ? 10 : 13;
      const family = getComputedStyle(el).fontFamily || "sans-serif";
      const next = fitCellFont({
        text,
        maxWidth: width,
        minSize: 8,
        maxSize,
        measureAt: browserMeasure(family, 500),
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

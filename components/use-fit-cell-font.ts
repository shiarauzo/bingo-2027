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
      const node =
        el.querySelector<HTMLElement>(".cell-text, textarea") ?? el;
      const style = getComputedStyle(node);
      const padX =
        (parseFloat(style.paddingLeft) || 0) +
        (parseFloat(style.paddingRight) || 0);
      const width = Math.max(8, node.clientWidth - padX - 2);
      const compact = width < 72;
      const maxSize = grid === 4 ? (compact ? 12 : 15) : compact ? 10 : 13;
      const family = style.fontFamily || "sans-serif";
      const weight = parseInt(style.fontWeight, 10) || 500;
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

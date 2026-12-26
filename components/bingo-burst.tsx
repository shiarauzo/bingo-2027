"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function BingoBurst({
  lines,
  ready,
}: {
  lines: number;
  ready: boolean;
}) {
  const prev = useRef(0);
  const primed = useRef(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!primed.current) {
      primed.current = true;
      prev.current = lines;
      return;
    }
    const crossed = lines > 0 && prev.current === 0;
    prev.current = lines;
    if (!crossed) return;
    toast.success("Bingo");
    setShow(true);
    const hide = window.setTimeout(() => setShow(false), 900);
    return () => window.clearTimeout(hide);
  }, [lines, ready]);

  if (!show) return null;

  return (
    <div className="bingo-burst" aria-hidden="true">
      <p className="bingo-burst-mark">Bingo</p>
    </div>
  );
}

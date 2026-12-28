"use client";

import { useEffect, useState } from "react";
import { BingoApp } from "@/components/bingo-app";
import { Landing } from "@/components/landing";
import { readShareLocation } from "@/lib/share";
import { useLocaleStore } from "@/store/use-locale";

export default function Home() {
  const [view, setView] = useState<"boot" | "board" | "landing">("boot");

  useEffect(() => {
    useLocaleStore.getState().hydrate();
    const sync = () => {
      const share = readShareLocation(window.location);
      setView(share.kind === "none" ? "landing" : "board");
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  if (view === "boot") return <div className="boot" aria-hidden="true" />;
  if (view === "board") return <BingoApp />;
  return <Landing />;
}

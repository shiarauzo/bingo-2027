"use client";

import { track } from "@/lib/analytics";
import { KOFI_URL } from "@/lib/kofi";
import { useCopy } from "@/store/use-locale";
import { IconCoffee } from "./icons";

type Props = {
  variant?: "app" | "lp";
};

export function KofiFoot({ variant = "app" }: Props) {
  const copy = useCopy();
  const lp = variant === "lp";
  return (
    <footer className={lp ? "lp-foot" : "app-foot"}>
      <p className={lp ? "lp-made" : undefined}>{copy.madeWith}</p>
      <a
        className={lp ? "lp-kofi" : undefined}
        href={KOFI_URL}
        rel="noreferrer"
        target="_blank"
        onClick={() => track("kofi_clicked")}
      >
        <IconCoffee size={13} />
        {copy.kofiSupport}
      </a>
    </footer>
  );
}

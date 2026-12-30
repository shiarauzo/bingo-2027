"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";
import {
  GITHUB_REPO_URL,
  dismissStarBanner,
  readStarBannerDismissed,
} from "@/lib/github";
import { useCopy } from "@/store/use-locale";
import { IconX } from "./icons";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function StarBanner() {
  const copy = useCopy();
  const stored = useSyncExternalStore(
    subscribe,
    readStarBannerDismissed,
    () => false,
  );
  const [closed, setClosed] = useState(false);

  const onDismiss = useCallback(() => {
    dismissStarBanner();
    setClosed(true);
  }, []);

  if (stored || closed) return null;

  return (
    <div className="star-banner">
      <a
        className="star-banner-link"
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noreferrer"
        onClick={() => track("github_star_clicked")}
      >
        <span className="star-banner-full">{copy.starBanner}</span>
        <span className="star-banner-short">{copy.starBannerShort}</span>
      </a>
      <button
        type="button"
        className="star-banner-close"
        aria-label={copy.starBannerClose}
        onClick={onDismiss}
      >
        <IconX size={14} />
      </button>
    </div>
  );
}

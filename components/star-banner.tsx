"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";
import {
  GITHUB_REPO_URL,
  dismissStarBanner,
  readStarBannerDismissed,
} from "@/lib/github";
import { useCopy } from "@/store/use-locale";
import { IconGithub, IconStar, IconX } from "./icons";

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

  const label = `${copy.starBannerAsk} ${copy.starBannerCta}`;

  return (
    <div className="star-banner">
      <a
        className="star-banner-link"
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noreferrer"
        aria-label={label}
        onClick={() => track("github_star_clicked")}
      >
        <IconGithub size={16} />
        <span className="star-banner-ask">{copy.starBannerAsk}</span>
        <span className="star-banner-cta">
          <IconStar size={13} />
          {copy.starBannerCta}
        </span>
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

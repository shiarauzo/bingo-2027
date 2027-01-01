"use client";

import { track } from "@/lib/analytics";
import {
  PH_BADGE_ALT,
  PH_BADGE_HEIGHT,
  PH_BADGE_SRC,
  PH_BADGE_WIDTH,
  PH_POST_URL,
} from "@/lib/producthunt";

export function ProductHuntBadge() {
  return (
    <a
      className="lp-ph"
      href={PH_POST_URL}
      target="_blank"
      rel="noopener"
      onClick={() => track("product_hunt_badge_clicked")}
    >
      {/* Official Product Hunt embed; next/image would rewrite the live upvote SVG. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={PH_BADGE_SRC}
        alt={PH_BADGE_ALT}
        width={PH_BADGE_WIDTH}
        height={PH_BADGE_HEIGHT}
      />
    </a>
  );
}

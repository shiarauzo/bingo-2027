"use client";

import posthog from "posthog-js";
import type { BgGroup } from "./backgrounds";
import { publicUrl } from "./public-url";

export { publicUrl };

export type TrackProps = {
  landing_cta_clicked: undefined;
  board_created: undefined;
  board_size_changed: { size: 4 | 5 };
  random_filled: undefined;
  cell_marked: { count: number };
  bingo_line: { lines: number };
  blackout: undefined;
  background_changed: { group: BgGroup; id: string };
  board_color_changed: { id: string };
  font_changed: { id: string };
  share_opened: undefined;
  download_opened: undefined;
  share_native: undefined;
  link_copied: undefined;
  share_whatsapp: undefined;
  share_x: undefined;
  wallpaper_downloaded: {
    format: "phone" | "desktop";
    method: "share" | "download";
  };
  shared_view_opened: undefined;
  make_yours_clicked: { from: "shared" };
  kofi_clicked: undefined;
  github_star_clicked: undefined;
  product_hunt_badge_clicked: undefined;
  lang_changed: { lang: "en" | "es" };
};

export type TrackEvent = keyof TrackProps;

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
const EU = HOST.includes("eu.i.posthog.com");

let created = false;

export function doNotTrack(): boolean {
  if (typeof navigator === "undefined") return true;
  const nav = navigator as Navigator & {
    msDoNotTrack?: string;
    globalPrivacyControl?: boolean;
  };
  const flag =
    nav.doNotTrack ??
    (typeof window !== "undefined"
      ? (window as Window & { doNotTrack?: string }).doNotTrack
      : undefined) ??
    nav.msDoNotTrack;
  return flag === "1" || flag === "yes" || nav.globalPrivacyControl === true;
}

function scrub(properties: Record<string, unknown>) {
  for (const key of ["$current_url", "$referrer", "$initial_referrer"]) {
    const value = properties[key];
    if (typeof value === "string") properties[key] = publicUrl(value);
  }
  if (typeof properties.$pathname === "string") {
    properties.$pathname = properties.$pathname.split("#")[0];
  }
  if (typeof properties.$search === "string" && /[?&]b=/.test(properties.$search)) {
    const params = new URLSearchParams(properties.$search);
    params.delete("b");
    const next = params.toString();
    properties.$search = next ? `?${next}` : "";
  }
  return properties;
}

export function bootPosthog() {
  if (typeof window === "undefined") return;
  if (!KEY || posthog.__loaded || doNotTrack()) return;
  posthog.init(KEY, {
    api_host: "/ingest",
    ui_host: EU ? "https://eu.posthog.com" : "https://us.posthog.com",
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: true,
    disable_session_recording: true,
    person_profiles: "identified_only",
    persistence: "localStorage+cookie",
    sanitize_properties: (properties) => scrub(properties),
  });
}

export function rememberRef(ref: string) {
  if (!posthog.__loaded) return;
  const clean = ref.trim().slice(0, 64);
  if (!/^[a-z0-9_-]+$/i.test(clean)) return;
  posthog.register({ ref: clean });
}

export function capturePageview() {
  if (!posthog.__loaded) return;
  posthog.capture("$pageview", {
    $current_url: publicUrl(window.location.href),
    $pathname: window.location.pathname,
  });
}

export function noteExistingBoard() {
  created = true;
}

export function trackBoardCreated() {
  if (created) return;
  created = true;
  track("board_created");
}

export function track<E extends TrackEvent>(
  event: E,
  ...args: TrackProps[E] extends undefined ? [] : [props: TrackProps[E]]
) {
  if (typeof window === "undefined") return;
  if (!posthog.__loaded) return;
  const props = args[0];
  if (props) posthog.capture(event, props);
  else posthog.capture(event);
}

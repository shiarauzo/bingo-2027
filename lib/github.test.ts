import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GITHUB_REPO_URL,
  STAR_BANNER_BOOT,
  STAR_BANNER_KEY,
  dismissStarBanner,
  readStarBannerDismissed,
} from "./github";

describe("github star banner", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("points at the public repo", () => {
    expect(GITHUB_REPO_URL).toBe("https://github.com/shiarauzo/bingo-2027");
    expect(STAR_BANNER_BOOT).toContain(STAR_BANNER_KEY);
  });

  it("remembers dismissal", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    });

    expect(readStarBannerDismissed()).toBe(false);
    dismissStarBanner();
    expect(store.get(STAR_BANNER_KEY)).toBe("1");
    expect(readStarBannerDismissed()).toBe(true);
  });
});

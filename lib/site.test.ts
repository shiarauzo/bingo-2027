import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_SITE_URL,
  OG_IMAGE_URL,
  SITE_URL,
  TWITTER_IMAGE_URL,
  boardOgImageUrl,
  boardTwitterImageUrl,
  boardUrl,
  publicOrigin,
  shouldCanonicalRedirect,
  siteHost,
} from "./site";

describe("SITE_URL", () => {
  it("defaults to mybingo27.vercel.app", () => {
    expect(DEFAULT_SITE_URL).toBe("https://mybingo27.vercel.app");
    expect(SITE_URL).toBe("https://mybingo27.vercel.app");
    expect(siteHost()).toBe("mybingo27.vercel.app");
    expect(publicOrigin()).toBe(SITE_URL);
  });

  it("points OG, Twitter, and share URLs at SITE_URL", () => {
    expect(OG_IMAGE_URL).toBe("https://mybingo27.vercel.app/opengraph-image");
    expect(TWITTER_IMAGE_URL).toBe("https://mybingo27.vercel.app/twitter-image");
    expect(boardUrl("ab3dk2p")).toBe("https://mybingo27.vercel.app/b/ab3dk2p");
    expect(boardOgImageUrl("ab3dk2p")).toBe(
      "https://mybingo27.vercel.app/b/ab3dk2p/opengraph-image",
    );
    expect(boardTwitterImageUrl("ab3dk2p")).toBe(
      "https://mybingo27.vercel.app/b/ab3dk2p/twitter-image",
    );
  });
});

describe("shouldCanonicalRedirect", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("redirects the old production host", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_URL", "bingo-2027-abc123-shiarauzo.vercel.app");
    expect(shouldCanonicalRedirect("bingo-2027-seven.vercel.app")).toBe(true);
  });

  it("leaves the canonical host, previews, and unique deployments alone", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_URL", "bingo-2027-abc123-shiarauzo.vercel.app");
    expect(shouldCanonicalRedirect("mybingo27.vercel.app")).toBe(false);
    expect(
      shouldCanonicalRedirect(
        "bingo-2027-git-cursor-canonical-domain-fb45-shiarauzo.vercel.app",
      ),
    ).toBe(false);
    expect(
      shouldCanonicalRedirect("bingo-2027-abc123-shiarauzo.vercel.app"),
    ).toBe(false);
    expect(shouldCanonicalRedirect("localhost:3000")).toBe(false);
  });

  it("does not redirect Vercel preview", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "bingo-2027-abc123-shiarauzo.vercel.app");
    expect(shouldCanonicalRedirect("bingo-2027-seven.vercel.app")).toBe(false);
  });
});

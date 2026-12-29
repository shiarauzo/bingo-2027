export const DEFAULT_SITE_URL = "https://mybingo27.vercel.app";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
).replace(/\/$/, "");

export function siteHost(): string {
  return new URL(SITE_URL).host;
}

export function publicOrigin(): string {
  return SITE_URL;
}

export function shouldCanonicalRedirect(host: string): boolean {
  const hostname = host.split(":")[0];
  if (!hostname) return false;
  if (hostname === siteHost()) return false;
  if (hostname === "localhost" || hostname === "127.0.0.1") return false;
  if (hostname.includes("-git-")) return false;
  const deployment = process.env.VERCEL_URL?.replace(/^https?:\/\//, "").split(
    ":",
  )[0];
  if (deployment && hostname === deployment) return false;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return false;
  }
  return true;
}

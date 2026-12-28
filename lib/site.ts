export const SITE = "https://bingo-2027-seven.vercel.app";

export function publicOrigin(requestUrl?: string): string {
  if (process.env.VERCEL) return SITE;
  if (requestUrl) return new URL(requestUrl).origin;
  return SITE;
}

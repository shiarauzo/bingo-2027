export const GITHUB_REPO_URL = "https://github.com/shiarauzo/bingo-2027";

export const STAR_BANNER_KEY = "bingo-2027-star-banner";

export const STAR_BANNER_BOOT = `try{if(localStorage.getItem(${JSON.stringify(STAR_BANNER_KEY)})==="1")document.documentElement.dataset.starBanner="off"}catch(e){}`;

export function readStarBannerDismissed() {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STAR_BANNER_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissStarBanner() {
  try {
    localStorage.setItem(STAR_BANNER_KEY, "1");
  } catch {
    /* private mode */
  }
  try {
    document.documentElement.dataset.starBanner = "off";
  } catch {
    /* ssr */
  }
}

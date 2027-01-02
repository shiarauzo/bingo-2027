export const SHARE_FILE_NAME = "my-2027-bingo.png";
export const SHARE_TITLE = "My 2027 Bingo";

export type SaveMethod = "share" | "download";

export type SaveResult =
  | { ok: true; method: SaveMethod }
  | { ok: false; aborted: true }
  | { ok: false; aborted: false };

export type SaveToastKey =
  | "wallpaperSavedShare"
  | "wallpaperSavedDownloads"
  | "wallpaperSaved";

export function isTouchDevice() {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return false;
  }
  if (navigator.maxTouchPoints > 0) return true;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function isIos() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

export function isAbortError(err: unknown) {
  return (
    (typeof DOMException !== "undefined" &&
      err instanceof DOMException &&
      err.name === "AbortError") ||
    (typeof err === "object" &&
      err !== null &&
      "name" in err &&
      (err as { name: string }).name === "AbortError")
  );
}

export function canShareFiles(file: File) {
  if (!isTouchDevice()) return false;
  if (typeof navigator === "undefined") return false;
  if (typeof navigator.canShare !== "function") return false;
  if (typeof navigator.share !== "function") return false;
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export function wallpaperSavedCopy(method: SaveMethod): SaveToastKey {
  if (method === "share") return "wallpaperSavedShare";
  if (isTouchDevice() && !isIos()) return "wallpaperSavedDownloads";
  return "wallpaperSaved";
}

export function asPngFile(blob: Blob, filename: string) {
  const name = filename.toLowerCase().endsWith(".png")
    ? filename
    : `${filename}.png`;
  const type = "image/png";
  const body = blob.type === type ? blob : new Blob([blob], { type });
  return new File([body], name, { type });
}

export function downloadBlob(blob: Blob, filename: string) {
  const file = asPngFile(blob, filename);
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.type = "image/png";
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function openBlobTab(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function saveWallpaperBlob(
  blob: Blob,
  filename: string,
): Promise<SaveResult> {
  if (isIos()) {
    const file = new File([blob], SHARE_FILE_NAME, { type: "image/png" });
    if (canShareFiles(file)) {
      try {
        await navigator.share({ files: [file], title: SHARE_TITLE });
        return { ok: true, method: "share" };
      } catch (err) {
        if (isAbortError(err)) return { ok: false, aborted: true };
      }
    }
    openBlobTab(blob);
    return { ok: true, method: "download" };
  }
  try {
    downloadBlob(blob, filename);
    return { ok: true, method: "download" };
  } catch {
    return { ok: false, aborted: false };
  }
}

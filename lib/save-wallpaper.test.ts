import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SHARE_FILE_NAME,
  SHARE_TITLE,
  asPngFile,
  canShareFiles,
  isAbortError,
  isIos,
  isTouchDevice,
  saveWallpaperBlob,
  wallpaperSavedCopy,
} from "./save-wallpaper";

function png() {
  return new Blob(["png"], { type: "image/png" });
}

function file() {
  return new File([png()], SHARE_FILE_NAME, { type: "image/png" });
}

const objectUrls: Blob[] = [];

function stubNav(nav: Record<string, unknown>, win: Record<string, unknown> = {}) {
  objectUrls.length = 0;
  vi.spyOn(URL, "createObjectURL").mockImplementation((obj) => {
    if (typeof Blob !== "undefined" && obj instanceof Blob) {
      objectUrls.push(obj);
    }
    return "blob:test";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
  vi.stubGlobal("navigator", nav);
  vi.stubGlobal("window", {
    matchMedia: () => ({ matches: false }),
    URL,
    setTimeout: vi.fn(),
    open: vi.fn(),
    ...win,
  });
}

function stubDownload() {
  const click = vi.fn();
  const el = {
    href: "",
    download: "",
    type: "",
    rel: "",
    style: { display: "" },
    click,
    remove: vi.fn(),
  };
  const appendChild = vi.fn();
  vi.stubGlobal("document", {
    createElement: () => el,
    body: { appendChild },
  });
  return { el, click, appendChild };
}

describe("save wallpaper", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("treats AbortError as a cancel", () => {
    expect(isAbortError(new DOMException("The user aborted a request.", "AbortError"))).toBe(
      true,
    );
    expect(isAbortError(new Error("fail"))).toBe(false);
  });

  it("detects iPhone, iPad, and iPadOS-as-Mac", () => {
    stubNav({
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
      platform: "iPhone",
      maxTouchPoints: 5,
    });
    expect(isIos()).toBe(true);

    stubNav({
      userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)",
      platform: "iPad",
      maxTouchPoints: 5,
    });
    expect(isIos()).toBe(true);

    stubNav({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
      platform: "MacIntel",
      maxTouchPoints: 5,
    });
    expect(isIos()).toBe(true);
  });

  it("does not treat Android or desktop Mac as iOS", () => {
    stubNav({
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
      platform: "Linux armv8l",
      maxTouchPoints: 5,
    });
    expect(isIos()).toBe(false);

    stubNav({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0.0.0",
      platform: "MacIntel",
      maxTouchPoints: 0,
    });
    expect(isIos()).toBe(false);
  });

  it("only shares files on a touch device", () => {
    stubNav({
      maxTouchPoints: 0,
      canShare: () => true,
      share: () => Promise.resolve(),
      userAgent: "Mozilla/5.0 Chrome",
    });
    expect(isTouchDevice()).toBe(false);
    expect(canShareFiles(file())).toBe(false);
  });

  it("shares a PNG on iPhone when the share sheet can take files", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stubNav(
      {
        maxTouchPoints: 5,
        canShare: ({ files }: { files?: File[] }) =>
          Array.isArray(files) && files.length > 0,
        share,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
        platform: "iPhone",
      },
      { matchMedia: () => ({ matches: true }) },
    );
    const result = await saveWallpaperBlob(png(), "bingo-2027-fondo.png");
    expect(result).toEqual({ ok: true, method: "share" });
    expect(share).toHaveBeenCalledTimes(1);
    const payload = share.mock.calls[0][0] as ShareData;
    expect(payload.title).toBe(SHARE_TITLE);
    expect(payload.files?.[0]?.name).toBe(SHARE_FILE_NAME);
    expect(payload.files?.[0]?.type).toBe("image/png");
  });

  it("shares on iPadOS that reports as a Mac", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stubNav({
      maxTouchPoints: 5,
      platform: "MacIntel",
      canShare: () => true,
      share,
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
    });
    const result = await saveWallpaperBlob(png(), "bingo-2027-fondo.png");
    expect(result).toEqual({ ok: true, method: "share" });
    expect(share).toHaveBeenCalledTimes(1);
  });

  it("swallows AbortError from the share sheet", async () => {
    stubNav({
      maxTouchPoints: 5,
      canShare: () => true,
      share: vi
        .fn()
        .mockRejectedValue(
          new DOMException("The operation was aborted.", "AbortError"),
        ),
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
      platform: "iPhone",
    });
    const result = await saveWallpaperBlob(png(), "bingo-2027-fondo.png");
    expect(result).toEqual({ ok: false, aborted: true });
  });

  it("falls back to <a download> on desktop", async () => {
    const { el, click, appendChild } = stubDownload();
    stubNav({
      maxTouchPoints: 0,
      canShare: () => true,
      share: vi.fn(),
      userAgent: "Mozilla/5.0 Chrome",
      platform: "MacIntel",
    });
    const result = await saveWallpaperBlob(png(), "bingo-2027-wallpaper.png");
    expect(result).toEqual({ ok: true, method: "download" });
    expect(el.download).toBe("bingo-2027-wallpaper.png");
    expect(el.type).toBe("image/png");
    expect(appendChild).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(objectUrls[0]?.type).toBe("image/png");
    expect((objectUrls[0] as File).name).toBe("bingo-2027-wallpaper.png");
  });

  it("saves with <a download> on Android even when Web Share is available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const { el, click } = stubDownload();
    stubNav({
      maxTouchPoints: 5,
      canShare: () => true,
      share,
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
      platform: "Linux armv8l",
    });
    const result = await saveWallpaperBlob(png(), "bingo-2027-wallpaper.png");
    expect(result).toEqual({ ok: true, method: "download" });
    expect(share).not.toHaveBeenCalled();
    expect(el.download).toBe("bingo-2027-wallpaper.png");
    expect(el.type).toBe("image/png");
    expect(click).toHaveBeenCalled();
    expect(objectUrls[0]?.type).toBe("image/png");
    expect((objectUrls[0] as File).name).toBe("bingo-2027-wallpaper.png");
  });

  it("opens a tab on iOS when file share is missing", async () => {
    const open = vi.fn();
    stubNav(
      {
        maxTouchPoints: 5,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)",
        platform: "iPhone",
      },
      { open },
    );
    const result = await saveWallpaperBlob(png(), "bingo-2027-fondo.png");
    expect(result).toEqual({ ok: true, method: "download" });
    expect(open).toHaveBeenCalled();
  });

  it("turns any blob into an image/png file with a .png name", () => {
    const raw = new Blob(["png"], { type: "application/octet-stream" });
    const file = asPngFile(raw, "bingo-2027-fondo");
    expect(file).toBeInstanceOf(File);
    expect(file.type).toBe("image/png");
    expect(file.name).toBe("bingo-2027-fondo.png");
  });

  it("picks the Android Downloads toast and the iOS Photos toast", () => {
    stubNav({
      maxTouchPoints: 5,
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
      platform: "Linux armv8l",
    });
    expect(wallpaperSavedCopy("download")).toBe("wallpaperSavedDownloads");
    expect(wallpaperSavedCopy("share")).toBe("wallpaperSavedShare");

    stubNav({
      maxTouchPoints: 5,
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
      platform: "iPhone",
    });
    expect(wallpaperSavedCopy("share")).toBe("wallpaperSavedShare");
    expect(wallpaperSavedCopy("download")).toBe("wallpaperSaved");

    stubNav({
      maxTouchPoints: 0,
      userAgent: "Mozilla/5.0 Chrome",
      platform: "MacIntel",
    });
    expect(wallpaperSavedCopy("download")).toBe("wallpaperSaved");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SHARE_FILE_NAME,
  SHARE_TITLE,
  canShareFiles,
  isAbortError,
  isTouchDevice,
  saveWallpaperBlob,
} from "./save-wallpaper";

function png() {
  return new Blob(["png"], { type: "image/png" });
}

function file() {
  return new File([png()], SHARE_FILE_NAME, { type: "image/png" });
}

function stubNav(nav: Record<string, unknown>, win: Record<string, unknown> = {}) {
  vi.stubGlobal("navigator", nav);
  vi.stubGlobal("window", {
    matchMedia: () => ({ matches: false }),
    URL: {
      createObjectURL: () => "blob:test",
      revokeObjectURL: vi.fn(),
    },
    setTimeout: vi.fn(),
    open: vi.fn(),
    ...win,
  });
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

  it("shares a PNG on a touch device that canShare files", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stubNav(
      {
        maxTouchPoints: 5,
        canShare: ({ files }: { files?: File[] }) =>
          Array.isArray(files) && files.length > 0,
        share,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
      },
      { matchMedia: () => ({ matches: true }) },
    );
    const result = await saveWallpaperBlob(png(), "bingo-2027-celular.png");
    expect(result).toEqual({ ok: true, method: "share" });
    expect(share).toHaveBeenCalledTimes(1);
    const payload = share.mock.calls[0][0] as ShareData;
    expect(payload.title).toBe(SHARE_TITLE);
    expect(payload.files?.[0]?.name).toBe(SHARE_FILE_NAME);
    expect(payload.files?.[0]?.type).toBe("image/png");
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
    });
    const result = await saveWallpaperBlob(png(), "bingo-2027-celular.png");
    expect(result).toEqual({ ok: false, aborted: true });
  });

  it("falls back to <a download> on desktop", async () => {
    const click = vi.fn();
    const el = {
      href: "",
      download: "",
      rel: "",
      click,
      remove: vi.fn(),
    };
    stubNav({
      maxTouchPoints: 0,
      canShare: () => true,
      share: vi.fn(),
      userAgent: "Mozilla/5.0 Chrome",
      platform: "MacIntel",
    });
    vi.stubGlobal("document", {
      createElement: () => el,
    });
    const result = await saveWallpaperBlob(png(), "bingo-2027-celular.png");
    expect(result).toEqual({ ok: true, method: "download" });
    expect(el.download).toBe("bingo-2027-celular.png");
    expect(click).toHaveBeenCalled();
  });

  it("opens a tab on iOS when file share is missing", async () => {
    const open = vi.fn();
    stubNav(
      {
        maxTouchPoints: 5,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)",
      },
      { open },
    );
    const result = await saveWallpaperBlob(png(), "bingo-2027-celular.png");
    expect(result).toEqual({ ok: true, method: "download" });
    expect(open).toHaveBeenCalled();
  });
});

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { stickerWidthRatio } from "../lib/stickers";
import { wallpaperExportSize } from "../lib/wallpaper";

const ARTIFACTS = "/opt/cursor/artifacts";

async function inkBox(page: Page, withPng: Buffer, withoutPng: Buffer) {
  return page.evaluate(
    async ({ withB64, withoutB64 }) => {
      const bitmap = async (b64: string) => {
        const res = await fetch(`data:image/png;base64,${b64}`);
        return createImageBitmap(await res.blob());
      };
      const painted = await bitmap(withB64);
      const plain = await bitmap(withoutB64);
      const w = painted.width;
      const h = painted.height;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.drawImage(painted, 0, 0);
      const a = ctx.getImageData(0, 0, w, h).data;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(plain, 0, 0);
      const b = ctx.getImageData(0, 0, w, h).data;
      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      let hits = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const d =
            Math.abs(a[i] - b[i]) +
            Math.abs(a[i + 1] - b[i + 1]) +
            Math.abs(a[i + 2] - b[i + 2]);
          if (d > 160) {
            hits += 1;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      return {
        hits,
        widthRatio: (maxX - minX + 1) / w,
        heightRatio: (maxY - minY + 1) / h,
        x: (minX + maxX) / 2 / w,
        y: (minY + maxY) / 2 / h,
      };
    },
    {
      withB64: withPng.toString("base64"),
      withoutB64: withoutPng.toString("base64"),
    },
  );
}

async function blobFromImg(page: Page, src: string) {
  const b64 = await page.evaluate(async (url) => {
    const res = await fetch(url);
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }, src);
  return Buffer.from(b64, "base64");
}

function near(actual: number, expected: number, slack: number) {
  expect(Math.abs(actual / expected - 1)).toBeLessThan(slack);
}

async function hideChrome(stage: Locator) {
  await stage.locator(".sticker-x, .sticker-scale").evaluateAll((els) =>
    els.forEach((el) => {
      (el as HTMLElement).style.visibility = "hidden";
    }),
  );
  await stage.locator(".sticker-art").evaluateAll((els) =>
    els.forEach((el) => {
      (el as HTMLElement).style.filter = "none";
    }),
  );
}

test("Download opens the wallpaper studio with sticker packs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText("Size", { exact: true })).toBeVisible();
  await expect(sheet.getByText("Stickers", { exact: true })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "None" })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Groovy" })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Kawaii" })).toBeVisible();
  await expect(sheet.getByText("Pixel 3D")).toHaveCount(0);
  await expect(sheet.locator(".sticker-chip")).toHaveCount(8);
  await expect(sheet.getByText("Tap a sticker to place it on a bigger canvas.")).toBeVisible();

  await sheet.getByRole("radio", { name: "Kawaii" }).click();
  await expect(sheet.locator(".sticker-chip")).toHaveCount(8);

  await sheet.locator(".sticker-chip").first().click();
  const editor = page.locator(".sticker-editor");
  await expect(editor).toBeVisible();
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(1);
  await expect(editor.locator(".sticker-scale")).toBeVisible();
  const handle = editor.locator(".sticker-scale");
  const box = await handle.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(40);
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(40);
  await editor.getByRole("button", { name: "Done" }).click();
  await expect(editor).toHaveCount(0);
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);

  await sheet.getByRole("radio", { name: "None" }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(0);
  await expect(sheet.locator(".sticker-tray")).toHaveCount(0);
  await sheet.getByRole("radio", { name: "Groovy" }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);
});

test("exported stickers match the full-screen editor", async ({ page }) => {
  test.setTimeout(90_000);
  await mkdir(ARTIFACTS, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  const studioImg = sheet.locator(".sticker-stage-img");
  await expect(studioImg).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(
      async () => studioImg.evaluate((el) => (el as HTMLImageElement).naturalWidth),
      { timeout: 20_000 },
    )
    .toBe(wallpaperExportSize("phone").width);

  const check = async (format: "Phone" | "Desktop") => {
    if (format === "Desktop") {
      await sheet.getByRole("radio", { name: "Desktop" }).click();
      await expect
        .poll(
          async () =>
            studioImg.evaluate((el) => (el as HTMLImageElement).naturalWidth),
          { timeout: 20_000 },
        )
        .toBe(wallpaperExportSize("desktop").width);
    }
    await sheet.getByRole("radio", { name: "Groovy" }).click();
    const before = await sheet.locator(".sticker-stage .sticker").count();
    await sheet.locator(".sticker-chip").first().click();
    const editor = page.locator(".sticker-editor");
    await expect(editor).toBeVisible();
    const stage = editor.locator(".sticker-stage");
    await expect(stage.locator(".sticker")).toHaveCount(before + 1);
    const placed = stage.locator(".sticker").last();
    const stageBox = await stage.boundingBox();
    const stickerBox = await placed.boundingBox();
    expect(stickerBox?.width ?? 0).toBeGreaterThan(20);
    if (stageBox && stickerBox) {
      await placed.hover();
      await page.mouse.down();
      await page.mouse.move(
        stageBox.x + stageBox.width * 0.5,
        stageBox.y + stageBox.height * 0.2,
      );
      await page.mouse.up();
    }
    await hideChrome(stage);

    const stickers = stage.locator(".sticker");
    const previewWith = await stage.screenshot({ type: "png" });
    await stickers.evaluateAll((els) =>
      els.forEach((el) => {
        (el as HTMLElement).style.visibility = "hidden";
      }),
    );
    const previewPlain = await stage.screenshot({ type: "png" });
    await stickers.evaluateAll((els) =>
      els.forEach((el) => {
        (el as HTMLElement).style.visibility = "";
      }),
    );
    const preview = await inkBox(page, previewWith, previewPlain);
    expect(preview.hits).toBeGreaterThan(40);

    const img = stage.locator(".sticker-stage-img");
    const src = await img.getAttribute("src");
    expect(src).toBeTruthy();
    const without = await blobFromImg(page, src!);
    await editor.getByRole("button", { name: "Done" }).click();
    await expect(editor).toHaveCount(0);

    const dl = sheet.getByRole("button", { name: `Download ${format}` });
    await expect(dl).toBeEnabled({ timeout: 20_000 });
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dl.click(),
    ]);
    const dest = join(tmpdir(), `bingo-sticker-${format.toLowerCase()}.png`);
    await download.saveAs(dest);
    const exportedBuf = await readFile(dest);
    if (format === "Phone") {
      await writeFile(join(ARTIFACTS, "sticker-editor-export.png"), exportedBuf);
    }
    const exported = await inkBox(page, exportedBuf, without);
    expect(exported.hits).toBeGreaterThan(40);

    const surface = format === "Desktop" ? "desktop" : "phone";
    const layoutRatio = await sheet.locator(".sticker-stage").evaluate(() => {
      const board = document.querySelector(".download-studio .sticker-stage");
      const mark = board?.querySelector(".sticker");
      if (!board || !mark) return 0;
      return (
        (mark as HTMLElement).offsetWidth / (board as HTMLElement).clientWidth
      );
    });
    near(layoutRatio, stickerWidthRatio(surface), 0.02);
    near(exported.widthRatio, preview.widthRatio, 0.08);
    expect(Math.abs(exported.x - preview.x)).toBeLessThan(0.02);
    expect(Math.abs(exported.y - preview.y)).toBeLessThan(0.02);
  };

  await check("Phone");
  await check("Desktop");
});

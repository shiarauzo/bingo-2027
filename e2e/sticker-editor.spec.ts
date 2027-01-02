import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { wallpaperExportSize } from "../lib/wallpaper";

const ARTIFACTS = "/opt/cursor/artifacts";

async function openStudio(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  const img = sheet.locator(".sticker-stage-img");
  await expect(img).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(
      async () => img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
      { timeout: 20_000 },
    )
    .toBe(wallpaperExportSize("phone").width);
  return sheet;
}

async function pinchSticker(page: Page, scale = 1.6) {
  const sticker = page.locator(".sticker-editor .sticker").last();
  const box = await sticker.boundingBox();
  expect(box).toBeTruthy();
  const cx = box!.x + box!.width / 2;
  const cy = box!.y + box!.height / 2;
  await sticker.evaluate(
    (el, pts) => {
      const fire = (
        type: string,
        pointerId: number,
        x: number,
        y: number,
      ) => {
        el.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId,
            pointerType: "touch",
            clientX: x,
            clientY: y,
            isPrimary: pointerId === 1,
          }),
        );
      };
      fire("pointerdown", 1, pts.left, pts.cy);
      fire("pointerdown", 2, pts.right, pts.cy);
      fire("pointermove", 2, pts.far, pts.cy);
      fire("pointerup", 2, pts.far, pts.cy);
      fire("pointerup", 1, pts.left, pts.cy);
    },
    {
      left: cx - 24,
      right: cx + 24,
      far: cx + 24 * scale,
      cy,
    },
  );
}

test("tapping the compact preview opens an empty full-screen editor", async ({
  page,
}) => {
  const sheet = await openStudio(page);
  await sheet.locator(".sticker-stage-open").click();
  const editor = page.locator(".sticker-editor");
  await expect(editor).toBeVisible();
  await expect(editor).toHaveCSS("opacity", "1");
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(0);
  await expect(editor.locator(".sticker-tray")).toBeVisible();
  await expect(editor.getByRole("button", { name: "Done" })).toBeVisible();
  await expect(sheet).toBeVisible();
});

test("opens empty, edits stickers, and Done returns", async ({ page }) => {
  test.setTimeout(90_000);
  await mkdir(ARTIFACTS, { recursive: true });
  const sheet = await openStudio(page);

  await sheet.locator(".sticker-chip").first().click();
  const editor = page.locator(".sticker-editor");
  await expect(editor).toBeVisible();
  await expect(editor).toHaveCSS("opacity", "1");
  await expect
    .poll(
      async () =>
        (await editor.locator(".sticker-stage").boundingBox())?.width ?? 0,
    )
    .toBeGreaterThan(220);
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(1);
  await editor.locator(".sticker-x").click();
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(0);
  await expect(editor.locator(".sticker-tray")).toBeVisible();
  await expect(editor.getByRole("button", { name: "Done" })).toBeVisible();
  await page.screenshot({
    path: join(ARTIFACTS, "sticker-editor-empty-390x844.png"),
    fullPage: false,
  });

  await editor.locator(".sticker-editor-dock .sticker-chip").first().click({
    force: true,
  });
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(1);
  await expect(editor.locator(".sticker-scale")).toBeVisible();
  await page.screenshot({
    path: join(ARTIFACTS, "sticker-editor-editing-390x844.png"),
    fullPage: false,
  });

  const stage = editor.locator(".sticker-stage");
  const placed = stage.locator(".sticker").last();
  const stageBox = await stage.boundingBox();
  expect(stageBox).toBeTruthy();
  await placed.hover();
  await page.mouse.down();
  await page.mouse.move(
    stageBox!.x + stageBox!.width * 0.55,
    stageBox!.y + stageBox!.height * 0.28,
    { steps: 8 },
  );
  await page.mouse.up();
  await expect(placed).toHaveClass(/is-rest/);
  await pinchSticker(page);
  await expect(placed).toHaveClass(/is-rest/);
  await page.screenshot({
    path: join(ARTIFACTS, "sticker-editor-moved-390x844.png"),
    fullPage: false,
  });

  await editor.getByRole("button", { name: "Done" }).click();
  await expect(editor).toHaveCount(0);
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);

  await sheet.locator(".sticker-stage .sticker").first().click();
  await expect(editor).toBeVisible();
  await editor.getByRole("button", { name: "Done" }).click();
});

test("Spanish editor says Listo", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("bingo-2027-lang", "es");
  });
  await mkdir(ARTIFACTS, { recursive: true });
  const sheet = await openStudio(page);
  await sheet.locator(".sticker-chip").first().click();
  const editor = page.locator(".sticker-editor");
  await expect(editor).toBeVisible();
  await expect(editor).toHaveCSS("opacity", "1");
  await expect(editor.getByRole("button", { name: "Listo" })).toBeVisible();
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(1);
  await page.screenshot({
    path: join(ARTIFACTS, "sticker-editor-es-390x844.png"),
    fullPage: false,
  });
});

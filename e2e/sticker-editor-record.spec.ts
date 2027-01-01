import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { wallpaperExportSize } from "../lib/wallpaper";

const ARTIFACTS = "/opt/cursor/artifacts";

test.use({
  viewport: { width: 390, height: 844 },
  video: { mode: "on", size: { width: 390, height: 844 } },
});

async function pinchSticker(page: Page, scale = 1.8) {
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

test("records dragging and pinching a sticker", async ({ page }) => {
  test.setTimeout(90_000);
  await mkdir(ARTIFACTS, { recursive: true });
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
  await sheet.locator(".sticker-chip").first().click();
  const editor = page.locator(".sticker-editor");
  await expect(editor).toBeVisible();
  const stage = editor.locator(".sticker-stage");
  const placed = stage.locator(".sticker").last();
  const stageBox = await stage.boundingBox();
  expect(stageBox).toBeTruthy();
  await placed.hover();
  await page.mouse.move(
    stageBox!.x + stageBox!.width * 0.4,
    stageBox!.y + stageBox!.height * 0.25,
  );
  await page.mouse.down();
  await page.mouse.move(
    stageBox!.x + stageBox!.width * 0.62,
    stageBox!.y + stageBox!.height * 0.42,
    { steps: 16 },
  );
  await page.mouse.up();
  await pinchSticker(page, 1.8);
  await page.waitForTimeout(400);
  await editor.getByRole("button", { name: "Done" }).click();
  const video = page.video();
  await page.close();
  if (video) {
    await video.saveAs(join(ARTIFACTS, "sticker-editor-drag.webm"));
  }
});

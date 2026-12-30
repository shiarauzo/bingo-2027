import { expect, test, type Page } from "@playwright/test";
import { wallpaperExportSize } from "../lib/wallpaper";

type ShareCall = { title?: string; file?: { name: string; type: string } };

async function mockShare(page: Page, mode: "ok" | "abort") {
  await page.addInitScript((shareMode) => {
    Object.defineProperty(navigator, "maxTouchPoints", {
      configurable: true,
      get: () => 5,
    });
    navigator.canShare = (data?: ShareData) =>
      Array.isArray(data?.files) && data.files.length > 0;
    navigator.share = async (data: ShareData) => {
      const store = window as Window & { __shareCalls?: ShareCall[] };
      store.__shareCalls = store.__shareCalls ?? [];
      store.__shareCalls.push({
        title: data.title,
        file: data.files?.[0]
          ? { name: data.files[0].name, type: data.files[0].type }
          : undefined,
      });
      if (shareMode === "abort") {
        throw new DOMException("The operation was aborted.", "AbortError");
      }
    };
  }, mode);
}

test("mobile download shares a PNG so it can go to Photos", async ({
  page,
}) => {
  await mockShare(page, "ok");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  const img = sheet.locator(".sticker-stage-img");
  await expect(img).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(async () => img.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
      timeout: 20_000,
    })
    .toBe(wallpaperExportSize("phone").width);
  const btn = sheet.getByRole("button", { name: "Download Phone" });
  await expect(btn).toBeEnabled({ timeout: 20_000 });
  await btn.click();
  const calls = await page.evaluate(
    () => (window as Window & { __shareCalls?: ShareCall[] }).__shareCalls ?? [],
  );
  expect(calls).toHaveLength(1);
  expect(calls[0]?.title).toBe("My 2027 Bingo");
  expect(calls[0]?.file).toEqual({
    name: "my-2027-bingo.png",
    type: "image/png",
  });
  await expect(
    page.getByText("Tap “Save Image” to add it to Photos"),
  ).toBeVisible();
});

test("canceling the share sheet is silent", async ({ page }) => {
  await mockShare(page, "abort");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  const btn = sheet.getByRole("button", { name: "Download Phone" });
  await expect(btn).toBeEnabled({ timeout: 20_000 });
  await btn.click();
  await expect(page.getByText("Tap “Save Image” to add it to Photos")).toHaveCount(
    0,
  );
  await expect(page.getByText("Wallpaper saved")).toHaveCount(0);
});

test("Spanish share toast tells people to save into Fotos", async ({
  page,
}) => {
  await mockShare(page, "ok");
  await page.addInitScript(() => {
    localStorage.setItem("bingo-2027-lang", "es");
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  const btn = sheet.getByRole("button", { name: "Descargar Celular" });
  await expect(btn).toBeEnabled({ timeout: 20_000 });
  await btn.click();
  await expect(
    page.getByText("Toca “Guardar imagen” para añadirlo a Fotos"),
  ).toBeVisible();
});

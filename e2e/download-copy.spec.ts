import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { wallpaperExportSize } from "../lib/wallpaper";

const ARTIFACTS = "/opt/cursor/artifacts";

async function openStudio(page: Page, locale: "en" | "es", size: { width: number; height: number }) {
  await page.setViewportSize(size);
  if (locale === "es") {
    await page.addInitScript(() => {
      localStorage.setItem("bingo-2027-lang", "es");
    });
  }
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

async function assertOneLine(button: Locator) {
  const metrics = await button.evaluate((el) => {
    const styles = getComputedStyle(el);
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    return {
      height: el.getBoundingClientRect().height,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      whiteSpace: styles.whiteSpace,
      textWidth: text.width,
      clientWidth: el.clientWidth,
    };
  });
  expect(metrics.whiteSpace).toBe("nowrap");
  expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1);
  expect(metrics.textWidth).toBeLessThan(metrics.clientWidth);
}

test("English studio buttons say wallpaper, not Phone", async ({ page }) => {
  const sheet = await openStudio(page, "en", { width: 390, height: 844 });
  const phone = sheet.getByRole("button", {
    name: "Download wallpaper",
    exact: true,
  });
  await expect(phone).toBeEnabled({ timeout: 20_000 });
  await expect(sheet.getByRole("button", { name: "Download Phone" })).toHaveCount(
    0,
  );
  await expect(sheet.getByRole("radio", { name: "Phone" })).toBeVisible();
  await sheet.getByRole("radio", { name: "Desktop" }).click();
  const desktop = sheet.getByRole("button", {
    name: "Download desktop wallpaper",
    exact: true,
  });
  await expect(desktop).toBeEnabled({ timeout: 20_000 });
  await expect(
    sheet.getByRole("button", { name: "Download wallpaper", exact: true }),
  ).toHaveCount(0);
  await assertOneLine(desktop);
});

test("Spanish studio at 360 and 390 keeps Descargar fondo de pantalla on one line", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await mkdir(ARTIFACTS, { recursive: true });

  const shot = async (width: number, height: number, name: string) => {
    const sheet = await openStudio(page, "es", { width, height });
    const phone = sheet.getByRole("button", {
      name: "Descargar fondo de pantalla",
      exact: true,
    });
    await expect(phone).toBeEnabled({ timeout: 20_000 });
    await expect(sheet.getByRole("button", { name: "Descargar celular" })).toHaveCount(
      0,
    );
    await expect(sheet.getByRole("button", { name: "Descargar Celular" })).toHaveCount(
      0,
    );
    await expect(sheet.getByRole("radio", { name: "Pantalla" })).toBeVisible();
    await assertOneLine(phone);
    await page.screenshot({
      path: join(ARTIFACTS, name),
      fullPage: false,
    });
    await sheet.getByRole("radio", { name: "Escritorio" }).click();
    const desktop = sheet.getByRole("button", {
      name: "Descargar fondo de escritorio",
      exact: true,
    });
    await expect(desktop).toBeEnabled({ timeout: 20_000 });
    await assertOneLine(desktop);
  };

  await shot(360, 800, "download-studio-es-360x800.png");
  await shot(390, 844, "download-studio-es-390x844.png");
});

import { expect, test } from "@playwright/test";

test("Download opens the wallpaper studio with sticker packs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".top .btn-primary").click();
  const sheet = page.locator(".sheet-popup");
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("tab", { name: "Groovy" })).toBeVisible();
  await expect(sheet.locator(".sticker-chip")).toHaveCount(8);

  await sheet.getByRole("tab", { name: "Pixel 3D" }).click();
  await expect(sheet.locator(".sticker-chip")).toHaveCount(6);

  await sheet.getByRole("tab", { name: "Kawaii" }).click();
  await expect(sheet.locator(".sticker-chip")).toHaveCount(6);

  await sheet.locator(".sticker-chip").first().click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);

  await sheet.getByRole("button", { name: "Off", exact: true }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(0);
  await sheet.getByRole("button", { name: "On", exact: true }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);
});

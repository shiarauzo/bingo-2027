import { expect, test } from "@playwright/test";

test("Download opens the wallpaper studio with sticker packs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".top .btn-primary").click();
  const sheet = page.locator(".sheet-popup");
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Groovy" })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Kawaii" })).toBeVisible();
  await expect(sheet.getByText("Pixel 3D")).toHaveCount(0);
  await expect(sheet.locator(".sticker-chip")).toHaveCount(8);

  await sheet.getByRole("radio", { name: "Kawaii" }).click();
  await expect(sheet.locator(".sticker-chip")).toHaveCount(6);

  await sheet.locator(".sticker-chip").first().click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);
  await expect(sheet.locator(".sticker-scale")).toBeVisible();

  await sheet.getByRole("radio", { name: "Off", exact: true }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(0);
  await sheet.getByRole("radio", { name: "On", exact: true }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);
});

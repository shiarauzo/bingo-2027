import { devices, expect, test } from "@playwright/test";

test.use({
  ...devices["iPhone 12"],
  browserName: "chromium",
  defaultBrowserType: "chromium",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

async function switchToMark(page: import("@playwright/test").Page) {
  await page.locator(".mode-toggle").getByRole("button", { name: "Mark" }).tap();
  await expect(page.locator(".app")).toHaveAttribute("data-mode", "check");
  await expect(page.getByText("Tap a square when you do it")).toBeVisible();
}

test("in Mark mode a touch tap toggles the check and does not open the editor", async ({
  page,
}) => {
  await page.goto("/crear");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".board")).toBeVisible();
  await switchToMark(page);

  await page.tap('[data-index="3"]');

  const cell = page.locator('[data-index="3"]');
  await expect(cell).toHaveClass(/is-done/);
  await expect(cell).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Square 4")).toHaveCount(0);
  await expect(page.locator(".sheet-popup, .cell-sheet-input")).toHaveCount(0);
});

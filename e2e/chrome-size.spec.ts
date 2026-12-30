import { expect, test } from "@playwright/test";

test("landing and editor header controls share one height on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".lp-bar .lang-toggle")).toBeVisible({
    timeout: 15_000,
  });
  const landing = await page
    .locator(".lp-bar .lang-toggle")
    .evaluate((el) => el.getBoundingClientRect().height);

  await page.goto("/crear");
  await expect(page.locator(".app")).toHaveAttribute("data-hydrated", "true");
  await expect(page.locator(".mode-toggle")).toBeVisible();
  await expect(page.locator(".more-btn")).toBeVisible();
  const mode = await page
    .locator(".mode-toggle")
    .evaluate((el) => el.getBoundingClientRect().height);
  const share = await page
    .locator(".top .btn-primary")
    .evaluate((el) => el.getBoundingClientRect().height);
  const more = await page
    .locator(".more-btn")
    .evaluate((el) => el.getBoundingClientRect().height);
  const fill = await page
    .locator(".random-btn")
    .evaluate((el) => el.getBoundingClientRect().height);

  expect(Math.round(landing)).toBe(40);
  expect(Math.round(mode)).toBe(40);
  expect(Math.round(share)).toBe(40);
  expect(Math.round(more)).toBe(40);
  expect(Math.round(fill)).toBe(40);
});

import { expect, test } from "@playwright/test";

test("mobile preview cards sit apart and leave room above the footer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".lp-pair")).toBeVisible({ timeout: 15_000 });

  const overflowX = await page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflowX).toBeLessThanOrEqual(1);

  const geometry = await page.evaluate(() => {
    const left = document.querySelector(".lp-slot.is-left")!.getBoundingClientRect();
    const right = document.querySelector(".lp-slot.is-right")!.getBoundingClientRect();
    const foot = document.querySelector(".lp-foot")!.getBoundingClientRect();
    const overlapX = Math.max(
      0,
      Math.min(left.right, right.right) - Math.max(left.left, right.left),
    );
    return {
      left: { x: left.x, width: left.width, bottom: left.bottom },
      right: { x: right.x, width: right.width, bottom: right.bottom },
      footTop: foot.top,
      overlapX,
      hang: right.bottom - left.bottom,
      gap: foot.top - Math.max(left.bottom, right.bottom),
    };
  });

  expect(geometry.left.x).toBeLessThan(0);
  expect(geometry.right.x + geometry.right.width).toBeGreaterThan(390);
  expect(geometry.overlapX).toBeLessThan(geometry.right.width * 0.55);
  expect(geometry.hang).toBeLessThan(36);
  expect(geometry.gap).toBeGreaterThanOrEqual(16);
});

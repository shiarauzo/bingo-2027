import { expect, test } from "@playwright/test";

const WIDTHS = [1280, 1440, 1920, 2560] as const;

test("background paints edge to edge on desktop widths", async ({ page }) => {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/crear");
    await expect(page.locator(".scene")).toBeVisible();
    const metrics = await page.evaluate(() => {
      const html = document.documentElement;
      const scene = document.querySelector(".scene");
      const box = scene?.getBoundingClientRect();
      return {
        gutter: getComputedStyle(html).scrollbarGutter,
        inner: window.innerWidth,
        client: html.clientWidth,
        sceneX: box?.x ?? -1,
        sceneW: box?.width ?? -1,
        sceneRight: box?.right ?? -1,
      };
    });
    expect(metrics.gutter, `${width} gutter`).not.toBe("stable");
    expect(metrics.sceneX, `${width} left`).toBe(0);
    expect(metrics.sceneRight, `${width} right`).toBe(metrics.inner);
    expect(metrics.sceneW, `${width} width`).toBe(metrics.inner);
    expect(Math.abs(metrics.client - metrics.inner)).toBeLessThan(2);
  }
});

test("landing aura reaches both edges", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".lp")).toBeVisible();
  const metrics = await page.evaluate(() => {
    const html = document.documentElement;
    const lp = document.querySelector(".lp");
    const aura = document.querySelector(".lp-aura");
    const box = (aura ?? lp)?.getBoundingClientRect();
    return {
      gutter: getComputedStyle(html).scrollbarGutter,
      inner: window.innerWidth,
      x: box?.x ?? -1,
      right: box?.right ?? -1,
    };
  });
  expect(metrics.gutter).not.toBe("stable");
  expect(metrics.x).toBe(0);
  expect(metrics.right).toBe(metrics.inner);
});

import { expect, test, type Page } from "@playwright/test";

const REPO = "https://github.com/shiarauzo/bingo-2027";

async function banner(page: Page) {
  return page.locator(".star-banner");
}

test("landing shows a one-line GitHub star banner", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const bar = await banner(page);
  await expect(bar).toBeVisible({ timeout: 15_000 });
  await expect(bar.getByRole("link")).toHaveAttribute("href", REPO);
  await expect(bar.getByRole("link")).toHaveAttribute("target", "_blank");
  await expect(bar.getByRole("link")).toHaveAccessibleName(
    "Enjoying Bingo 2027? Star on GitHub",
  );
  await expect(bar.locator(".star-banner-ask")).toHaveText("Enjoying Bingo 2027?");
  await expect(bar.locator(".star-banner-cta")).toHaveText("Star on GitHub");
  const wrap = await page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement;
    const ask = document.querySelector(".star-banner-ask") as HTMLElement;
    const cta = document.querySelector(".star-banner-cta") as HTMLElement;
    const lp = document.querySelector(".lp") as HTMLElement;
    return {
      askLines: ask.getClientRects().length,
      ctaLines: cta.getClientRects().length,
      overflowX: root.scrollWidth - root.clientWidth,
      pageScroll: root.scrollHeight - root.clientHeight,
      lpHeight: lp.getBoundingClientRect().height,
      viewH: window.innerHeight,
    };
  });
  expect(wrap.askLines).toBe(1);
  expect(wrap.ctaLines).toBe(1);
  expect(wrap.overflowX).toBeLessThanOrEqual(1);
  expect(wrap.pageScroll).toBeLessThanOrEqual(1);
  expect(Math.round(wrap.lpHeight)).toBe(wrap.viewH);
});

test("banner content is optically centered", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const bar = await banner(page);
  await expect(bar).toBeVisible({ timeout: 15_000 });
  const metrics = await page.evaluate(() => {
    const barEl = document.querySelector(".star-banner") as HTMLElement;
    const link = document.querySelector(".star-banner-link") as HTMLElement;
    const close = document.querySelector(".star-banner-close") as HTMLElement;
    const barBox = barEl.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();
    const closeBox = close.getBoundingClientRect();
    const mids = [...link.children].map((node) => {
      const r = (node as HTMLElement).getBoundingClientRect();
      return r.top + r.height / 2;
    });
    const avg = mids.reduce((sum, n) => sum + n, 0) / mids.length;
    return {
      linkCenter: linkBox.left + linkBox.width / 2,
      barCenter: barBox.left + barBox.width / 2,
      closeRight: closeBox.right,
      barRight: barBox.right,
      maxMidDelta: Math.max(...mids.map((m) => Math.abs(m - avg))),
    };
  });
  expect(Math.abs(metrics.linkCenter - metrics.barCenter)).toBeLessThan(2);
  expect(metrics.closeRight).toBeLessThanOrEqual(metrics.barRight);
  expect(metrics.maxMidDelta).toBeLessThan(1.5);
});

test("landing banner stays on one line at 360px and keeps GitHub", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  const bar = await banner(page);
  await expect(bar).toBeVisible({ timeout: 15_000 });
  await expect(bar.locator(".star-banner-cta")).toHaveText(/GitHub/);
  const metrics = await page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement;
    const ask = document.querySelector(".star-banner-ask") as HTMLElement;
    const cta = document.querySelector(".star-banner-cta") as HTMLElement;
    const lp = document.querySelector(".lp") as HTMLElement;
    return {
      askLines: ask.getClientRects().length,
      ctaLines: cta.getClientRects().length,
      overflowX: root.scrollWidth - root.clientWidth,
      lpHeight: lp.getBoundingClientRect().height,
      viewH: window.innerHeight,
    };
  });
  expect(metrics.askLines).toBe(1);
  expect(metrics.ctaLines).toBe(1);
  expect(metrics.overflowX).toBeLessThanOrEqual(1);
  expect(Math.round(metrics.lpHeight)).toBe(metrics.viewH);
});

test("Spanish copy on the landing banner", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "ES" }).click();
  const bar = await banner(page);
  await expect(bar.locator(".star-banner-ask")).toHaveText(
    "¿Te gusta Bingo 2027?",
  );
  await expect(bar.locator(".star-banner-cta")).toHaveText("Star en GitHub");
});

test("editor never shows the banner", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/crear");
  await expect(page.locator(".board")).toBeVisible();
  await expect(page.locator(".star-banner")).toHaveCount(0);
});

test("dismissed visitors do not get a layout jump", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("bingo-2027-star-banner", "1");
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".star-banner")).toHaveCount(0);
  const before = await page.evaluate(
    () => document.querySelector(".lp-hero")!.getBoundingClientRect().top,
  );
  await page.reload();
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  const after = await page.evaluate(
    () => document.querySelector(".lp-hero")!.getBoundingClientRect().top,
  );
  expect(after).toBe(before);
});

test("dismiss remembers on the landing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const bar = await banner(page);
  await expect(bar).toBeVisible({ timeout: 15_000 });
  await bar
    .getByRole("button", {
      name: /Dismiss GitHub banner|Cerrar el aviso de GitHub/,
    })
    .click();
  await expect(page.locator(".star-banner")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".star-banner")).toHaveCount(0);
});

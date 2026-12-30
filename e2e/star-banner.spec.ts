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
  await expect(bar.getByRole("link")).toHaveText(
    /Enjoying Bingo 2027\? Leave me a ⭐ on GitHub/,
  );
  const wrap = await bar.getByRole("link").evaluate((el) => {
    const node = el as HTMLElement;
    return {
      lines: Math.round(node.scrollHeight / Number.parseFloat(getComputedStyle(node).lineHeight || "16")),
      overflowX: (document.scrollingElement ?? document.documentElement).scrollWidth
        - (document.scrollingElement ?? document.documentElement).clientWidth,
      pageScroll: (document.scrollingElement ?? document.documentElement).scrollHeight
        - (document.scrollingElement ?? document.documentElement).clientHeight,
    };
  });
  expect(wrap.lines).toBeLessThanOrEqual(1);
  expect(wrap.overflowX).toBeLessThanOrEqual(1);
  expect(wrap.pageScroll).toBeLessThanOrEqual(1);
});

test("landing banner stays on one line at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  const bar = await banner(page);
  await expect(bar).toBeVisible({ timeout: 15_000 });
  await expect(bar.getByRole("link")).toHaveText(
    /Enjoying Bingo 2027\? Leave me a ⭐$/,
  );
  const metrics = await page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement;
    const link = document.querySelector(".star-banner-link") as HTMLElement;
    const lp = document.querySelector(".lp") as HTMLElement;
    const line = Number.parseFloat(getComputedStyle(link).lineHeight || "16");
    return {
      lines: Math.round(link.getBoundingClientRect().height / line),
      overflowX: root.scrollWidth - root.clientWidth,
      lpHeight: lp.getBoundingClientRect().height,
      viewH: window.innerHeight,
    };
  });
  expect(metrics.lines).toBeLessThanOrEqual(1);
  expect(metrics.overflowX).toBeLessThanOrEqual(1);
  expect(Math.round(metrics.lpHeight)).toBe(metrics.viewH);
});

test("Spanish copy on the landing banner", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "ES" }).click();
  const bar = await banner(page);
  await expect(bar.getByRole("link")).toHaveText(
    /¿Te gusta Bingo 2027\? Déjame una ⭐/,
  );
});

test("editor shows the banner and download studio covers it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/crear");
  const bar = await banner(page);
  await expect(bar).toBeVisible();
  await page.locator(".top .btn-primary").click();
  const sheet = page.locator(".sheet-popup, .dialog-popup");
  await expect(sheet).toBeVisible();
  const stacking = await page.evaluate(() => {
    const bannerEl = document.querySelector(".star-banner")!;
    const overlay = document.querySelector(".sheet-popup, .dialog-popup")!;
    const b = bannerEl.getBoundingClientRect();
    const o = overlay.getBoundingClientRect();
    const x = Math.min(b.right, o.right) - 8;
    const y = Math.min(b.bottom, o.bottom) - 8;
    return document.elementFromPoint(x, y)?.closest(".star-banner") == null;
  });
  expect(stacking).toBe(true);
});

test("dismissed visitors do not get a layout jump", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("bingo-2027-star-banner", "1");
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".star-banner")).toHaveCount(0);
  const before = await page.evaluate(() => document.querySelector(".lp-hero")!.getBoundingClientRect().top);
  await page.reload();
  await expect(page.locator(".lp")).toBeVisible({ timeout: 15_000 });
  const after = await page.evaluate(() => document.querySelector(".lp-hero")!.getBoundingClientRect().top);
  expect(after).toBe(before);

  await page.goto("/crear");
  await expect(page.locator(".star-banner")).toHaveCount(0);
  const top = await page.locator(".top").evaluate((el) => el.getBoundingClientRect().top);
  await page.reload();
  await expect(page.locator(".board")).toBeVisible();
  const topAgain = await page.locator(".top").evaluate((el) => el.getBoundingClientRect().top);
  expect(topAgain).toBe(top);
});

test("dismiss remembers across landing and editor", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const bar = await banner(page);
  await expect(bar).toBeVisible({ timeout: 15_000 });
  await bar.getByRole("button", { name: /Dismiss GitHub banner|Cerrar el aviso de GitHub/ }).click();
  await expect(page.locator(".star-banner")).toHaveCount(0);
  await page.goto("/crear");
  await expect(page.locator(".star-banner")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".star-banner")).toHaveCount(0);
});

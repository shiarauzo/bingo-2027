import { expect, test, type Page } from "@playwright/test";

const PH_POST_URL =
  "https://www.producthunt.com/posts/bingo-2027?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-bingo-2027";
const PH_BADGE_SRC =
  "https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1389697&theme=light";
const PH_BADGE_ALT =
  "Bingo 2027 - Your 2027 on a bingo board | Product Hunt";
const PH_BADGE_WIDTH = 250;
const PH_BADGE_HEIGHT = 54;

const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
] as const;

function badge(page: Page) {
  return page.getByRole("link", { name: PH_BADGE_ALT });
}

test("landing shows the official Product Hunt featured badge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const link = badge(page);
  await expect(link).toBeVisible({ timeout: 15_000 });
  await expect(link).toHaveAttribute("href", PH_POST_URL);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener");
  const img = link.locator("img");
  await expect(img).toHaveAttribute("src", PH_BADGE_SRC);
  await expect(img).toHaveAttribute("width", String(PH_BADGE_WIDTH));
  await expect(img).toHaveAttribute("height", String(PH_BADGE_HEIGHT));
  const box = await img.boundingBox();
  expect(box).toBeTruthy();
  expect(Math.round(box!.width)).toBe(PH_BADGE_WIDTH);
  expect(Math.round(box!.height)).toBe(PH_BADGE_HEIGHT);
});

test("editor never shows the Product Hunt badge", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/crear");
  await expect(page.locator(".board")).toBeVisible();
  await expect(page.locator(".lp-ph")).toHaveCount(0);
  await expect(badge(page)).toHaveCount(0);
});

for (const vp of VIEWPORTS) {
  test(`landing keeps the badge on one screen at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    await expect(badge(page)).toBeVisible({ timeout: 15_000 });

    const metrics = await page.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement;
      const lp = document.querySelector(".lp") as HTMLElement;
      const cta = document.querySelector(".lp-cta") as HTMLElement;
      const ph = document.querySelector(".lp-ph") as HTMLElement;
      const foot = document.querySelector(".lp-foot") as HTMLElement;
      const ctaBox = cta.getBoundingClientRect();
      const phBox = ph.getBoundingClientRect();
      const footBox = foot.getBoundingClientRect();
      const slots = [...document.querySelectorAll(".lp-slot")].map((node) =>
        node.getBoundingClientRect(),
      );
      const slotBottom = Math.max(...slots.map((box) => box.bottom));
      return {
        overflowX: root.scrollWidth - root.clientWidth,
        pageScroll: root.scrollHeight - root.clientHeight,
        lpHeight: lp.getBoundingClientRect().height,
        viewH: window.innerHeight,
        viewW: window.innerWidth,
        ctaBottom: ctaBox.bottom,
        badgeTop: phBox.top,
        badgeBottom: phBox.bottom,
        badgeLeft: phBox.left,
        badgeRight: phBox.right,
        badgeWidth: phBox.width,
        badgeHeight: phBox.height,
        gapFoot: footBox.top - slotBottom,
        overlapFoot: slots.some((box) => box.bottom > footBox.top + 1),
      };
    });

    expect(metrics.overflowX, `${vp.width} overflow x`).toBeLessThanOrEqual(1);
    expect(metrics.pageScroll, `${vp.width} page scroll`).toBeLessThanOrEqual(1);
    expect(Math.round(metrics.lpHeight)).toBe(metrics.viewH);
    expect(metrics.badgeTop).toBeGreaterThan(0);
    expect(metrics.badgeBottom).toBeLessThanOrEqual(metrics.viewH);
    expect(metrics.ctaBottom).toBeLessThan(metrics.badgeTop);
    expect(metrics.badgeLeft).toBeGreaterThanOrEqual(0);
    expect(metrics.badgeRight).toBeLessThanOrEqual(metrics.viewW);
    expect(metrics.overlapFoot).toBe(false);
    expect(metrics.gapFoot).toBeGreaterThanOrEqual(16);
    expect(metrics.badgeWidth / metrics.badgeHeight).toBeCloseTo(
      PH_BADGE_WIDTH / PH_BADGE_HEIGHT,
      1,
    );
  });
}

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

function boxesOverlap(
  a: { top: number; right: number; bottom: number; left: number },
  b: { top: number; right: number; bottom: number; left: number },
  pad = 0,
) {
  return !(
    a.right <= b.left + pad ||
    a.left >= b.right - pad ||
    a.bottom <= b.top + pad ||
    a.top >= b.bottom - pad
  );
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
  test(`landing keeps the floating badge on one screen at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(badge(page)).toBeVisible({ timeout: 15_000 });

    const metrics = await page.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement;
      const lp = document.querySelector(".lp") as HTMLElement;
      const ph = document.querySelector(".lp-ph") as HTMLElement;
      const cta = document.querySelector(".lp-cta") as HTMLElement;
      const lang = document.querySelector(".lang-toggle") as HTMLElement;
      const made = document.querySelector(".lp-made") as HTMLElement;
      const kofi = document.querySelector(".lp-kofi") as HTMLElement;
      const phBox = ph.getBoundingClientRect();
      const hit = (el: HTMLElement | null) =>
        el ? el.getBoundingClientRect() : null;
      return {
        overflowX: root.scrollWidth - root.clientWidth,
        pageScroll: root.scrollHeight - root.clientHeight,
        lpHeight: lp.getBoundingClientRect().height,
        viewH: window.innerHeight,
        viewW: window.innerWidth,
        position: getComputedStyle(ph).position,
        badge: {
          top: phBox.top,
          right: phBox.right,
          bottom: phBox.bottom,
          left: phBox.left,
          width: phBox.width,
          height: phBox.height,
        },
        cta: hit(cta),
        lang: hit(lang),
        made: hit(made),
        kofi: hit(kofi),
        slots: [...document.querySelectorAll(".lp-slot")].map((node) => {
          const box = node.getBoundingClientRect();
          return {
            top: box.top,
            right: box.right,
            bottom: box.bottom,
            left: box.left,
          };
        }),
      };
    });

    expect(metrics.position).toBe("fixed");
    expect(metrics.overflowX, `${vp.width} overflow x`).toBeLessThanOrEqual(1);
    expect(metrics.pageScroll, `${vp.width} page scroll`).toBeLessThanOrEqual(1);
    expect(Math.round(metrics.lpHeight)).toBe(metrics.viewH);
    expect(metrics.badge.top).toBeGreaterThan(0);
    expect(metrics.badge.bottom).toBeLessThanOrEqual(metrics.viewH);
    expect(metrics.badge.left).toBeGreaterThanOrEqual(0);
    expect(metrics.badge.right).toBeLessThanOrEqual(metrics.viewW);
    expect(metrics.badge.left).toBeGreaterThan(metrics.viewW / 2);
    expect(metrics.badge.top).toBeGreaterThan(metrics.viewH / 2);
    expect(metrics.badge.width / metrics.badge.height).toBeCloseTo(
      PH_BADGE_WIDTH / PH_BADGE_HEIGHT,
      1,
    );
    if (vp.width >= 1280) {
      expect(Math.round(metrics.badge.width)).toBe(PH_BADGE_WIDTH);
    } else {
      expect(metrics.badge.width).toBeLessThan(PH_BADGE_WIDTH);
    }

    expect(metrics.cta).toBeTruthy();
    expect(metrics.lang).toBeTruthy();
    expect(metrics.made).toBeTruthy();
    expect(metrics.kofi).toBeTruthy();
    expect(boxesOverlap(metrics.badge, metrics.cta!), `${vp.width} vs CTA`).toBe(
      false,
    );
    expect(
      boxesOverlap(metrics.badge, metrics.lang!),
      `${vp.width} vs language`,
    ).toBe(false);
    expect(
      boxesOverlap(metrics.badge, metrics.made!),
      `${vp.width} vs made-with`,
    ).toBe(false);
    expect(
      boxesOverlap(metrics.badge, metrics.kofi!),
      `${vp.width} vs kofi`,
    ).toBe(false);

    for (const slot of metrics.slots) {
      expect(
        boxesOverlap(metrics.badge, slot),
        `${vp.width} vs preview board`,
      ).toBe(false);
    }
  });
}

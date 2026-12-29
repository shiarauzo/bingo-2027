import { expect, test, type Locator, type Page } from "@playwright/test";

function parseRgb(value: string): [number, number, number] {
  const rgb = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  const srgb = value.match(/color\(srgb ([0-9.]+) ([0-9.]+) ([0-9.]+)/);
  if (srgb) {
    return [
      Math.round(Number(srgb[1]) * 255),
      Math.round(Number(srgb[2]) * 255),
      Math.round(Number(srgb[3]) * 255),
    ];
  }
  throw new Error(`not rgb: ${value}`);
}

function channel(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function contrast(a: string, b: string) {
  const [ar, ag, ab] = parseRgb(a);
  const [br, bg, bb] = parseRgb(b);
  const l1 = 0.2126 * channel(ar) + 0.7152 * channel(ag) + 0.0722 * channel(ab);
  const l2 = 0.2126 * channel(br) + 0.7152 * channel(bg) + 0.0722 * channel(bb);
  const light = Math.max(l1, l2) + 0.05;
  const dark = Math.min(l1, l2) + 0.05;
  return light / dark;
}

async function openMore(page: Page) {
  await page.getByRole("button", { name: /More|Más/ }).click();
  const menu = page.locator(".more-pop, .sheet-popup");
  await expect(menu).toBeVisible({ timeout: 10_000 });
  return menu;
}

async function paintDark(page: Page) {
  const menu = await openMore(page);
  await menu.getByRole("button", { name: /Appearance|Apariencia/ }).click();
  await menu.getByRole("button", { name: /Dark|Oscuro/ }).click();
  await menu.locator(".bg-tiles .swatch").first().click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".more-pop, .sheet-popup")).toHaveCount(0);
}

async function onColors(el: Locator) {
  return el.evaluate((node) => {
    const s = getComputedStyle(node);
    return { color: s.color, background: s.backgroundColor };
  });
}

test("selected ⋯ menu pills stay readable on a dark board", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/crear");
  await expect(page.locator(".board")).toBeVisible();
  await paintDark(page);

  const menu = await openMore(page);
  await menu.getByRole("button", { name: /Appearance|Apariencia/ }).click();

  const five = menu.getByRole("button", { name: "5×5" });
  await expect(five).toHaveClass(/is-on/);
  const fivePaint = await onColors(five);
  expect(
    contrast(fivePaint.color, fivePaint.background),
    JSON.stringify(fivePaint),
  ).toBeGreaterThanOrEqual(4.5);

  const en = menu.getByRole("button", { name: "EN", exact: true });
  await expect(en).toHaveClass(/is-on/);
  const enPaint = await onColors(en);
  expect(
    contrast(enPaint.color, enPaint.background),
    JSON.stringify(enPaint),
  ).toBeGreaterThanOrEqual(4.5);

  const dark = menu.getByRole("button", { name: /Dark|Oscuro/ });
  await expect(dark).toHaveClass(/is-on/);
  const darkPaint = await onColors(dark);
  expect(
    contrast(darkPaint.color, darkPaint.background),
    JSON.stringify(darkPaint),
  ).toBeGreaterThanOrEqual(4.5);

  await menu.screenshot({ path: "/opt/cursor/artifacts/qa-menu-contrast-after.png" });
});

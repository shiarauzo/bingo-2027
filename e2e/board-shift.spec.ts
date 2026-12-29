import { expect, test, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

async function switchMode(page: Page, mode: "edit" | "check") {
  await page.locator(".more-btn").click({ force: true });
  const menu = page.locator(".more-pop, .sheet-popup");
  await expect(menu).toBeVisible();
  const index = mode === "check" ? 1 : 0;
  await menu.locator(".segment button").nth(index).click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.locator(".app")).toHaveAttribute(
    "data-mode",
    mode === "check" ? "check" : "edit",
  );
}

async function boardBox(page: Page): Promise<Box> {
  const board = page.locator(".board");
  await expect(board).toBeVisible();
  return board.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`Edit and Mark keep the same board box at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/crear");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".board")).toBeVisible();

    const edit = await boardBox(page);
    await switchMode(page, "check");
    const mark = await boardBox(page);
    await switchMode(page, "edit");
    const back = await boardBox(page);

    expect(mark).toEqual(edit);
    expect(back).toEqual(edit);
  });
}

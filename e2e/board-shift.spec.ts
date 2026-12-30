import { expect, test, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

async function switchMode(page: Page, mode: "edit" | "check") {
  const label = mode === "check" ? "Mark" : "Edit";
  await page.locator(".mode-toggle").getByRole("button", { name: label }).click();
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
    await expect(page.locator(".app")).toHaveAttribute("data-hydrated", "true");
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

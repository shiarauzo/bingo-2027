import { expect, test, type Page } from "@playwright/test";

async function setCell(page: Page, index: number, value: string) {
  const loc = page.locator(`[data-index="${index}"] [data-cell-text]`);
  await loc.waitFor();
  await loc.evaluate((node, next) => {
    const el = node as HTMLTextAreaElement;
    const desc = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value",
    );
    desc?.set?.call(el, next);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
  await expect(loc).toHaveValue(value);
}

async function openMenu(page: Page) {
  await page.locator(".more-btn").click();
  const menu = page.locator(".more-pop, .sheet-popup");
  await expect(menu).toBeVisible();
  return menu;
}

test("the menu has Random and no Fill all", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/crear");
  const menu = await openMenu(page);
  await expect(menu.getByRole("button", { name: "Random" })).toBeVisible();
  await expect(menu.getByRole("button", { name: "Fill all" })).toHaveCount(0);
  await expect(menu.getByRole("button", { name: "Rellenar todo" })).toHaveCount(0);
});

test("Random fills only empty cells and skips the free center", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/crear");
  await page.evaluate(() => document.fonts.ready);
  await setCell(page, 0, "Mentor someone");
  await setCell(page, 1, "12 books");

  const menu = await openMenu(page);
  await menu.getByRole("button", { name: "Random" }).click();

  await expect(page.locator('[data-index="0"] [data-cell-text]')).toHaveValue(
    "Mentor someone",
  );
  await expect(page.locator('[data-index="1"] [data-cell-text]')).toHaveValue(
    "12 books",
  );

  const snapshot = await page.evaluate(() => {
    const cells = [...document.querySelectorAll("[data-index]")].map((cell) => {
      const index = Number(cell.getAttribute("data-index"));
      const text =
        (cell.querySelector("[data-cell-text]") as HTMLTextAreaElement | null)
          ?.value ?? "";
      return { index, text, free: cell.classList.contains("cell-free") };
    });
    return cells;
  });

  const free = snapshot.find((cell) => cell.free);
  expect(free?.text).toBe("");
  const written = snapshot.filter((cell) => !cell.free);
  expect(written.every((cell) => cell.text.trim().length > 0)).toBe(true);
  expect(written[0]?.text).toBe("Mentor someone");
  expect(written[1]?.text).toBe("12 books");
  const unique = new Set(written.map((cell) => cell.text));
  expect(unique.size).toBe(written.length);
});

test("Random is disabled when every square is filled", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/crear");
  await page.evaluate(() => document.fonts.ready);
  const first = await openMenu(page);
  await first.getByRole("button", { name: "Random" }).click();
  const again = await openMenu(page);
  await expect(again.getByRole("button", { name: "Random" })).toBeDisabled();
});

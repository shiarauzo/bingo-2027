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

test("Random lives in the header and the menu has no fill or mode controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/crear");
  await expect(page.locator(".random-btn")).toBeVisible();
  await expect(page.locator(".mode-toggle")).toBeVisible();
  await expect(page.locator(".top .brand")).toHaveCount(0);
  await expect(page.locator(".top .btn-primary")).toContainText(/Download|Descargar/);
  await expect(page.locator(".top").getByRole("button", { name: "Share" })).toHaveCount(0);
  const menu = await openMenu(page);
  await expect(menu.getByRole("button", { name: "Share" })).toBeVisible();
  await expect(menu.getByRole("button", { name: "Random" })).toHaveCount(0);
  await expect(menu.getByRole("button", { name: "Fill all" })).toHaveCount(0);
  await expect(menu.getByRole("button", { name: "Rellenar todo" })).toHaveCount(0);
  await expect(menu.getByRole("button", { name: "Edit" })).toHaveCount(0);
  await expect(menu.getByRole("button", { name: "Mark" })).toHaveCount(0);
});

test("the header stays on one row at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await expect(page.locator(".top")).toBeVisible();
  const mode = await page.locator(".mode-toggle").boundingBox();
  const fill = await page.locator(".random-btn").boundingBox();
  const download = await page.locator(".top .btn-primary").boundingBox();
  const more = await page.locator(".more-btn").boundingBox();
  expect(mode).toBeTruthy();
  expect(fill).toBeTruthy();
  expect(download).toBeTruthy();
  expect(more).toBeTruthy();
  expect(Math.abs((mode?.y ?? 0) - (more?.y ?? 0))).toBeLessThan(2);
  expect(Math.abs((fill?.y ?? 0) - (more?.y ?? 0))).toBeLessThan(2);
  expect(Math.abs((download?.y ?? 0) - (more?.y ?? 0))).toBeLessThan(2);
  expect((more?.x ?? 0) + (more?.width ?? 0)).toBeLessThanOrEqual(390);
});

test("Random fills only empty cells and skips the free center", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/crear");
  await expect(page.locator(".app")).toHaveAttribute("data-hydrated", "true");
  await page.evaluate(() => document.fonts.ready);
  await setCell(page, 0, "Mentor someone");
  await setCell(page, 1, "12 books");

  await page.locator(".random-btn").click();
  await expect(page.locator(".random-btn")).toBeDisabled();

  await expect(page.locator('[data-index="0"] [data-cell-text]')).toHaveValue(
    "Mentor someone",
  );
  await expect(page.locator('[data-index="1"] [data-cell-text]')).toHaveValue(
    "12 books",
  );

  const snapshot = await page.evaluate(() => {
    const cells = [...document.querySelectorAll(".cell[data-index]")].map((cell) => {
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
  await expect(page.locator(".app")).toHaveAttribute("data-hydrated", "true");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".random-btn").click();
  await expect(page.locator(".random-btn")).toBeDisabled();
});

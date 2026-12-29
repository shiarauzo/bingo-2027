import { expect, test, type Page } from "@playwright/test";

type TextBox = {
  width: number;
  height: number;
  fontSize: string;
  lineHeight: string;
  padding: string;
  fontFamily: string;
  fontWeight: string;
  textAlign: string;
  value: string;
};

async function measureCell(page: Page, index = 0): Promise<TextBox> {
  const loc = page.locator(`[data-index="${index}"] [data-cell-text]`);
  await loc.waitFor();
  await expect
    .poll(async () => loc.getAttribute("data-font-size"))
    .not.toBe("");
  return loc.evaluate((node) => {
    const el = node as HTMLTextAreaElement;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      width: r.width,
      height: r.height,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      padding: s.padding,
      fontFamily: s.fontFamily,
      fontWeight: s.fontWeight,
      textAlign: s.textAlign,
      value: el.value,
    };
  });
}

async function setCell(page: Page, index: number, value: string) {
  const loc = page.locator(`[data-index="${index}"] [data-cell-text]`);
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

async function switchMode(page: Page, mode: "edit" | "check") {
  await page.locator(".more-btn").click({ force: true });
  const menu = page.locator(".more-pop, .sheet-popup");
  await expect(menu).toBeVisible();
  const index = mode === "check" ? 1 : 0;
  await menu.locator(".segment button").nth(index).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".app")).toHaveAttribute(
    "data-mode",
    mode === "check" ? "check" : "edit",
  );
}

test("Edit and Mark use the same cell text box", async ({ page }) => {
  await page.goto("/crear");
  await page.evaluate(() => document.fonts.ready);
  await setCell(page, 0, "Mentor someone");

  const edit = await measureCell(page, 0);
  expect(edit.value).toBe("Mentor someone");

  await switchMode(page, "check");
  await expect(page.locator('[data-index="0"]')).toHaveAttribute(
    "role",
    "button",
  );

  const mark = await measureCell(page, 0);

  expect(mark.value).toBe(edit.value);
  expect(mark.fontSize).toBe(edit.fontSize);
  expect(mark.lineHeight).toBe(edit.lineHeight);
  expect(mark.padding).toBe(edit.padding);
  expect(mark.fontFamily).toBe(edit.fontFamily);
  expect(mark.fontWeight).toBe(edit.fontWeight);
  expect(mark.textAlign).toBe(edit.textAlign);
  expect(mark.width).toBeCloseTo(edit.width, 0);
  expect(mark.height).toBeCloseTo(edit.height, 0);

  const gaps = await page.evaluate(() => {
    const cell = document.querySelector('[data-index="0"]') as HTMLElement;
    const text = cell.querySelector("[data-cell-text]") as HTMLElement;
    const cr = cell.getBoundingClientRect();
    const tr = text.getBoundingClientRect();
    return {
      top: tr.top - cr.top,
      bottom: cr.bottom - tr.bottom,
      left: tr.left - cr.left,
      right: cr.right - tr.right,
    };
  });
  expect(Math.abs(gaps.top - gaps.bottom)).toBeLessThan(6);
  expect(Math.abs(gaps.left - gaps.right)).toBeLessThan(6);
});

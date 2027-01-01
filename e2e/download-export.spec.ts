import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { wallpaperExportSize } from "../lib/wallpaper";

const ARTIFACTS = "/opt/cursor/artifacts";

function pngSize(buf: Buffer) {
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function downloadPreset(page: Page, label: "Phone" | "Desktop") {
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  if (label === "Desktop") {
    await sheet.getByRole("radio", { name: "Desktop" }).click();
  }
  const btn = sheet.getByRole("button", {
    name:
      label === "Desktop"
        ? "Download desktop wallpaper"
        : "Download wallpaper",
    exact: true,
  });
  await expect(btn).toBeEnabled({ timeout: 20_000 });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    btn.click(),
  ]);
  const dest = join(tmpdir(), `bingo-export-${label.toLowerCase()}-${Date.now()}.png`);
  await download.saveAs(dest);
  return readFile(dest);
}

test("landing preview center cell says 2027", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".lp-pair")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".lp-cell.is-free .free-year").first()).toHaveText(
    "2027",
  );
});

test("phone wallpaper exports a lossless PNG above native pixels", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await mkdir(ARTIFACTS, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".cell-free .free-year").waitFor();
  await expect(page.locator(".cell-free .free-year")).toHaveText("2027");
  await page.getByRole("textbox", { name: /Name or handle/ }).fill("anthony");
  await page.locator(".random-btn").click();
  await page.locator(".dl-btn").click();
  const img = page.locator(".sticker-stage-img");
  const expected = wallpaperExportSize("phone");
  await expect
    .poll(
      async () => img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
      { timeout: 20_000 },
    )
    .toBe(expected.width);
  const buf = await downloadPreset(page, "Phone");
  const size = pngSize(buf);
  expect(size).toEqual({ width: expected.width, height: expected.height });
  await writeFile(join(ARTIFACTS, "phone-5x5.png"), buf);
});

test("4×4 phone wallpaper exports at the same pixel size", async ({ page }) => {
  test.setTimeout(90_000);
  await mkdir(ARTIFACTS, { recursive: true });
  await page.addInitScript(() => {
    localStorage.setItem(
      "bingo-2027",
      JSON.stringify({
        v: 1,
        grid: 4,
        title: "My 2027 Bingo",
        name: "",
        cells: Array.from({ length: 16 }, () => ""),
        done: Array.from({ length: 16 }, () => false),
        locked: Array.from({ length: 16 }, () => false),
        theme: "papel",
        font: "clara",
        background: { kind: "fluid", id: "rosa" },
        accentLocked: false,
      }),
    );
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await expect(page.locator(".cell-free")).toHaveCount(0);
  await page.locator(".dl-btn").click();
  const buf = await downloadPreset(page, "Phone");
  const expected = wallpaperExportSize("phone");
  expect(pngSize(buf)).toEqual({
    width: expected.width,
    height: expected.height,
  });
  await writeFile(join(ARTIFACTS, "phone-4x4.png"), buf);
});

import { devices, expect, test, type Page } from "@playwright/test";
import { wallpaperExportSize } from "../lib/wallpaper";

type ShareCall = { title?: string; file?: { name: string; type: string } };

const IPHONE_UA = devices["iPhone 14"].userAgent;
const PIXEL_UA = devices["Pixel 7"].userAgent;
const GALAXY_UA = devices["Galaxy S9+"].userAgent;

async function spoofMobile(page: Page, userAgent: string) {
  await page.addInitScript(
    ({ ua }) => {
      Object.defineProperty(navigator, "userAgent", {
        configurable: true,
        get: () => ua,
      });
      Object.defineProperty(navigator, "platform", {
        configurable: true,
        get: () => (/iPhone|iPad/.test(ua) ? "iPhone" : "Linux armv8l"),
      });
      Object.defineProperty(navigator, "maxTouchPoints", {
        configurable: true,
        get: () => 5,
      });
    },
    { ua: userAgent },
  );
}

async function mockShare(page: Page, mode: "ok" | "abort") {
  await page.addInitScript((shareMode) => {
    navigator.canShare = (data?: ShareData) =>
      Array.isArray(data?.files) && data.files.length > 0;
    navigator.share = async (data: ShareData) => {
      const store = window as Window & { __shareCalls?: ShareCall[] };
      store.__shareCalls = store.__shareCalls ?? [];
      store.__shareCalls.push({
        title: data.title,
        file: data.files?.[0]
          ? { name: data.files[0].name, type: data.files[0].type }
          : undefined,
      });
      if (shareMode === "abort") {
        throw new DOMException("The operation was aborted.", "AbortError");
      }
    };
  }, mode);
}

async function spyShare(page: Page) {
  await page.addInitScript(() => {
    const store = window as Window & { __shareCalls?: ShareCall[] };
    store.__shareCalls = [];
    const original = navigator.share?.bind(navigator);
    navigator.share = async (data: ShareData) => {
      store.__shareCalls = store.__shareCalls ?? [];
      store.__shareCalls.push({
        title: data.title,
        file: data.files?.[0]
          ? { name: data.files[0].name, type: data.files[0].type }
          : undefined,
      });
      if (original) return original(data);
    };
  });
}

async function openPhoneDownload(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  const img = sheet.locator(".sticker-stage-img");
  await expect(img).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(async () => img.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
      timeout: 20_000,
    })
    .toBe(wallpaperExportSize("phone").width);
  const btn = sheet.getByRole("button", { name: /Download Phone|Descargar Celular/ });
  await expect(btn).toBeEnabled({ timeout: 20_000 });
  return { sheet, btn };
}

test("iPhone download shares a PNG so it can go to Photos", async ({ page }) => {
  await spoofMobile(page, IPHONE_UA);
  await mockShare(page, "ok");
  const { btn } = await openPhoneDownload(page);
  await btn.click();
  const calls = await page.evaluate(
    () => (window as Window & { __shareCalls?: ShareCall[] }).__shareCalls ?? [],
  );
  expect(calls).toHaveLength(1);
  expect(calls[0]?.title).toBe("My 2027 Bingo");
  expect(calls[0]?.file).toEqual({
    name: "my-2027-bingo.png",
    type: "image/png",
  });
  await expect(
    page.getByText("Tap “Save Image” to add it to Photos"),
  ).toBeVisible();
});

test("canceling the iPhone share sheet is silent", async ({ page }) => {
  await spoofMobile(page, IPHONE_UA);
  await mockShare(page, "abort");
  const { btn } = await openPhoneDownload(page);
  await btn.click();
  await expect(page.getByText("Tap “Save Image” to add it to Photos")).toHaveCount(
    0,
  );
  await expect(page.getByText("Wallpaper saved")).toHaveCount(0);
});

test("Spanish iPhone toast tells people to save into Fotos", async ({ page }) => {
  await spoofMobile(page, IPHONE_UA);
  await mockShare(page, "ok");
  await page.addInitScript(() => {
    localStorage.setItem("bingo-2027-lang", "es");
  });
  const { btn } = await openPhoneDownload(page);
  await btn.click();
  await expect(
    page.getByText("Toca “Guardar imagen” para añadirlo a Fotos"),
  ).toBeVisible();
});

test("Pixel download saves a PNG file instead of sharing", async ({ page }) => {
  await spoofMobile(page, PIXEL_UA);
  await spyShare(page);
  const { btn } = await openPhoneDownload(page);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    btn.click(),
  ]);
  expect(download.suggestedFilename()).toBe("bingo-2027-celular.png");
  const calls = await page.evaluate(
    () => (window as Window & { __shareCalls?: ShareCall[] }).__shareCalls ?? [],
  );
  expect(calls).toHaveLength(0);
  await expect(page.getByText("Saved to Downloads")).toBeVisible();
});

test("Galaxy download saves a PNG into Descargas", async ({ page }) => {
  await spoofMobile(page, GALAXY_UA);
  await spyShare(page);
  await page.addInitScript(() => {
    localStorage.setItem("bingo-2027-lang", "es");
  });
  const { btn } = await openPhoneDownload(page);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    btn.click(),
  ]);
  expect(download.suggestedFilename()).toBe("bingo-2027-celular.png");
  const calls = await page.evaluate(
    () => (window as Window & { __shareCalls?: ShareCall[] }).__shareCalls ?? [],
  );
  expect(calls).toHaveLength(0);
  await expect(page.getByText("Guardado en Descargas")).toBeVisible();
});

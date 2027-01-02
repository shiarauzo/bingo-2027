import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { stickerWidthRatio } from "../lib/stickers";
import { wallpaperExportSize } from "../lib/wallpaper";

const ARTIFACTS = "/opt/cursor/artifacts";

async function inkBox(page: Page, withPng: Buffer, withoutPng: Buffer) {
  return page.evaluate(
    async ({ withB64, withoutB64 }) => {
      const bitmap = async (b64: string) => {
        const res = await fetch(`data:image/png;base64,${b64}`);
        return createImageBitmap(await res.blob());
      };
      const painted = await bitmap(withB64);
      const plain = await bitmap(withoutB64);
      const w = painted.width;
      const h = painted.height;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.drawImage(painted, 0, 0);
      const a = ctx.getImageData(0, 0, w, h).data;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(plain, 0, 0);
      const b = ctx.getImageData(0, 0, w, h).data;
      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      let hits = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const d =
            Math.abs(a[i] - b[i]) +
            Math.abs(a[i + 1] - b[i + 1]) +
            Math.abs(a[i + 2] - b[i + 2]);
          if (d > 160) {
            hits += 1;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      return {
        hits,
        widthRatio: (maxX - minX + 1) / w,
        heightRatio: (maxY - minY + 1) / h,
        x: (minX + maxX) / 2 / w,
        y: (minY + maxY) / 2 / h,
      };
    },
    {
      withB64: withPng.toString("base64"),
      withoutB64: withoutPng.toString("base64"),
    },
  );
}

async function blobFromImg(page: Page, src: string) {
  const b64 = await page.evaluate(async (url) => {
    const res = await fetch(url);
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }, src);
  return Buffer.from(b64, "base64");
}

function near(actual: number, expected: number, slack: number) {
  expect(Math.abs(actual / expected - 1)).toBeLessThan(slack);
}

async function hideChrome(stage: Locator) {
  await stage.locator(".sticker-x, .sticker-scale").evaluateAll((els) =>
    els.forEach((el) => {
      (el as HTMLElement).style.visibility = "hidden";
    }),
  );
  await stage.locator(".sticker, .sticker-art").evaluateAll((els) =>
    els.forEach((el) => {
      const node = el as HTMLElement;
      node.style.filter = "none";
      node.style.transition = "none";
    }),
  );
}

type StickerLayout = {
  x: number;
  y: number;
  scale: number;
  tilt: number;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  stageW: number;
  stageH: number;
  stageAspect: number;
  imageAspect: number;
};

async function stickerLayout(stage: Locator): Promise<StickerLayout> {
  return stage.evaluate((board) => {
    const mark = board.querySelector(".sticker") as HTMLElement | null;
    const img = board.querySelector(".sticker-stage-img") as HTMLImageElement | null;
    if (!mark || !img) throw new Error("missing sticker layout");
    const stageBox = board.getBoundingClientRect();
    const box = mark.getBoundingClientRect();
    return {
      x: Number(mark.dataset.stickerX),
      y: Number(mark.dataset.stickerY),
      scale: Number(mark.dataset.stickerScale),
      tilt: Number(mark.dataset.stickerTilt),
      boxX: (box.left + box.width / 2 - stageBox.left) / stageBox.width,
      boxY: (box.top + box.height / 2 - stageBox.top) / stageBox.height,
      boxW: box.width / stageBox.width,
      boxH: box.height / stageBox.height,
      stageW: stageBox.width,
      stageH: stageBox.height,
      stageAspect: stageBox.width / stageBox.height,
      imageAspect: img.naturalWidth / img.naturalHeight,
    };
  });
}

async function pinchRotate(page: Page, sticker: Locator) {
  const box = await sticker.boundingBox();
  expect(box).toBeTruthy();
  const cx = box!.x + box!.width / 2;
  const cy = box!.y + box!.height / 2;
  await sticker.evaluate(
    (el, pts) => {
      const fire = (
        type: string,
        pointerId: number,
        x: number,
        y: number,
      ) => {
        el.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId,
            pointerType: "touch",
            clientX: x,
            clientY: y,
            isPrimary: pointerId === 1,
          }),
        );
      };
      fire("pointerdown", 1, pts.left, pts.cy);
      fire("pointerdown", 2, pts.right, pts.cy);
      fire("pointermove", 2, pts.farX, pts.farY);
      fire("pointerup", 2, pts.farX, pts.farY);
      fire("pointerup", 1, pts.left, pts.cy);
    },
    {
      left: cx - 28,
      right: cx + 28,
      farX: cx + 40,
      farY: cy + 36,
      cy,
    },
  );
  await expect(sticker).toHaveClass(/is-rest/);
}

async function writeSideBySide(
  page: Page,
  editorPng: Buffer,
  exportPng: Buffer,
  caption: string,
  dest: string,
) {
  const dataUrl = await page.evaluate(
    async ({ editorB64, exportB64, caption: text }) => {
      const load = (b64: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("side-by-side image"));
          img.src = `data:image/png;base64,${b64}`;
        });
      const editor = await load(editorB64);
      const exported = await load(exportB64);
      const maxW = 420;
      const scale = Math.min(1, maxW / exported.naturalWidth);
      const panelW = Math.round(exported.naturalWidth * scale);
      const panelH = Math.round(exported.naturalHeight * scale);
      const bar = 128;
      const canvas = document.createElement("canvas");
      canvas.width = panelW * 2;
      canvas.height = panelH + bar;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.fillStyle = "#1c1916";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(editor, 0, 0, panelW, panelH);
      ctx.drawImage(exported, panelW, 0, panelW, panelH);
      ctx.fillStyle = "#fffbf4";
      ctx.font = "600 22px ui-sans-serif, sans-serif";
      ctx.fillText("Editor", 16, panelH + 34);
      ctx.fillText("Export", panelW + 16, panelH + 34);
      ctx.font = "16px ui-sans-serif, sans-serif";
      text.split("\n").forEach((line, i) => {
        ctx.fillText(line, 16, panelH + 64 + i * 22);
      });
      return canvas.toDataURL("image/png");
    },
    {
      editorB64: editorPng.toString("base64"),
      exportB64: exportPng.toString("base64"),
      caption,
    },
  );
  await writeFile(dest, Buffer.from(dataUrl.split(",")[1] ?? "", "base64"));
}

test("Download opens the wallpaper studio with sticker packs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText("Size", { exact: true })).toBeVisible();
  await expect(sheet.getByText("Stickers", { exact: true })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "None" })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Groovy" })).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Kawaii" })).toBeVisible();
  await expect(sheet.getByText("Pixel 3D")).toHaveCount(0);
  await expect(sheet.locator(".sticker-chip")).toHaveCount(8);
  await expect(sheet.getByText("Tap a sticker to place it on a bigger canvas.")).toBeVisible();

  await sheet.getByRole("radio", { name: "Kawaii" }).click();
  await expect(sheet.locator(".sticker-chip")).toHaveCount(8);

  await sheet.locator(".sticker-chip").first().click();
  const editor = page.locator(".sticker-editor");
  await expect(editor).toBeVisible();
  await expect(editor.locator(".sticker-stage .sticker")).toHaveCount(1);
  await expect(editor.locator(".sticker-scale")).toBeVisible();
  const handle = editor.locator(".sticker-scale");
  const box = await handle.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(40);
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(40);
  await editor.getByRole("button", { name: "Done" }).click();
  await expect(editor).toHaveCount(0);
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);

  await sheet.getByRole("radio", { name: "None" }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(0);
  await expect(sheet.locator(".sticker-tray")).toHaveCount(0);
  await sheet.getByRole("radio", { name: "Groovy" }).click();
  await expect(sheet.locator(".sticker-stage .sticker")).toHaveCount(1);
});

test("exported stickers match the full-screen editor", async ({ page }) => {
  test.setTimeout(120_000);
  await mkdir(ARTIFACTS, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/crear");
  await page.locator(".dl-btn").click();
  const sheet = page.locator(".download-studio");
  await expect(sheet).toBeVisible();
  const studioImg = sheet.locator(".sticker-stage-img");
  await expect(studioImg).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(
      async () => studioImg.evaluate((el) => (el as HTMLImageElement).naturalWidth),
      { timeout: 20_000 },
    )
    .toBe(wallpaperExportSize("phone").width);

  const check = async (format: "Phone" | "Desktop") => {
    if (format === "Desktop") {
      await sheet.getByRole("radio", { name: "Desktop" }).click();
      await expect
        .poll(
          async () =>
            studioImg.evaluate((el) => (el as HTMLImageElement).naturalWidth),
          { timeout: 20_000 },
        )
        .toBe(wallpaperExportSize("desktop").width);
    }
    await sheet.getByRole("radio", { name: "Groovy" }).click();
    const before = await sheet.locator(".sticker-stage .sticker").count();
    await sheet.locator(".sticker-chip").first().click();
    const editor = page.locator(".sticker-editor");
    await expect(editor).toBeVisible();
    await expect(editor).toHaveCSS("opacity", "1");
    const stage = editor.locator(".sticker-stage");
    await expect(stage.locator(".sticker")).toHaveCount(before + 1);
    await expect
      .poll(async () => (await stage.boundingBox())?.width ?? 0)
      .toBeGreaterThan(220);
    const placed = stage.locator(".sticker").last();
    const stageBox = await stage.boundingBox();
    expect(stageBox).toBeTruthy();
    await placed.hover();
    await page.mouse.down();
    await page.mouse.move(
      stageBox!.x + stageBox!.width * 0.55,
      stageBox!.y + stageBox!.height * 0.29,
      { steps: 8 },
    );
    await page.mouse.up();
    await expect(placed).toHaveClass(/is-rest/);
    await pinchRotate(page, placed);
    await hideChrome(stage);

    const editorLayout = await stickerLayout(stage);
    expect(Math.abs(editorLayout.stageAspect / editorLayout.imageAspect - 1)).toBeLessThan(
      0.005,
    );
    expect(Math.abs(editorLayout.boxX - editorLayout.x)).toBeLessThan(0.01);
    expect(Math.abs(editorLayout.boxY - editorLayout.y)).toBeLessThan(0.01);

    const stickers = stage.locator(".sticker");
    const previewWith = await stage.screenshot({ type: "png" });
    await stickers.evaluateAll((els) =>
      els.forEach((el) => {
        (el as HTMLElement).style.visibility = "hidden";
      }),
    );
    const previewPlain = await stage.screenshot({ type: "png" });
    await stickers.evaluateAll((els) =>
      els.forEach((el) => {
        (el as HTMLElement).style.visibility = "";
      }),
    );
    const preview = await inkBox(page, previewWith, previewPlain);
    expect(preview.hits).toBeGreaterThan(40);

    const img = stage.locator(".sticker-stage-img");
    const src = await img.getAttribute("src");
    expect(src).toBeTruthy();
    const without = await blobFromImg(page, src!);
    await editor.getByRole("button", { name: "Done" }).click();
    await expect(editor).toHaveCount(0);

    const compactStage = sheet.locator(".sticker-stage");
    await expect(compactStage.locator(".sticker")).toHaveCount(before + 1);
    await hideChrome(compactStage);
    const compactLayout = await stickerLayout(compactStage);
    expect(Math.abs(compactLayout.boxX - editorLayout.boxX)).toBeLessThan(0.01);
    expect(Math.abs(compactLayout.boxY - editorLayout.boxY)).toBeLessThan(0.01);
    expect(Math.abs(compactLayout.scale - editorLayout.scale)).toBeLessThan(0.01);
    expect(Math.abs(compactLayout.tilt - editorLayout.tilt)).toBeLessThan(0.5);

    const dl = sheet.getByRole("button", {
      name:
        format === "Desktop"
          ? "Download desktop wallpaper"
          : "Download wallpaper",
      exact: true,
    });
    await expect(dl).toBeEnabled({ timeout: 20_000 });
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dl.click(),
    ]);
    const dest = join(tmpdir(), `bingo-sticker-${format.toLowerCase()}.png`);
    await download.saveAs(dest);
    const exportedBuf = await readFile(dest);
    if (format === "Phone") {
      await writeFile(join(ARTIFACTS, "sticker-editor-export.png"), exportedBuf);
    }
    const exported = await inkBox(page, exportedBuf, without);
    expect(exported.hits).toBeGreaterThan(40);

    if (format === "Phone") {
      const caption = [
        `state x=${editorLayout.x.toFixed(4)} y=${editorLayout.y.toFixed(4)} scale=${editorLayout.scale.toFixed(3)} rot=${editorLayout.tilt.toFixed(1)}°`,
        `editor box ${editorLayout.boxX.toFixed(4)}, ${editorLayout.boxY.toFixed(4)}  export ${exported.x.toFixed(4)}, ${exported.y.toFixed(4)}`,
      ].join("\n");
      await writeSideBySide(
        page,
        previewWith,
        exportedBuf,
        caption,
        join(ARTIFACTS, "sticker-editor-wysiwyg.png"),
      );
      await writeFile(
        join(ARTIFACTS, "sticker-editor-wysiwyg.json"),
        JSON.stringify(
          { editor: editorLayout, compact: compactLayout, preview, exported },
          null,
          2,
        ),
      );
    }

    const surface = format === "Desktop" ? "desktop" : "phone";
    const layoutRatio = await compactStage.evaluate((board) => {
      const mark = board.querySelector(".sticker");
      if (!mark) return 0;
      return (
        (mark as HTMLElement).offsetWidth / (board as HTMLElement).clientWidth
      );
    });
    near(layoutRatio, stickerWidthRatio(surface), 0.02);
    near(exported.widthRatio, preview.widthRatio, 0.02);
    expect(Math.abs(exported.x - editorLayout.boxX)).toBeLessThan(0.01);
    expect(Math.abs(exported.y - editorLayout.boxY)).toBeLessThan(0.01);
    expect(Math.abs(exported.x - preview.x)).toBeLessThan(0.01);
    expect(Math.abs(exported.y - preview.y)).toBeLessThan(0.01);
    expect(Math.abs(exported.x - compactLayout.boxX)).toBeLessThan(0.01);
    expect(Math.abs(exported.y - compactLayout.boxY)).toBeLessThan(0.01);
  };

  await check("Phone");
  await check("Desktop");
});

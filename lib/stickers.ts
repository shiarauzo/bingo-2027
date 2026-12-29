export type StickerPackId = "groovy" | "kawaii";

export type StickerId =
  | "gsmile"
  | "gdaisy"
  | "gvibes"
  | "grainbow"
  | "gnice"
  | "glol"
  | "gyear"
  | "gdice"
  | "kface"
  | "kstar"
  | "kheart"
  | "kcloud"
  | "kmoon"
  | "kfly"
  | "kbee"
  | "klady";

export type StickerDef = {
  id: StickerId;
  pack: StickerPackId;
};

export type PlacedSticker = {
  id: string;
  sticker: StickerId;
  x: number;
  y: number;
  tilt: number;
  scale: number;
  surface: "phone" | "desktop";
};

export const STICKER_SCALE_MIN = 0.5;
export const STICKER_SCALE_MAX = 2.5;

export function clampScale(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(STICKER_SCALE_MAX, Math.max(STICKER_SCALE_MIN, value));
}

export const STICKERS: StickerDef[] = [
  { id: "gsmile", pack: "groovy" },
  { id: "gdaisy", pack: "groovy" },
  { id: "gvibes", pack: "groovy" },
  { id: "grainbow", pack: "groovy" },
  { id: "gnice", pack: "groovy" },
  { id: "glol", pack: "groovy" },
  { id: "gyear", pack: "groovy" },
  { id: "gdice", pack: "groovy" },
  { id: "kface", pack: "kawaii" },
  { id: "kstar", pack: "kawaii" },
  { id: "kheart", pack: "kawaii" },
  { id: "kcloud", pack: "kawaii" },
  { id: "kmoon", pack: "kawaii" },
  { id: "kfly", pack: "kawaii" },
  { id: "kbee", pack: "kawaii" },
  { id: "klady", pack: "kawaii" },
];

export const PACKS: StickerPackId[] = ["groovy", "kawaii"];

export function stickersIn(pack: StickerPackId): StickerDef[] {
  return STICKERS.filter((item) => item.pack === pack);
}

const INK = "#2C2458";
const FONT = "ui-rounded, Nunito, 'Arial Black', sans-serif";

function white(d: string, width = 5.5) {
  return `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

function scallop(cx: number, cy: number, r: number, petals = 14, bump = 3.4) {
  const parts: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / petals) * Math.PI * 2 - Math.PI / 2;
    const mx = cx + Math.cos((a0 + a1) / 2) * (r + bump);
    const my = cy + Math.sin((a0 + a1) / 2) * (r + bump);
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    if (i === 0) {
      parts.push(`M${n(cx + Math.cos(a0) * r)} ${n(cy + Math.sin(a0) * r)}`);
    }
    parts.push(`Q${n(mx)} ${n(my)} ${n(x1)} ${n(y1)}`);
  }
  return `${parts.join("")}z`;
}

function n(value: number) {
  return Math.round(value * 10) / 10;
}

const INNER: Record<StickerId, string> = {
  gsmile: `
    ${white("M40 10a30 30 0 1 1 0 60a30 30 0 1 1 0-60")}
    <circle cx="40" cy="40" r="27" fill="#FFE14A" stroke="${INK}" stroke-width="3.4"/>
    <ellipse cx="30" cy="34" rx="4.6" ry="7.8" fill="#3B8CFF"/>
    <ellipse cx="50" cy="34" rx="4.6" ry="7.8" fill="#3B8CFF"/>
    <path d="M26 49c5.4 10 22.6 10 28 0" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
  gdaisy: `
    ${white("M40 8l8 18 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z")}
    <g fill="#FFF7EC" stroke="#4EA3FF" stroke-width="2.6" stroke-linejoin="round">
      <ellipse cx="40" cy="16" rx="8" ry="13"/>
      <ellipse cx="40" cy="64" rx="8" ry="13"/>
      <ellipse cx="16" cy="40" rx="13" ry="8"/>
      <ellipse cx="64" cy="40" rx="13" ry="8"/>
      <ellipse cx="22" cy="22" rx="9" ry="12" transform="rotate(-40 22 22)"/>
      <ellipse cx="58" cy="22" rx="9" ry="12" transform="rotate(40 58 22)"/>
      <ellipse cx="22" cy="58" rx="9" ry="12" transform="rotate(40 22 58)"/>
      <ellipse cx="58" cy="58" rx="9" ry="12" transform="rotate(-40 58 58)"/>
    </g>
    <circle cx="40" cy="40" r="13" fill="#FFE14A" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="35.5" cy="38" r="2" fill="${INK}"/>
    <circle cx="44.5" cy="38" r="2" fill="${INK}"/>
    <path d="M35 45c2.8 3.6 7.2 3.6 10 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
  gvibes: `
    ${white("M40 8a32 32 0 1 1 0 64a32 32 0 1 1 0-64")}
    <circle cx="40" cy="40" r="30" fill="#C9B8FF" stroke="#7A5CFF" stroke-width="3.2"/>
    <circle cx="40" cy="36" r="16" fill="#FFE14A" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="34" cy="33" r="2.6" fill="${INK}"/>
    <circle cx="46" cy="33" r="2.6" fill="${INK}"/>
    <path d="M32 41c3.2 5.4 12.8 5.4 16 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <text x="40" y="66" text-anchor="middle" fill="#4A2F9E" font-size="9" font-weight="800" font-family="${FONT}">VIBES</text>`,
  grainbow: `
    ${white("M6 54c2-20 16-38 34-38s32 18 34 38c-6-10-20-18-34-18S12 44 6 54z")}
    <path d="M14 54A26 26 0 0 1 66 54" fill="none" stroke="#FF5A6A" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M17.4 56.6A22.6 22.6 0 0 1 62.6 56.6" fill="none" stroke="#FF9A2E" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M21 59.2A19 19 0 0 1 59 59.2" fill="none" stroke="#FFE14A" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M24.6 61.8A15.4 15.4 0 0 1 55.4 61.8" fill="none" stroke="#5ED4B8" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M28.2 64.4A11.8 11.8 0 0 1 51.8 64.4" fill="none" stroke="#6EA8FF" stroke-width="6.4" stroke-linecap="round"/>`,
  gnice: `
    ${white(scallop(40, 40, 26, 16, 4.4))}
    <path d="${scallop(40, 40, 26, 16, 4.4)}" fill="#5ED4B8" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="40" cy="36" r="14" fill="#FFE14A"/>
    <text x="40" y="41" text-anchor="middle" fill="${INK}" font-size="13" font-weight="800" font-family="${FONT}">NICE</text>`,
  glol: `
    ${white("M8 22h64v36H8z")}
    <rect x="8" y="22" width="64" height="36" rx="12" fill="#FFF1A8" stroke="#FF7A12" stroke-width="3.6"/>
    <text x="40" y="47" text-anchor="middle" fill="#FF7A12" font-size="22" font-weight="800" font-family="${FONT}">LOL</text>`,
  gyear: `
    ${white("M10 24h60v32H10z")}
    <rect x="10" y="24" width="60" height="32" rx="16" fill="#FF7AAB" stroke="${INK}" stroke-width="3.4"/>
    <text x="40" y="47" text-anchor="middle" fill="#fff" font-size="18" font-weight="800" font-family="${FONT}">2027</text>`,
  gdice: `
    ${white("M18 22l22-10 22 10v28L40 70 18 50z")}
    <path d="M40 14l20 10v26L40 60 20 50V24z" fill="#FF9AC8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M40 14l20 10-20 10L20 24z" fill="#FFC1DC"/>
    <path d="M40 34l20-10v26L40 60z" fill="#E56A9C"/>
    <path d="M32 42c1.8-3.4 7-3.2 8 1.2 1-4.4 6.2-4.6 8-1.2C46.6 48 40 53 40 53s-6.6-5-8-11z" fill="#E23B4A" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="48" cy="22" r="2.1" fill="${INK}"/>
    <circle cx="56" cy="28" r="2.1" fill="${INK}"/>
    <circle cx="52" cy="40" r="2.1" fill="#fff"/>
    <circle cx="58" cy="46" r="2.1" fill="#fff"/>`,
  kface: `
    ${white("M40 8a32 32 0 1 1 0 64a32 32 0 1 1 0-64")}
    <circle cx="40" cy="40" r="28" fill="#FFE08A" stroke="#E0B84A" stroke-width="3"/>
    <circle cx="29" cy="37" r="3.4" fill="#2A241C"/>
    <circle cx="51" cy="37" r="3.4" fill="#2A241C"/>
    <circle cx="30.6" cy="35.6" r="1.1" fill="#fff"/>
    <circle cx="52.6" cy="35.6" r="1.1" fill="#fff"/>
    <path d="M28 50c5.6 8 18.4 8 24 0" fill="none" stroke="#2A241C" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="22" cy="47" rx="5.2" ry="3.2" fill="#FF8A9E"/>
    <ellipse cx="58" cy="47" rx="5.2" ry="3.2" fill="#FF8A9E"/>`,
  kstar: `
    ${white("M40 8l8 20.4H70L54 41.2l6.4 20.4L40 49.2 19.6 61.6 26 41.2 10 28.4h22z")}
    <path d="M40 12l7 18H66L51.6 41.6l5.6 18.4L40 48.4 22.8 60l5.6-18.4L14 30h19z" fill="#FFD24A" stroke="#E0A800" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="34" cy="34" r="2.4" fill="#2A241C"/>
    <circle cx="46" cy="34" r="2.4" fill="#2A241C"/>
    <path d="M33 41c3.4 4.4 10.6 4.4 14 0" fill="none" stroke="#2A241C" stroke-width="2.4" stroke-linecap="round"/>`,
  kheart: `
    ${white("M40 66S12 46 12 28C12 17.4 20.4 10 30 10c5.8 0 8.8 2.8 10 6.4C41.2 12.8 44.2 10 50 10c9.6 0 18 7.4 18 18 0 18-28 38-28 38z")}
    <path d="M40 62S16 44 16 28C16 19.4 23.2 13 31 13c4.8 0 7.4 2.4 9 5.4 1.6-3 4.2-5.4 9-5.4 7.8 0 15 6.4 15 15 0 16-24 34-24 34z" fill="#FF5C82" stroke="#D63A5C" stroke-width="2.6"/>
    <ellipse cx="28" cy="26" rx="7" ry="4.4" fill="#FFB3C4"/>`,
  kcloud: `
    ${white("M20 56h36c8 0 14-6 14-13S64 30 57 29c-1-9.4-8.6-16.4-18-16.4-7 0-13.2 4-16.2 10C20.6 21.2 17.6 21 15 21 7.2 21 2 27 2 35.4 2 46.2 10.8 56 20 56z")}
    <path d="M21 54h32c7 0 12-5.4 12-11.4S59 32 53 31.2C52.2 23.4 45.4 17 37.4 17c-6.2 0-11.6 3.6-14.2 8.8C21.4 24.2 18.8 23.6 16.6 23.6 9.8 23.6 5 28.6 5 35.4 5 45 12.2 54 21 54z" fill="#F4F7FF" stroke="#8FA0D4" stroke-width="2.6"/>
    <circle cx="31" cy="36" r="2.6" fill="#2A241C"/>
    <circle cx="45" cy="36" r="2.6" fill="#2A241C"/>
    <path d="M31 43c3.6 4.2 10.4 4.2 14 0" fill="none" stroke="#2A241C" stroke-width="2.4" stroke-linecap="round"/>`,
  kmoon: `
    ${white("M46 10a28 28 0 1 0 10 52A28 28 0 0 1 46 10z")}
    <path d="M48 12a26 26 0 1 0 8 48A24 24 0 0 1 48 12z" fill="#FFE08A" stroke="#E0B84A" stroke-width="2.6"/>
    <circle cx="36" cy="36" r="2.8" fill="#2A241C"/>
    <circle cx="37.4" cy="34.6" r="0.9" fill="#fff"/>
    <path d="M33 45c3.2 4 8.8 4 12 0" fill="none" stroke="#2A241C" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="30" cy="42" rx="4" ry="2.4" fill="#FF8A9E"/>`,
  kfly: `
    ${white("M40 12c-16-10-36 4-26 24-12 6-12 26 10 28 4 10 12 16 16 16s12-6 16-16c22-2 22-22 10-28 10-20-10-34-26-24z")}
    <ellipse cx="24" cy="32" rx="18" ry="20" fill="#FF9AC8" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="56" cy="32" rx="18" ry="20" fill="#C9B8FF" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="28" cy="54" rx="13" ry="14" fill="#FFC1DC" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="52" cy="54" rx="13" ry="14" fill="#E4D8FF" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="22" cy="28" r="5.5" fill="#FFE14A"/>
    <circle cx="58" cy="28" r="5.5" fill="#FFE14A"/>
    <ellipse cx="40" cy="44" rx="5.2" ry="22" fill="${INK}"/>
    <circle cx="38.2" cy="38" r="1.7" fill="#fff"/>
    <circle cx="41.8" cy="38" r="1.7" fill="#fff"/>
    <path d="M36 22Q30 10 24 10" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M44 22Q50 10 56 10" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="24" cy="10" r="2.6" fill="#FF7AA8"/>
    <circle cx="56" cy="10" r="2.6" fill="#FF7AA8"/>`,
  kbee: `
    ${white("M40 8c10 0 18 8 20 18 12 2 20 12 20 24 0 16-18 26-40 26S0 66 0 50c0-12 8-22 20-24C22 16 30 8 40 8z")}
    <ellipse cx="30" cy="22" rx="13" ry="16" fill="#F4F7FF" stroke="#8FA0D4" stroke-width="2.2" transform="rotate(-28 30 22)"/>
    <ellipse cx="50" cy="22" rx="13" ry="16" fill="#F4F7FF" stroke="#8FA0D4" stroke-width="2.2" transform="rotate(28 50 22)"/>
    <ellipse cx="40" cy="48" rx="22" ry="18" fill="#FFE14A" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 42c8-2.2 24-2.2 32 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M24 54c8 2.2 24 2.2 32 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="31" cy="44" r="2.8" fill="${INK}"/>
    <circle cx="49" cy="44" r="2.8" fill="${INK}"/>
    <circle cx="32.4" cy="42.6" r="0.9" fill="#fff"/>
    <circle cx="50.4" cy="42.6" r="0.9" fill="#fff"/>
    <path d="M34 58c3.4 4 8.6 4 12 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M32 30Q28 16 24 14" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M48 30Q52 16 56 14" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="14" r="2.2" fill="${INK}"/>
    <circle cx="56" cy="14" r="2.2" fill="${INK}"/>`,
  klady: `
    ${white("M18 24a22 16 0 0 1 44 0 22 24 0 1 1-44 0z")}
    <ellipse cx="40" cy="48" rx="22" ry="24" fill="#E23B4A" stroke="${INK}" stroke-width="2.6"/>
    <path d="M40 28v40" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="30" cy="42" r="4.4" fill="${INK}"/>
    <circle cx="50" cy="42" r="4.4" fill="${INK}"/>
    <circle cx="31" cy="58" r="3.8" fill="${INK}"/>
    <circle cx="49" cy="58" r="3.8" fill="${INK}"/>
    <ellipse cx="40" cy="22" rx="14" ry="12" fill="${INK}"/>
    <circle cx="34.5" cy="22" r="2.6" fill="#fff"/>
    <circle cx="45.5" cy="22" r="2.6" fill="#fff"/>
    <circle cx="35.2" cy="21.4" r="0.9" fill="${INK}"/>
    <circle cx="46.2" cy="21.4" r="0.9" fill="${INK}"/>`,
};

export function stickerInner(id: StickerId): string {
  return INNER[id];
}

export function stickerSvg(id: StickerId): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">${INNER[id]}</svg>`;
}

export function randomTilt(): number {
  return -8 + Math.random() * 16;
}

export function stickersOn(
  placed: PlacedSticker[],
  surface: "phone" | "desktop",
) {
  return placed.filter((item) => (item.surface ?? "phone") === surface);
}

export function spawnPoint(surface: "phone" | "desktop") {
  if (surface === "desktop") {
    const left = Math.random() < 0.5;
    return {
      x: left ? 0.05 + Math.random() * 0.08 : 0.87 + Math.random() * 0.08,
      y: 0.28 + Math.random() * 0.48,
    };
  }
  const top = Math.random() < 0.72;
  return {
    x: 0.16 + Math.random() * 0.68,
    y: top ? 0.045 + Math.random() * 0.07 : 0.86 + Math.random() * 0.07,
  };
}

const baked = new Map<StickerId, HTMLCanvasElement>();

export async function stickerImage(id: StickerId): Promise<HTMLImageElement> {
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSvg(id))}`;
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

function bakeCut(img: HTMLImageElement): HTMLCanvasElement {
  const src = 160;
  const radius = 6;
  const pad = radius + 4;
  const canvas = document.createElement("canvas");
  canvas.width = src + pad * 2;
  canvas.height = src + pad * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const stamp = document.createElement("canvas");
  stamp.width = src;
  stamp.height = src;
  const sctx = stamp.getContext("2d");
  if (!sctx) return canvas;
  sctx.drawImage(img, 0, 0, src, src);
  sctx.globalCompositeOperation = "source-in";
  sctx.fillStyle = "#fff";
  sctx.fillRect(0, 0, src, src);
  const steps = 20;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.drawImage(
      stamp,
      pad + Math.cos(a) * radius,
      pad + Math.sin(a) * radius,
      src,
      src,
    );
  }
  ctx.drawImage(img, pad, pad, src, src);
  return canvas;
}

async function bakedSticker(id: StickerId): Promise<HTMLCanvasElement> {
  const hit = baked.get(id);
  if (hit) return hit;
  const img = await stickerImage(id);
  const canvas = bakeCut(img);
  baked.set(id, canvas);
  return canvas;
}

export async function drawStickers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  placed: PlacedSticker[],
) {
  const size = Math.min(width, height) * 0.13;
  for (const item of placed) {
    const sheet = await bakedSticker(item.sticker);
    const x = item.x * width;
    const y = item.y * height;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((item.tilt * Math.PI) / 180);
    ctx.shadowColor = "rgba(20, 16, 12, 0.12)";
    ctx.shadowBlur = size * 0.2;
    ctx.shadowOffsetY = size * 0.04;
    const draw = size * (item.scale ?? 1);
    ctx.drawImage(sheet, -draw / 2, -draw / 2, draw, draw);
    ctx.restore();
  }
}

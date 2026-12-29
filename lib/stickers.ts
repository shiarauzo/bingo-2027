export type StickerPackId = "kawaii" | "tech" | "retro";

export type StickerId =
  | "face"
  | "star"
  | "heart"
  | "cloud"
  | "berry"
  | "cursor"
  | "prompt"
  | "chip"
  | "spark"
  | "wifi"
  | "smile"
  | "flower"
  | "bolt"
  | "check"
  | "disc";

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
};

const CUT = `stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke fill"`;

export const STICKERS: StickerDef[] = [
  { id: "face", pack: "kawaii" },
  { id: "star", pack: "kawaii" },
  { id: "heart", pack: "kawaii" },
  { id: "cloud", pack: "kawaii" },
  { id: "berry", pack: "kawaii" },
  { id: "cursor", pack: "tech" },
  { id: "prompt", pack: "tech" },
  { id: "chip", pack: "tech" },
  { id: "spark", pack: "tech" },
  { id: "wifi", pack: "tech" },
  { id: "smile", pack: "retro" },
  { id: "flower", pack: "retro" },
  { id: "bolt", pack: "retro" },
  { id: "check", pack: "retro" },
  { id: "disc", pack: "retro" },
];

export const PACKS: StickerPackId[] = ["kawaii", "tech", "retro"];

export function stickersIn(pack: StickerPackId): StickerDef[] {
  return STICKERS.filter((item) => item.pack === pack);
}

const INNER: Record<StickerId, string> = {
  face: `
    <circle cx="32" cy="34" r="20" fill="#FFE08A" ${CUT}/>
    <circle cx="25" cy="31" r="2.3" fill="#2A241C"/>
    <circle cx="39" cy="31" r="2.3" fill="#2A241C"/>
    <path d="M25 42c3.4 4.2 10.6 4.2 14 0" fill="none" stroke="#2A241C" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="21.5" cy="37.5" r="3.2" fill="#FF9AAB"/>
    <circle cx="42.5" cy="37.5" r="3.2" fill="#FF9AAB"/>`,
  star: `
    <path d="M32 8l5.4 14.2H52l-11.8 8.8 4.6 14.4L32 37.8 19.2 45.4l4.6-14.4L12 22.2h14.6z" fill="#FFD24A" ${CUT}/>`,
  heart: `
    <path d="M32 50S12 36 12 24.5C12 17.5 17.2 12 24 12c4.2 0 6.8 2 8 4.6C33.2 14 35.8 12 40 12c6.8 0 12 5.5 12 12.5C52 36 32 50 32 50z" fill="#FF6B8A" ${CUT}/>`,
  cloud: `
    <path d="M20 42h26c6 0 10-4.4 10-9.4S52 24 47 23c-.6-6.8-6.4-12-13.4-12-5.4 0-10 3-12.2 7.4C19.8 17.6 18 17 16 17c-6 0-10 4.6-10 10.4C6 34.6 12 42 20 42z" fill="#F4F7FF" ${CUT}/>`,
  berry: `
    <path d="M32 14c6 8 18 10 18 24 0 10-8 16-18 16S14 48 14 38C14 24 26 22 32 14z" fill="#E85D4C" ${CUT}/>
    <path d="M32 14c4 3 10 4 14 4-4 2-9 2-14 0-5 2-10 2-14 0 4 0 10-1 14-4z" fill="#3F8F5C" ${CUT}/>
    <circle cx="26" cy="32" r="1.4" fill="#F7D2C8"/>
    <circle cx="36" cy="30" r="1.4" fill="#F7D2C8"/>
    <circle cx="30" cy="40" r="1.4" fill="#F7D2C8"/>
    <circle cx="39" cy="39" r="1.4" fill="#F7D2C8"/>`,
  cursor: `
    <path d="M18 12l4 32 8-8 10 14 8-6-10-14 12-2z" fill="#1C1916" ${CUT}/>`,
  prompt: `
    <rect x="10" y="16" width="44" height="32" rx="8" fill="#1C1916" ${CUT}/>
    <path d="M20 28l6 4-6 4" fill="none" stroke="#86EFAC" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M30 38h14" fill="none" stroke="#86EFAC" stroke-width="2.6" stroke-linecap="round"/>`,
  chip: `
    <rect x="18" y="18" width="28" height="28" rx="5" fill="#7C8CFF" ${CUT}/>
    <rect x="24" y="24" width="16" height="16" rx="2" fill="#EEF0FF"/>
    <path d="M24 14v4M32 14v4M40 14v4M24 46v4M32 46v4M40 46v4M14 24h4M14 32h4M14 40h4M46 24h4M46 32h4M46 40h4" stroke="#7C8CFF" stroke-width="3.2" stroke-linecap="round"/>`,
  spark: `
    <path d="M32 8l4.2 16.2L52 32l-15.8 7.8L32 56l-4.2-16.2L12 32l15.8-7.8z" fill="#C4B5FD" ${CUT}/>
    <circle cx="32" cy="32" r="3.4" fill="#F5F3FF"/>`,
  wifi: `
    <path d="M16 28c8.8-8.8 23.2-8.8 32 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M16 28c8.8-8.8 23.2-8.8 32 0" fill="none" stroke="#3B82F6" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 35c5.4-5.4 14.6-5.4 20 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 35c5.4-5.4 14.6-5.4 20 0" fill="none" stroke="#3B82F6" stroke-width="5" stroke-linecap="round"/>
    <circle cx="32" cy="44" r="4.2" fill="#3B82F6" ${CUT}/>`,
  smile: `
    <circle cx="32" cy="32" r="20" fill="#F5C518" ${CUT}/>
    <circle cx="24" cy="27" r="2.6" fill="#1C1916"/>
    <circle cx="40" cy="27" r="2.6" fill="#1C1916"/>
    <path d="M22 38c3.4 8 16.6 8 20 0" fill="none" stroke="#1C1916" stroke-width="2.6" stroke-linecap="round"/>`,
  flower: `
    <circle cx="32" cy="18" r="8" fill="#F9A8D4" ${CUT}/>
    <circle cx="46" cy="26" r="8" fill="#F9A8D4" ${CUT}/>
    <circle cx="42" cy="42" r="8" fill="#F9A8D4" ${CUT}/>
    <circle cx="22" cy="42" r="8" fill="#F9A8D4" ${CUT}/>
    <circle cx="18" cy="26" r="8" fill="#F9A8D4" ${CUT}/>
    <circle cx="32" cy="32" r="7.5" fill="#FDE68A" ${CUT}/>`,
  bolt: `
    <path d="M36 8L18 34h12l-4 22 22-30H36l4-18z" fill="#FDE047" ${CUT}/>`,
  check: `
    <rect x="12" y="12" width="18" height="18" fill="#F9A8D4" ${CUT}/>
    <rect x="34" y="12" width="18" height="18" fill="#1C1916" ${CUT}/>
    <rect x="12" y="34" width="18" height="18" fill="#1C1916" ${CUT}/>
    <rect x="34" y="34" width="18" height="18" fill="#F9A8D4" ${CUT}/>`,
  disc: `
    <circle cx="32" cy="32" r="20" fill="#C4B5FD" ${CUT}/>
    <circle cx="32" cy="32" r="12" fill="#A7F3D0"/>
    <circle cx="32" cy="32" r="5" fill="#F4EFE6" ${CUT.replace('stroke-width="5.5"', 'stroke-width="4"')}/>`,
};

export function stickerInner(id: StickerId): string {
  return INNER[id];
}

export function stickerSvg(id: StickerId): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${INNER[id]}</svg>`;
}

export function randomTilt(): number {
  return -8 + Math.random() * 16;
}

const images = new Map<StickerId, HTMLImageElement>();

export async function stickerImage(id: StickerId): Promise<HTMLImageElement> {
  const hit = images.get(id);
  if (hit) return hit;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSvg(id))}`;
  const img = new Image();
  img.src = url;
  await img.decode();
  images.set(id, img);
  return img;
}

export async function drawStickers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  placed: PlacedSticker[],
) {
  const size = Math.min(width, height) * 0.12;
  for (const item of placed) {
    const img = await stickerImage(item.sticker);
    const x = item.x * width;
    const y = item.y * height;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((item.tilt * Math.PI) / 180);
    ctx.shadowColor = "rgba(20, 16, 12, 0.22)";
    ctx.shadowBlur = size * 0.18;
    ctx.shadowOffsetY = size * 0.06;
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

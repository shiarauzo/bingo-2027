export type StickerPackId = "groovy" | "pixel" | "kawaii";

export type StickerId =
  | "gsmile"
  | "gdaisy"
  | "gvibes"
  | "gkind"
  | "gnice"
  | "glol"
  | "gyear"
  | "gdice"
  | "pstar"
  | "pcursor"
  | "phand"
  | "pyes"
  | "pcoin"
  | "parrow"
  | "kface"
  | "kstar"
  | "kheart"
  | "kcloud"
  | "kberry"
  | "kmoon";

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

export const STICKERS: StickerDef[] = [
  { id: "gsmile", pack: "groovy" },
  { id: "gdaisy", pack: "groovy" },
  { id: "gvibes", pack: "groovy" },
  { id: "gkind", pack: "groovy" },
  { id: "gnice", pack: "groovy" },
  { id: "glol", pack: "groovy" },
  { id: "gyear", pack: "groovy" },
  { id: "gdice", pack: "groovy" },
  { id: "pstar", pack: "pixel" },
  { id: "pcursor", pack: "pixel" },
  { id: "phand", pack: "pixel" },
  { id: "pyes", pack: "pixel" },
  { id: "pcoin", pack: "pixel" },
  { id: "parrow", pack: "pixel" },
  { id: "kface", pack: "kawaii" },
  { id: "kstar", pack: "kawaii" },
  { id: "kheart", pack: "kawaii" },
  { id: "kcloud", pack: "kawaii" },
  { id: "kberry", pack: "kawaii" },
  { id: "kmoon", pack: "kawaii" },
];

export const PACKS: StickerPackId[] = ["groovy", "pixel", "kawaii"];

export function stickersIn(pack: StickerPackId): StickerDef[] {
  return STICKERS.filter((item) => item.pack === pack);
}

const INK = "#2C2458";
const FONT = "ui-rounded, Nunito, 'Arial Black', sans-serif";

function white(d: string, width = 11) {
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

function isoCube(
  x: number,
  y: number,
  s: number,
  top: string,
  left: string,
  right: string,
) {
  const hx = n(s * 0.92);
  const hy = n(s * 0.53);
  return `<path d="M${n(x)} ${n(y)}l${hx} ${-hy} ${hx} ${hy} ${-hx} ${hy}z" fill="${top}"/>
    <path d="M${n(x)} ${n(y)}l${hx} ${hy} 0 ${n(s)} ${-hx} ${-hy}z" fill="${left}"/>
    <path d="M${n(x + hx)} ${n(y + hy)}l${hx} ${-hy} 0 ${n(s)} ${-hx} ${hy}z" fill="${right}"/>`;
}

function voxels(
  ox: number,
  oy: number,
  s: number,
  cells: Array<[number, number]>,
  pal: { t: string; l: string; r: string },
) {
  const hx = s * 0.92;
  const hy = s * 0.53;
  return [...cells]
    .sort((a, b) => a[1] + a[0] - (b[1] + b[0]) || a[0] - b[0])
    .map(([c, row]) =>
      isoCube(ox + (c - row) * hx, oy + (c + row) * hy, s, pal.t, pal.l, pal.r),
    )
    .join("");
}

function voxelSticker(
  s: number,
  cells: Array<[number, number]>,
  pal: { t: string; l: string; r: string },
  extra = "",
) {
  const hx = s * 0.92;
  const hy = s * 0.53;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [c, row] of cells) {
    const x = (c - row) * hx;
    const y = (c + row) * hy;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y - hy);
    maxX = Math.max(maxX, x + 2 * hx);
    maxY = Math.max(maxY, y + s + hy);
  }
  const k = Math.min(54 / (maxX - minX), 54 / (maxY - minY));
  const s2 = s * k;
  const hx2 = s2 * 0.92;
  const hy2 = s2 * 0.53;
  minX = Infinity;
  minY = Infinity;
  maxX = -Infinity;
  maxY = -Infinity;
  for (const [c, row] of cells) {
    const x = (c - row) * hx2;
    const y = (c + row) * hy2;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y - hy2);
    maxX = Math.max(maxX, x + 2 * hx2);
    maxY = Math.max(maxY, y + s2 + hy2);
  }
  const ox = 40 - (minX + maxX) / 2;
  const oy = 40 - (minY + maxY) / 2;
  const halo = voxels(ox, oy, s2, cells, { t: "#fff", l: "#fff", r: "#fff" });
  const body = voxels(ox, oy, s2, cells, pal);
  return `<g transform="translate(40 40) scale(1.14) translate(-40 -40)">${halo}</g>${body}${extra}`;
}

const YEL = { t: "#FFE566", l: "#E6B800", r: "#F5C400" };
const WHT = { t: "#FFFFFF", l: "#D4D0CC", r: "#EDEAE6" };
const PNK = { t: "#FF8AD4", l: "#E056A8", r: "#F472B6" };

const INNER: Record<StickerId, string> = {
  gsmile: `
    ${white("M40 12a28 28 0 1 1 0 56a28 28 0 1 1 0-56")}
    <circle cx="40" cy="40" r="26" fill="#FFE14A" stroke="${INK}" stroke-width="3.2"/>
    <ellipse cx="31" cy="35" rx="4.2" ry="7.2" fill="#4EA3FF"/>
    <ellipse cx="49" cy="35" rx="4.2" ry="7.2" fill="#4EA3FF"/>
    <path d="M28 50c4.6 8 19.4 8 24 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
  gdaisy: `
    ${white("M40 10l7 16 17 2-13 12 4 17-15-9-15 9 4-17-13-12 17-2z")}
    <g fill="#FFF7EC" stroke="#6EC1FF" stroke-width="2.4" stroke-linejoin="round">
      <ellipse cx="40" cy="18" rx="7" ry="12"/>
      <ellipse cx="40" cy="62" rx="7" ry="12"/>
      <ellipse cx="18" cy="40" rx="12" ry="7"/>
      <ellipse cx="62" cy="40" rx="12" ry="7"/>
      <ellipse cx="23" cy="23" rx="8" ry="11" transform="rotate(-40 23 23)"/>
      <ellipse cx="57" cy="23" rx="8" ry="11" transform="rotate(40 57 23)"/>
      <ellipse cx="23" cy="57" rx="8" ry="11" transform="rotate(40 23 57)"/>
      <ellipse cx="57" cy="57" rx="8" ry="11" transform="rotate(-40 57 57)"/>
    </g>
    <circle cx="40" cy="40" r="12" fill="#FFE14A" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="36" cy="38" r="1.6" fill="${INK}"/>
    <circle cx="44" cy="38" r="1.6" fill="${INK}"/>
    <path d="M36 44c2.4 3.2 5.6 3.2 8 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  gvibes: `
    ${white("M40 8a32 32 0 1 1 0 64a32 32 0 1 1 0-64")}
    <circle cx="40" cy="40" r="30" fill="#C9B8FF" stroke="#8B6CFF" stroke-width="3"/>
    <circle cx="40" cy="40" r="18" fill="#FFE14A" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="34" cy="37" r="2.2" fill="${INK}"/>
    <circle cx="46" cy="37" r="2.2" fill="${INK}"/>
    <path d="M33 45c2.8 4.6 11.2 4.6 14 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <defs><path id="gv-arc" d="M40 14.2A25.8 25.8 0 1 1 39.99 14.2" fill="none"/></defs>
    <text fill="#5B3A9E" font-size="6.4" font-weight="800" font-family="${FONT}" letter-spacing="1.8">
      <textPath href="#gv-arc">GOOD VIBES · GOOD VIBES ·</textPath>
    </text>`,
  gkind: `
    ${white("M40 8a32 32 0 1 1 0 64a32 32 0 1 1 0-64")}
    <circle cx="40" cy="40" r="30" fill="#FFE14A" stroke="#E6B800" stroke-width="3"/>
    <path d="M40 26c3.4-6 12-5.4 14 2.4 1.8 7-14 16.6-14 16.6S24.2 35.4 26 28.4C28 20.6 36.6 20 40 26z" fill="#FF8AB5" stroke="${INK}" stroke-width="2"/>
    <circle cx="40" cy="34" r="7" fill="#FFE14A"/>
    <circle cx="37.4" cy="33" r="1.2" fill="${INK}"/>
    <circle cx="42.6" cy="33" r="1.2" fill="${INK}"/>
    <path d="M37.4 36.4c1.4 1.8 3.8 1.8 5.2 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    <defs><path id="gk-arc" d="M40 14.2A25.8 25.8 0 1 1 39.99 14.2" fill="none"/></defs>
    <text fill="#C45A16" font-size="6.6" font-weight="800" font-family="${FONT}" letter-spacing="2.2">
      <textPath href="#gk-arc">BE KIND · BE KIND · BE KIND ·</textPath>
    </text>`,
  gnice: `
    ${white(scallop(40, 40, 26, 16, 4.4))}
    <path d="${scallop(40, 40, 26, 16, 4.4)}" fill="#7DDEC8" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="40" cy="40" r="16" fill="#FFE14A"/>
    <text x="40" y="45" text-anchor="middle" fill="${INK}" font-size="11" font-weight="800" font-family="${FONT}">NICE</text>`,
  glol: `
    ${white("M10 24h60v32H10z")}
    <rect x="10" y="24" width="60" height="32" rx="10" fill="#FFF4B8" stroke="#FF8A1F" stroke-width="3.4"/>
    <text x="40" y="47" text-anchor="middle" fill="#FF8A1F" font-size="18" font-weight="800" font-family="${FONT}">LOL</text>
    <circle cx="40" cy="40.5" r="5.4" fill="#FFE14A" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="38.4" cy="39.4" r=".9" fill="${INK}"/>
    <circle cx="41.6" cy="39.4" r=".9" fill="${INK}"/>
    <path d="M38.2 42c1.1 1.5 2.5 1.5 3.6 0" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`,
  gyear: `
    ${white("M12 26h56v28H12z")}
    <rect x="12" y="26" width="56" height="28" rx="14" fill="#FF8AB5" stroke="${INK}" stroke-width="3.2"/>
    <text x="40" y="46.5" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" font-family="${FONT}">2027</text>`,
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
  pstar: voxelSticker(
    6.2,
    [
      [3, 0],
      [2, 1],
      [3, 1],
      [4, 1],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [5, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
      [4, 3],
      [5, 3],
      [6, 3],
      [2, 4],
      [3, 4],
      [4, 4],
      [1, 5],
      [3, 5],
      [5, 5],
      [0, 6],
      [3, 6],
      [6, 6],
    ],
    YEL,
    `<circle cx="36" cy="40" r="2.2" fill="#2A241C"/><circle cx="46" cy="40" r="2.2" fill="#2A241C"/><ellipse cx="36.6" cy="44" rx="2.4" ry="1.5" fill="#FF9AB5"/><ellipse cx="45.4" cy="44" rx="2.4" ry="1.5" fill="#FF9AB5"/>`,
  ),
  pcursor: voxelSticker(
    5.6,
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
      [0, 4],
      [1, 4],
      [2, 4],
      [0, 5],
      [1, 5],
      [0, 6],
      [2, 6],
      [3, 7],
    ],
    WHT,
  ),
  phand: voxelSticker(
    5.2,
    [
      [1, 0],
      [3, 0],
      [1, 1],
      [2, 1],
      [3, 1],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
      [4, 3],
      [0, 4],
      [1, 4],
      [2, 4],
      [3, 4],
      [0, 5],
      [1, 5],
      [2, 5],
      [1, 6],
      [2, 6],
      [1, 7],
    ],
    WHT,
  ),
  pyes: voxelSticker(
    5.4,
      [
        [1, 0],
        [2, 0],
        [3, 0],
        [4, 0],
        [5, 0],
        [6, 0],
        [0, 1],
        [1, 1],
        [2, 1],
        [3, 1],
        [4, 1],
        [5, 1],
        [6, 1],
        [7, 1],
        [0, 2],
        [1, 2],
        [2, 2],
        [3, 2],
        [4, 2],
        [5, 2],
        [6, 2],
        [7, 2],
        [1, 3],
        [2, 3],
        [3, 3],
        [4, 3],
        [5, 3],
        [6, 3],
        [3, 4],
        [4, 4],
        [4, 5],
      ],
      WHT,
      `<g fill="${INK}">
      <rect x="24" y="30" width="3.2" height="12" rx="0.4"/>
      <rect x="24" y="30" width="8" height="3.2" rx="0.4"/>
      <rect x="24" y="36" width="6.4" height="3.2" rx="0.4"/>
      <rect x="35" y="30" width="3.2" height="12" rx="0.4"/>
      <rect x="42" y="30" width="8" height="3.2" rx="0.4"/>
      <rect x="44.4" y="30" width="3.2" height="12" rx="0.4"/>
      <rect x="42" y="38.8" width="8" height="3.2" rx="0.4"/>
    </g>`,
  ) ,
  pcoin: voxelSticker(
    5.6,
    [
      [2, 0],
      [3, 0],
      [4, 0],
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [5, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [5, 2],
      [6, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
      [4, 3],
      [5, 3],
      [6, 3],
      [1, 4],
      [2, 4],
      [3, 4],
      [4, 4],
      [5, 4],
      [2, 5],
      [3, 5],
      [4, 5],
    ],
    WHT,
    `<text x="40" y="48" text-anchor="middle" fill="${INK}" font-size="16" font-weight="800" font-family="${FONT}">$</text>`,
  ),
  parrow: voxelSticker(
    5.4,
    [
      [4, 0],
      [5, 0],
      [3, 1],
      [4, 1],
      [5, 1],
      [6, 1],
      [2, 2],
      [3, 2],
      [4, 2],
      [5, 2],
      [1, 3],
      [2, 3],
      [3, 3],
      [4, 3],
      [0, 4],
      [1, 4],
      [2, 4],
      [3, 4],
      [1, 5],
      [2, 5],
      [2, 6],
      [3, 6],
      [3, 7],
      [4, 7],
    ],
    PNK,
  ),
  kface: `
    ${white("M40 12a28 28 0 1 1 0 56a28 28 0 1 1 0-56")}
    <circle cx="40" cy="42" r="24" fill="#FFE08A" stroke="#E8C45A" stroke-width="2.4"/>
    <circle cx="31" cy="40" r="2.6" fill="#2A241C"/>
    <circle cx="49" cy="40" r="2.6" fill="#2A241C"/>
    <circle cx="32.2" cy="39" r="0.8" fill="#fff"/>
    <circle cx="50.2" cy="39" r="0.8" fill="#fff"/>
    <path d="M31 50c4.6 5.4 13.4 5.4 18 0" fill="none" stroke="#2A241C" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="24" cy="47" rx="4.4" ry="2.6" fill="#FF9AAB"/>
    <ellipse cx="56" cy="47" rx="4.4" ry="2.6" fill="#FF9AAB"/>`,
  kstar: `
    ${white("M40 10l7.2 18.4H67L51.6 40l6 18.8L40 47.6 22.4 58.8l6-18.8L13 28.4h19.8z")}
    <path d="M40 14l6.4 16.4H64L50.4 41l5.2 16.6L40 47.2 24.4 57.6l5.2-16.6L16 30.4h17.6z" fill="#FFD24A" stroke="#E0A800" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="35" cy="34" r="1.7" fill="#2A241C"/>
    <circle cx="45" cy="34" r="1.7" fill="#2A241C"/>
    <path d="M35 40c2.6 3.2 7.4 3.2 10 0" fill="none" stroke="#2A241C" stroke-width="1.8" stroke-linecap="round"/>`,
  kheart: `
    ${white("M40 62S14 44 14 28C14 18.6 21.4 12 30 12c5.4 0 8.4 2.6 10 6 1.6-3.4 4.6-6 10-6 8.6 0 16 6.6 16 16 0 16-26 34-26 34z")}
    <path d="M40 58S18 42 18 28.5C18 20.6 24.2 15 31 15c4.4 0 7 2.2 9 5 2-2.8 4.6-5 9-5 6.8 0 13 5.6 13 13.5C62 42 40 58 40 58z" fill="#FF6B8A" stroke="#E24B6A" stroke-width="2.2"/>
    <ellipse cx="30" cy="28" rx="5" ry="3.2" fill="#FFB3C4" opacity=".7"/>`,
  kcloud: `
    ${white("M22 52h30c7 0 12-5.2 12-11.2S58 30 52 29c-.8-8-7.4-14-15.6-14-6.2 0-11.6 3.6-14.2 8.8C20.4 22.4 18 22 16 22 9 22 4 27.4 4 34.2 4 43.4 12 52 22 52z")}
    <path d="M22 50h28c6.4 0 11-4.8 11-10.2S56.2 30 51 29.2C50.4 22.2 44.4 17 37.2 17c-5.6 0-10.4 3.2-12.6 8C23 23.6 20.8 23 18.8 23 12.6 23 8 27.4 8 33.6 8 42 14.8 50 22 50z" fill="#F4F7FF" stroke="#B8C4E8" stroke-width="2.2"/>
    <circle cx="32" cy="36" r="1.8" fill="#2A241C"/>
    <circle cx="44" cy="36" r="1.8" fill="#2A241C"/>
    <path d="M33 42c2.8 3.2 7.2 3.2 10 0" fill="none" stroke="#2A241C" stroke-width="1.8" stroke-linecap="round"/>`,
  kberry: `
    ${white("M40 12c7 9 22 12 22 28 0 12-9.4 20-22 20S18 52 18 40C18 24 33 21 40 12z")}
    <path d="M40 16c6.4 8.4 20 10.6 20 26 0 11-8.6 18-20 18S20 53 20 42C20 26.6 33.6 24.4 40 16z" fill="#E85D4C" stroke="#C44536" stroke-width="2.2"/>
    <path d="M40 16c4.4 3.2 11 4.4 16 4.4-4.4 2.2-10 2.2-16 0-6 2.2-11.6 2.2-16 0 5 0 11.6-1.2 16-4.4z" fill="#3F8F5C" stroke="#2F6F46" stroke-width="1.6"/>
    <circle cx="32" cy="36" r="1.6" fill="#F7D2C8"/>
    <circle cx="46" cy="34" r="1.6" fill="#F7D2C8"/>
    <circle cx="38" cy="46" r="1.6" fill="#F7D2C8"/>
    <circle cx="48" cy="44" r="1.6" fill="#F7D2C8"/>`,
  kmoon: `
    ${white("M44 12a26 26 0 1 0 10 48A26 26 0 0 1 44 12z")}
    <path d="M46 14a24 24 0 1 0 8 44A22 22 0 0 1 46 14z" fill="#FFE08A" stroke="#E8C45A" stroke-width="2.2"/>
    <circle cx="38" cy="36" r="2" fill="#2A241C"/>
    <path d="M36 44c2.4 3 6.4 3 8.8 0" fill="none" stroke="#2A241C" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="32" cy="42" rx="3.2" ry="2" fill="#FF9AAB"/>`,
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
  const radius = 12;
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
    ctx.shadowColor = "rgba(20, 16, 12, 0.26)";
    ctx.shadowBlur = size * 0.16;
    ctx.shadowOffsetY = size * 0.07;
    ctx.drawImage(sheet, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

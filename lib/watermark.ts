import { siteHost } from "./site";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawMarkIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  check: string,
) {
  const s = size / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  roundRect(ctx, 2.2, 2.2, 12.2, 12.2, 3);
  ctx.stroke();
  roundRect(ctx, 17.6, 2.2, 12.2, 12.2, 3);
  ctx.stroke();
  roundRect(ctx, 2.2, 17.6, 12.2, 12.2, 3);
  ctx.stroke();
  roundRect(ctx, 17.6, 17.6, 12.2, 12.2, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20.4, 24.05);
  ctx.lineTo(22.55, 26.2);
  ctx.lineTo(26.9, 21.5);
  ctx.strokeStyle = check;
  ctx.lineWidth = 1.85;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export function drawWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  ink: "dark" | "light",
) {
  const host = siteHost();
  const light = ink === "light";
  const fg = light ? "rgba(255,255,255,0.72)" : "rgba(28,25,22,0.48)";
  const check = light ? "rgba(20,16,12,0.55)" : "rgba(255,255,255,0.92)";
  const mark = Math.max(15, Math.round(Math.min(width, height) * 0.026));
  const font = Math.max(11, Math.round(Math.min(width, height) * 0.015));
  const y = height - Math.max(22, height * 0.024);
  ctx.save();
  ctx.font = `500 ${font}px Inter, ui-sans-serif, sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const textW = ctx.measureText(host).width;
  const gap = mark * 0.38;
  const total = mark + gap + textW;
  const x = (width - total) / 2;
  const halo = light ? "rgba(20,16,12,0.28)" : "rgba(255,255,255,0.55)";
  ctx.strokeStyle = halo;
  ctx.lineWidth = Math.max(2, font * 0.22);
  ctx.lineJoin = "round";
  ctx.strokeText(host, x + mark + gap, y);
  drawMarkIcon(ctx, x, y - mark / 2, mark, fg, check);
  ctx.fillStyle = fg;
  ctx.fillText(host, x + mark + gap, y);
  ctx.restore();
}

export const WATERMARK_HOST = siteHost();

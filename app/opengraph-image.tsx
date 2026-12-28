import { ImageResponse } from "next/og";
import { OG_SIZE, SiteOg, ogFonts } from "@/lib/og-image";

export const alt = "Bingo 2027";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const fonts = await ogFonts();
  return new ImageResponse(<SiteOg />, { ...OG_SIZE, fonts });
}

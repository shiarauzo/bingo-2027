import { ImageResponse } from "next/og";
import { OG_SIZE, SiteOg, ogFonts } from "@/lib/og-image";

export async function GET() {
  const fonts = await ogFonts();
  return new ImageResponse(<SiteOg />, { ...OG_SIZE, fonts });
}

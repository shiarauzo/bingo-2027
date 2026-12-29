import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { loadBoard } from "@/lib/boards";
import { BoardOg, OG_SIZE, SiteOg, ogFonts } from "@/lib/og-image";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();
  const { id } = await params;
  const board = await loadBoard(id);
  const fonts = await ogFonts();
  return new ImageResponse(
    board ? <BoardOg board={board} id={id} /> : <SiteOg />,
    { ...OG_SIZE, fonts },
  );
}

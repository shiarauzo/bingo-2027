import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BingoApp } from "@/components/bingo-app";
import { loadBoard } from "@/lib/boards";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const board = await loadBoard(id);
  if (!board) return { title: "Bingo 2027" };
  return {
    title: board.title,
    openGraph: {
      title: board.title,
      url: `${SITE}/b/${id}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: board.title,
    },
  };
}

export default async function SharedBoardPage({ params }: Props) {
  await connection();
  const { id } = await params;
  const board = await loadBoard(id);
  if (!board) notFound();
  return <BingoApp shared={board} />;
}

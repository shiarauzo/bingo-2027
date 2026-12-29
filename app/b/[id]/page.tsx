import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BingoApp } from "@/components/bingo-app";
import { loadBoard } from "@/lib/boards";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const board = await loadBoard(id);
  if (!board) return { title: "Bingo 2027" };
  const label = board.name ? `${board.title}, ${board.name}` : board.title;
  const page = `${SITE_URL}/b/${id}`;
  return {
    title: board.title,
    description: label,
    alternates: { canonical: page },
    openGraph: {
      title: board.title,
      description: label,
      url: page,
      type: "website",
      images: [
        {
          url: `${page}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: board.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: board.title,
      description: label,
      images: [`${page}/twitter-image`],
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

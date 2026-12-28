import { loadBoard, saveBoard } from "@/lib/boards";
import { sanitizeBoard } from "@/lib/board";
import { publicOrigin } from "@/lib/site";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad" }, { status: 400 });
  }
  const board = sanitizeBoard(body);
  if (!board) return Response.json({ error: "bad" }, { status: 400 });
  const id = await saveBoard(board);
  const url = `${publicOrigin(request.url)}/b/${id}`;
  return Response.json({ id, url });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const board = await loadBoard(id);
  if (!board) return Response.json({ error: "missing" }, { status: 404 });
  return Response.json({ id, board });
}

import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { packBoard, sanitizeBoard, type BoardState } from "./board";
import { isShortId, makeShortId } from "./short-id";

const PREFIX = "boards";

function blobPath(id: string) {
  return `${PREFIX}/${id}.json`;
}

function localDir() {
  return path.join(process.cwd(), ".data", PREFIX);
}

function localFile(id: string) {
  return path.join(localDir(), `${id}.json`);
}

function hasBlobStore() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function exists(id: string): Promise<boolean> {
  if (hasBlobStore()) {
    try {
      const result = await get(blobPath(id), { access: "private" });
      return result?.statusCode === 200;
    } catch {
      return false;
    }
  }
  try {
    await readFile(localFile(id));
    return true;
  } catch {
    return false;
  }
}

export async function saveBoard(board: BoardState): Promise<string> {
  const packed = packBoard(board);
  const body = JSON.stringify(packed);
  for (let i = 0; i < 8; i++) {
    const id = makeShortId();
    if (await exists(id)) continue;
    try {
      if (hasBlobStore()) {
        await put(blobPath(id), body, {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: false,
          contentType: "application/json",
        });
      } else {
        await mkdir(localDir(), { recursive: true });
        await writeFile(localFile(id), body, { flag: "wx" });
      }
      return id;
    } catch {
      continue;
    }
  }
  throw new Error("Could not allocate a short id");
}

export async function loadBoard(id: string): Promise<BoardState | null> {
  if (!isShortId(id)) return null;
  if (hasBlobStore()) {
    try {
      const result = await get(blobPath(id), { access: "private" });
      if (result?.statusCode !== 200) return null;
      const text = await new Response(result.stream).text();
      return sanitizeBoard(JSON.parse(text));
    } catch {
      return null;
    }
  }
  try {
    const text = await readFile(localFile(id), "utf8");
    return sanitizeBoard(JSON.parse(text));
  } catch {
    return null;
  }
}

export type TitleParts = {
  lead: string;
  year: string;
  tail: string;
  yearAt: "start" | "mid" | "end" | "none";
};

export type TitlePiece =
  | { kind: "lead"; text: string }
  | { kind: "year"; text: string }
  | { kind: "tail"; text: string };

export function splitTitle(title: string): TitleParts {
  const raw = title.trim();
  const match = raw.match(/^(.*?)(\b\d{4}\b)(.*)$/);
  if (!match) {
    return { lead: "", year: "", tail: raw, yearAt: "none" };
  }
  let lead = match[1].trim();
  const year = match[2];
  let tail = match[3].trim();
  const yearAt: TitleParts["yearAt"] = lead ? (tail ? "mid" : "end") : "start";
  if (yearAt === "end" && lead.includes(" ")) {
    const words = lead.split(/\s+/);
    lead = words[0] ?? "";
    tail = words.slice(1).join(" ");
  }
  return { lead, year, tail, yearAt };
}

export function titlePieces(title: string): TitlePiece[] {
  const { lead, year, tail, yearAt } = splitTitle(title);
  const pieces: TitlePiece[] = [];
  const push = (kind: TitlePiece["kind"], text: string) => {
    if (text) pieces.push({ kind, text });
  };
  if (yearAt === "end") {
    push("lead", lead);
    push("tail", tail);
    push("year", year);
    return pieces;
  }
  if (yearAt === "start") {
    push("year", year);
    push("tail", tail);
    return pieces;
  }
  if (yearAt === "mid") {
    push("lead", lead);
    push("year", year);
    push("tail", tail);
    return pieces;
  }
  push("tail", tail || title.trim());
  return pieces;
}

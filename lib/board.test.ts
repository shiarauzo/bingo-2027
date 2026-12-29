import { describe, expect, it } from "vitest";
import {
  CENTER_INDEX,
  CELL_COUNT,
  MAX_CHARS_4,
  MAX_CHARS_5,
  allLines,
  completedLines,
  defaultBoard,
  emptyCount,
  filledCount,
  fillEmptyCells,
  markedCount,
  maxChars,
  normalizeCell,
  pushHistory,
  rerollUnlockedCells,
  resizeGrid,
  sanitizeBoard,
  sanitizeFont,
  shuffleOneCell,
  snapshotBoard,
} from "./board";
import { GOALS_EN, GOALS_ES, uniqueGoalCount } from "./goals";
import { detectLocale, defaultTitle, isDefaultTitle } from "./i18n";
import { tweetIntent, whatsappIntent } from "./share-intent";
import { isShortId, makeShortId } from "./short-id";
import { splitTitle, titlePieces } from "./title";
import { FONTS, THEMES, contrastRatio, markTextOn } from "./themes";
import {
  FLUIDS,
  accentForBackground,
  pickerItems,
  resolvedAccent,
  sanitizeBackground,
} from "./backgrounds";
import { KOFI_URL } from "./kofi";
import { fitText, wrapLines } from "./fit-text";
import {
  CRITTER_IDS,
  critterFor,
  critterFromName,
  critterPixels,
  sanitizeCritter,
} from "./critters";
import {
  decodeBoard,
  encodeBoard,
  hashForBoard,
  boardFromHash,
  readShareHash,
  readShareLocation,
  readShareSearch,
  shareUrl,
} from "./share";

function rngFrom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe("goals", () => {
  it("has at least 150 unique ideas in Spanish and English", () => {
    expect(uniqueGoalCount("es")).toBeGreaterThanOrEqual(150);
    expect(uniqueGoalCount("en")).toBeGreaterThanOrEqual(150);
    expect(GOALS_EN).toHaveLength(GOALS_ES.length);
  });

  it("fills from the English pool when asked", () => {
    const board = defaultBoard();
    const { cells } = fillEmptyCells(
      board.cells,
      board.locked,
      rngFrom(3),
      GOALS_EN,
    );
    expect(GOALS_EN).toContain(cells[0]);
    expect(GOALS_ES).not.toContain(cells[0]);
  });
});

describe("locale", () => {
  it("treats es* as Spanish and everything else as English", () => {
    expect(detectLocale("es-PE")).toBe("es");
    expect(detectLocale("es")).toBe("es");
    expect(detectLocale("en-US")).toBe("en");
    expect(detectLocale("fr-FR")).toBe("en");
  });

  it("knows the default titles in both languages", () => {
    expect(isDefaultTitle("Mi Bingo 2027")).toBe(true);
    expect(isDefaultTitle("My 2027 Bingo")).toBe(true);
    expect(isDefaultTitle("Metas de Vale")).toBe(false);
    expect(defaultTitle("en")).toBe("My 2027 Bingo");
    expect(defaultTitle("es")).toBe("Mi Bingo 2027");
  });

  it("splits 2027 out of the default titles", () => {
    expect(splitTitle("My 2027 Bingo")).toEqual({
      lead: "My",
      year: "2027",
      tail: "Bingo",
      yearAt: "mid",
    });
    expect(titlePieces("Mi Bingo 2027").map((p) => p.kind)).toEqual([
      "lead",
      "tail",
      "year",
    ]);
    expect(titlePieces("Metas de Vale").map((p) => p.text)).toEqual([
      "Metas de Vale",
    ]);
  });
});

describe("short share", () => {
  it("makes a 7-character id without ambiguous letters", () => {
    const id = makeShortId();
    expect(isShortId(id)).toBe(true);
    expect(id).toHaveLength(7);
    expect(isShortId("tooshort")).toBe(false);
    expect(isShortId("ABCDEFG")).toBe(false);
  });

  it("puts only the short url in X and WhatsApp intents", () => {
    const url = "https://bingo-2027-seven.vercel.app/b/ab3dk2p";
    const tweet = tweetIntent(url);
    const wa = whatsappIntent(url);
    expect(tweet).toBe(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(url)}`,
    );
    expect(wa).toBe(`https://wa.me/?text=${encodeURIComponent(url)}`);
    expect(tweet).not.toContain("Bingo");
    expect(wa).not.toContain("%20");
    expect(decodeURIComponent(tweet.split("text=")[1] ?? "")).toBe(url);
    expect(decodeURIComponent(wa.split("text=")[1] ?? "")).toBe(url);
  });
});

describe("fillEmptyCells", () => {
  it("fills only empty cells, skips center, no duplicates", () => {
    const board = defaultBoard();
    board.cells[0] = "Correr 10K";
    board.locked[1] = true;
    const { cells, filled } = fillEmptyCells(
      board.cells,
      board.locked,
      rngFrom(42),
    );

    expect(cells[CENTER_INDEX]).toBe("");
    expect(cells[0]).toBe("Correr 10K");
    expect(cells[1]).toBe("");
    expect(filled).toBe(22);

    const texts = cells
      .map((c, i) => (i === CENTER_INDEX ? null : c))
      .filter((c): c is string => Boolean(c));
    expect(new Set(texts).size).toBe(texts.length);
    expect(emptyCount(cells)).toBe(1);
  });
});

describe("rerollUnlockedCells", () => {
  it("keeps locked cells and the free center", () => {
    const board = defaultBoard();
    board.cells[0] = "Leer 12 libros";
    board.locked[0] = true;
    const { cells } = rerollUnlockedCells(
      board.cells,
      board.locked,
      rngFrom(7),
    );
    expect(cells[0]).toBe("Leer 12 libros");
    expect(cells[CENTER_INDEX]).toBe("");
    expect(cells.filter((c) => c).length).toBe(24);
  });
});

describe("shuffleOneCell", () => {
  it("changes one cell without duplicating or touching center", () => {
    const filled = fillEmptyCells(
      defaultBoard().cells,
      defaultBoard().locked,
      rngFrom(3),
    ).cells;
    const next = shuffleOneCell(filled, 0, rngFrom(99));
    expect(next[CENTER_INDEX]).toBe("");
    expect(next[0]).not.toBe(filled[0]);
    const texts = next.filter((c, i) => i !== CENTER_INDEX && c);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe("bingo lines", () => {
  it("counts a full row including the free center", () => {
    const done = Array.from({ length: CELL_COUNT }, () => false);
    done[CENTER_INDEX] = true;
    done[10] = true;
    done[11] = true;
    done[13] = true;
    done[14] = true;
    const lines = completedLines(done);
    expect(lines.some((l) => l.kind === "row" && l.index === 2)).toBe(true);
  });
});

describe("share round-trip", () => {
  it("encodes and restores board state", () => {
    const board = defaultBoard();
    board.title = "Metas de Vale";
    board.name = "@vale";
    board.cells[0] = "Aprender a hacer pan";
    board.done[0] = true;
    board.locked[3] = true;
    board.theme = "noche";
    board.font = "grotesk";
    board.background = { kind: "fluid", id: "aurora" };
    const restored = decodeBoard(encodeBoard(board));
    expect(restored).toMatchObject({
      title: "Metas de Vale",
      name: "@vale",
      theme: "noche",
      font: "grotesk",
      background: { kind: "fluid", id: "aurora" },
    });
    expect(restored?.cells[0]).toBe("Aprender a hacer pan");
    expect(restored?.done[0]).toBe(true);
    expect(restored?.locked[3]).toBe(true);
    expect(restored?.cells[CENTER_INDEX]).toBe("");
    expect(restored?.done[CENTER_INDEX]).toBe(true);
    expect(restored?.critter).toBe(critterFromName("@vale"));
  });

  it("keeps a rerolled critter in the share payload", () => {
    const board = defaultBoard();
    board.name = "@vale";
    const hashed = critterFromName("@vale");
    const other = CRITTER_IDS.find((id) => id !== hashed)!;
    board.critter = other;
    const restored = decodeBoard(encodeBoard(board));
    expect(restored?.critter).toBe(other);
  });

  it("survives the URL hash", () => {
    const board = defaultBoard();
    board.cells[4] = "Hacer karaoke";
    const hash = hashForBoard(board);
    expect(boardFromHash(hash)?.cells[4]).toBe("Hacer karaoke");
  });

  it("builds share links from the page origin", () => {
    const board = defaultBoard();
    const url = shareUrl(board, "https://bingo-2027-seven.vercel.app");
    expect(url.startsWith("https://bingo-2027-seven.vercel.app#b=")).toBe(true);
    expect(url).not.toContain("bingo-2027.vercel.app");
    expect(url).not.toContain("/crear");
  });

  it("opens a shared board from the query string", () => {
    const board = defaultBoard();
    board.cells[3] = "Bailar salsa";
    const encoded = encodeBoard(board);
    const fromQuery = readShareSearch(`?b=${encoded}`);
    expect(fromQuery.kind).toBe("board");
    if (fromQuery.kind === "board") {
      expect(fromQuery.board.cells[3]).toBe("Bailar salsa");
    }
    const fromLocation = readShareLocation({
      hash: "",
      search: `?b=${encoded}`,
    });
    expect(fromLocation.kind).toBe("board");
  });

  it("lets a hash win over a query payload", () => {
    const hashed = defaultBoard();
    hashed.cells[1] = "Del hash";
    const queried = defaultBoard();
    queried.cells[1] = "Del query";
    const read = readShareLocation({
      hash: hashForBoard(hashed),
      search: `?b=${encodeBoard(queried)}`,
    });
    expect(read.kind).toBe("board");
    if (read.kind === "board") expect(read.board.cells[1]).toBe("Del hash");
  });

  it("round-trips a custom fluid background", () => {
    const board = defaultBoard();
    board.background = {
      kind: "fluid",
      id: "custom",
      colors: ["#FF6B4A", "#4DE0FF", "#7A5CFF"],
    };
    const restored = decodeBoard(encodeBoard(board));
    expect(restored?.background).toEqual(board.background);
  });
});

describe("new board defaults", () => {
  it("starts on Rosa fluid and Bricolage Grotesque", () => {
    const board = defaultBoard();
    expect(board.font).toBe("bricolage");
    expect(board.background).toEqual({ kind: "fluid", id: "rosa" });
  });
});

describe("sanitizeBoard", () => {
  it("rejects garbage and keeps center free", () => {
    expect(sanitizeBoard(null)).toBeNull();
    const board = sanitizeBoard({
      title: "x".repeat(80),
      cells: { 12: "no" },
    });
    expect(board?.cells[CENTER_INDEX]).toBe("");
    expect(board?.done[CENTER_INDEX]).toBe(true);
  });

  it("ships only sans and mono typefaces", () => {
    expect(FONTS.every((font) => !/serif|newsreader|times|georgia/i.test(`${font.family} ${font.id}`))).toBe(true);
    expect(FONTS.map((font) => font.id)).toEqual([
      "bricolage",
      "clara",
      "jakarta",
      "grotesk",
      "mono",
    ]);
    expect(FONTS[0]?.family).toMatch(/grotesque/i);
  });

  it("maps old serif presets onto sans fonts", () => {
    expect(sanitizeFont("editorial")).toBe("clara");
    expect(sanitizeFont("limpia")).toBe("clara");
    expect(sanitizeFont("poster")).toBe("grotesk");
    expect(sanitizeFont("maquina")).toBe("mono");
    expect(sanitizeFont("clara")).toBe("clara");
    expect(sanitizeBoard({ font: "editorial" })?.font).toBe("clara");
  });
});

describe("progress counts", () => {
  it("counts filled and marked cells without the center", () => {
    const board = defaultBoard();
    board.cells[0] = "Correr";
    board.cells[1] = "Leer";
    board.done[0] = true;
    expect(filledCount(board.cells)).toBe(2);
    expect(markedCount(board.done)).toBe(1);
  });
});

describe("undo history", () => {
  it("restores the previous snapshot", () => {
    const board = defaultBoard();
    board.cells[0] = "Antes";
    const history = pushHistory([], snapshotBoard(board));
    board.cells[0] = "Después";
    const past = history[0];
    expect(past.cells[0]).toBe("Antes");
    expect(board.cells[0]).toBe("Después");
  });
});

describe("adaptive accents", () => {
  it("picks a cool indigo for Aurora and electric violet for Midnight", () => {
    const aurora = accentForBackground({ kind: "fluid", id: "aurora" });
    const midnight = accentForBackground({ kind: "fluid", id: "midnight" });
    const ocean = accentForBackground({ kind: "fluid", id: "ocean" });
    const sunset = accentForBackground({ kind: "fluid", id: "sunset" });
    const peach = accentForBackground({ kind: "fluid", id: "peach" });
    const rosa = accentForBackground({ kind: "fluid", id: "rosa" });
    const celeste = accentForBackground({ kind: "fluid", id: "celeste" });
    const lavanda = accentForBackground({ kind: "fluid", id: "lavanda" });
    const durazno = accentForBackground({ kind: "fluid", id: "durazno" });
    const crema = accentForBackground({ kind: "solid", id: "crema" });
    expect(aurora.free.toLowerCase()).not.toBe("#c45c26");
    expect(aurora.free.toLowerCase()).toBe("#3d4a72");
    expect(midnight.free.toLowerCase()).toBe("#6d4dff");
    expect(ocean.free.toLowerCase()).toBe("#0e7a86");
    expect(sunset.free.toLowerCase()).toBe("#d46a4a");
    expect(peach.free.toLowerCase()).toBe("#d46a4a");
    expect(rosa.free.toLowerCase()).toBe("#e07a9a");
    expect(celeste.free.toLowerCase()).toBe("#5b7fcb");
    expect(lavanda.free.toLowerCase()).toBe("#8a6aa8");
    expect(durazno.free.toLowerCase()).toBe("#d4785a");
    expect(crema.free.toLowerCase()).toBe("#1c1916");
    expect(FLUIDS.slice(0, 4).map((item) => item.id)).toEqual([
      "rosa",
      "celeste",
      "lavanda",
      "durazno",
    ]);
  });

  it("keeps the theme accent only when the user locked it", () => {
    const theme = {
      free: "#C45C26",
      freeText: "#FFFBF4",
      accent: "#C45C26",
    };
    const auto = resolvedAccent({ kind: "fluid", id: "aurora" }, false, theme);
    const locked = resolvedAccent({ kind: "fluid", id: "aurora" }, true, theme);
    expect(auto.free.toLowerCase()).toBe("#3d4a72");
    expect(locked.free).toBe("#C45C26");
  });

  it("round-trips an explicit accent lock in the share payload", () => {
    const board = defaultBoard();
    board.background = { kind: "fluid", id: "aurora" };
    board.accentLocked = true;
    const restored = decodeBoard(encodeBoard(board));
    expect(restored?.accentLocked).toBe(true);
    const unlocked = defaultBoard();
    expect(decodeBoard(encodeBoard(unlocked))?.accentLocked).toBe(false);
  });
});

describe("grid size", () => {
  it("keeps 4×4 without a free center and 5×5 with one", () => {
    const four = resizeGrid(defaultBoard(), 4);
    expect(four.grid).toBe(4);
    expect(four.cells).toHaveLength(16);
    expect(four.done.every((flag) => flag === false)).toBe(true);
    expect(four.cells.every((cell) => cell === "")).toBe(true);

    const five = defaultBoard();
    expect(five.grid).toBe(5);
    expect(five.cells).toHaveLength(CELL_COUNT);
    expect(five.done[CENTER_INDEX]).toBe(true);
    expect(five.cells[CENTER_INDEX]).toBe("");
  });

  it("preserves written goals when switching sizes", () => {
    const board = defaultBoard();
    board.cells[0] = "Correr 10K";
    board.cells[1] = "Leer";
    board.cells[13] = "Viajar";
    board.done[0] = true;
    board.locked[1] = true;
    const four = resizeGrid(board, 4);
    expect(four.cells[0]).toBe("Correr 10K");
    expect(four.cells[1]).toBe("Leer");
    expect(four.cells[12]).toBe("Viajar");
    expect(four.done[0]).toBe(true);
    expect(four.locked[1]).toBe(true);
    const back = resizeGrid(four, 5);
    expect(back.cells[0]).toBe("Correr 10K");
    expect(back.cells[1]).toBe("Leer");
    expect(back.cells[13]).toBe("Viajar");
    expect(back.cells[CENTER_INDEX]).toBe("");
    expect(back.done[CENTER_INDEX]).toBe(true);
  });

  it("fills, counts, and scores bingo on 4×4", () => {
    const four = resizeGrid(defaultBoard(), 4);
    const { cells, filled } = fillEmptyCells(four.cells, four.locked, rngFrom(11));
    expect(filled).toBe(16);
    expect(cells).toHaveLength(16);
    expect(filledCount(cells)).toBe(16);
    expect(emptyCount(cells)).toBe(0);

    const done = Array.from({ length: 16 }, () => false);
    done[0] = done[5] = done[10] = done[15] = true;
    const lines = completedLines(done);
    expect(lines.some((line) => line.kind === "diag" && line.index === 0)).toBe(
      true,
    );
    expect(allLines(4)).toHaveLength(10);
  });

  it("round-trips 4×4 through a share link without breaking old 5×5 links", () => {
    const four = resizeGrid(defaultBoard(), 4);
    four.cells[2] = "Un concierto";
    four.done[2] = true;
    const restored = decodeBoard(encodeBoard(four));
    expect(restored?.grid).toBe(4);
    expect(restored?.cells).toHaveLength(16);
    expect(restored?.cells[2]).toBe("Un concierto");
    expect(restored?.done[2]).toBe(true);

    const five = defaultBoard();
    five.cells[4] = "Hacer karaoke";
    const old = decodeBoard(encodeBoard(five));
    expect(old?.grid).toBe(5);
    expect(old?.cells).toHaveLength(25);
    expect(old?.cells[4]).toBe("Hacer karaoke");
    expect(old?.cells[CENTER_INDEX]).toBe("");
  });
});

describe("cell limits", () => {
  it("caps 5×5 at 42 and 4×4 at 54", () => {
    expect(maxChars(5)).toBe(MAX_CHARS_5);
    expect(maxChars(4)).toBe(MAX_CHARS_4);
    expect(MAX_CHARS_5).toBe(42);
    expect(MAX_CHARS_4).toBe(54);
    expect(normalizeCell("x".repeat(80), maxChars(5))).toHaveLength(42);
    expect(normalizeCell("x".repeat(80), maxChars(4))).toHaveLength(54);
    const five = sanitizeBoard({
      cells: Array.from({ length: 25 }, () => "x".repeat(80)),
    });
    expect(five?.cells[0]).toHaveLength(42);
    const four = sanitizeBoard({
      grid: 4,
      cells: Array.from({ length: 16 }, () => "x".repeat(80)),
    });
    expect(four?.cells[0]).toHaveLength(54);
  });
});

describe("backgrounds", () => {
  it("keeps Obsidian, Carbon and Sunset in the picker", () => {
    expect(FLUIDS.map((item) => item.id)).toEqual(
      expect.arrayContaining([
        "obsidian",
        "carbon",
        "navy",
        "solar",
        "radiant",
        "emerald",
        "sunset",
      ]),
    );
    expect(FLUIDS.find((item) => item.id === "obsidian")?.ink).toBe("light");
    expect(FLUIDS.find((item) => item.id === "carbon")?.group).toBe("dark");
    expect(FLUIDS.find((item) => item.id === "sunset")?.group).toBe("vivid");
    const keys = pickerItems().map((item) => `${item.kind}:${item.id}`);
    expect(keys).toEqual(
      expect.arrayContaining([
        "fluid:sunset",
        "gradient:atardecer",
        "gradient:rosa-fija",
        "fluid:rosa",
      ]),
    );
  });

  it("applies sunset and rosa gradients and drops blur from old links", () => {
    expect(sanitizeBackground({ kind: "fluid", id: "sunset" })).toEqual({
      kind: "fluid",
      id: "sunset",
    });
    expect(sanitizeBackground({ kind: "gradient", id: "rosa-fija" })).toEqual({
      kind: "gradient",
      id: "rosa-fija",
    });
    expect(sanitizeBackground({ kind: "gradient", id: "atardecer" })).toEqual({
      kind: "gradient",
      id: "atardecer",
    });
    const board = defaultBoard();
    board.background = { kind: "gradient", id: "atardecer", blur: 12 };
    const restored = decodeBoard(encodeBoard(board));
    expect(restored?.background).toEqual({
      kind: "gradient",
      id: "atardecer",
    });
    expect(
      sanitizeBackground({ kind: "fluid", id: "carbon", blur: 99 }),
    ).toEqual({
      kind: "fluid",
      id: "carbon",
    });
  });
});

describe("board colors", () => {
  it("paints marked cells the same color as the swatch", () => {
    expect(THEMES).toHaveLength(6);
    for (const theme of THEMES) {
      expect(theme.done).toBe(theme.swatch);
      expect(theme.doneText).toBe(markTextOn(theme.swatch));
      expect(
        contrastRatio(theme.done, theme.doneText),
      ).toBeGreaterThanOrEqual(4.5);
    }
    expect(THEMES[0]?.swatch).toBe("#1A1A1A");
    expect(THEMES[1]?.swatch.toLowerCase()).not.toBe("#e0c36a");
    expect(THEMES[3]?.swatch).toBe("#FF4D9D");
    expect(THEMES[3]?.done).toBe("#FF4D9D");
  });
});

describe("pixel critters", () => {
  it("picks the same animal for the same handle", () => {
    expect(critterFromName("@shiara")).toBe(critterFromName(" @Shiara "));
    expect(critterFor("", undefined)).toBeNull();
    expect(sanitizeCritter("dragon")).toBeUndefined();
    expect(sanitizeCritter("fox")).toBe("fox");
  });

  it("draws every sprite on the 16 grid", () => {
    for (const id of CRITTER_IDS) {
      const pixels = critterPixels(id);
      expect(pixels.length).toBeGreaterThan(8);
      expect(pixels.every((p) => p.x >= 0 && p.x < 16 && p.y >= 0 && p.y < 16)).toBe(
        true,
      );
    }
  });

  it("centers each sprite in the 16 frame", () => {
    for (const id of CRITTER_IDS) {
      const pixels = critterPixels(id);
      const xs = pixels.map((p) => p.x);
      const ys = pixels.map((p) => p.y);
      const padLeft = Math.min(...xs);
      const padRight = 15 - Math.max(...xs);
      const padTop = Math.min(...ys);
      const padBottom = 15 - Math.max(...ys);
      expect(Math.abs(padLeft - padRight)).toBeLessThanOrEqual(1);
      expect(Math.abs(padTop - padBottom)).toBeLessThanOrEqual(1);
    }
  });
});

describe("cell wrapping", () => {
  const measure =
    (size: number, text: string) => text.length * size * 0.6;

  it("never splits a word across lines", () => {
    const words = ["documentary", "Embroider", "something", "impulse"];
    for (const word of words) {
      const text = `Watch a ${word} a month`;
      const { fontSize, lines } = fitText({
        text,
        maxWidth: 70,
        maxHeight: 80,
        measureAt: measure,
        minSize: 8,
        maxSize: 13,
      });
      expect(lines.some((line) => line.split(/\s+/).includes(word))).toBe(true);
      expect(measure(fontSize, word)).toBeLessThanOrEqual(70.5);
    }
  });

  it("wraps only at spaces", () => {
    const lines = wrapLines(
      (t) => t.length * 8,
      "Watch a documentary a month",
      80,
    );
    expect(lines.every((line) => line.split(" ").every((w) => w.length > 0))).toBe(
      true,
    );
    expect(lines.join(" ")).toBe("Watch a documentary a month");
    expect(lines.some((line) => line.includes("documentary"))).toBe(true);
  });
});

describe("Ko-fi", () => {
  it("points at Shiara's Ko-fi", () => {
    expect(KOFI_URL).toBe("https://ko-fi.com/shiaradesign");
  });
});

describe("share hash recovery", () => {
  it("flags a broken share payload", () => {
    expect(readShareHash("")).toEqual({ kind: "none" });
    expect(readShareHash("#b=")).toEqual({ kind: "bad" });
    expect(readShareHash("#b=%%%not-a-board")).toEqual({ kind: "bad" });
    const board = defaultBoard();
    board.cells[2] = "Bailar";
    const read = readShareHash(hashForBoard(board));
    expect(read.kind).toBe("board");
    if (read.kind === "board") expect(read.board.cells[2]).toBe("Bailar");
  });
});

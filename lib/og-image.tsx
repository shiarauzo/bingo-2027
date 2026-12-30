import { asGrid, isCenter, type BoardState } from "./board";
import { accentForBackground, resolveBackground, rgba } from "./backgrounds";
import { chromeForBackground, textOn } from "./contrast";
import {
  CRITTER_SIZE,
  type CritterId,
  critterFor,
  critterPalette,
  critterPixels,
} from "./critters";
import { approxMeasure, layoutCellText } from "./fit-text";
import { FREE_CELL_LABEL } from "./i18n";
import { SITE_URL } from "./site";
import { getTheme } from "./themes";
import { titlePieces } from "./title";

export const OG_SIZE = { width: 1200, height: 630 };

const CREAM = "#F4EFE6";
const INK = "#1C1916";

const SAMPLE_LAVANDA = [
  "10K",
  "12 books",
  "Travel",
  "Clay",
  "No feed",
  "Dinner",
  "Surf",
  "Move",
  "Journal",
  "A tree",
  "Speak",
  "Less sugar",
  FREE_CELL_LABEL,
  "Parents",
  "No Uber",
  "Paint",
  "Sleep 8h",
  "Concert",
  "Thesis",
  "Swim",
  "Cook",
  "Photos",
  "French",
  "Letter",
  "January",
];
const SAMPLE_DURAZNO = [
  "10K",
  "12 books",
  "Travel",
  "Clay",
  "No feed",
  "Dinner",
  "Surf",
  "Move",
  "Journal",
  "A tree",
  "Speak",
  "Parents",
  "Paint",
  "Sleep 8h",
  "Concert",
  "January",
];

export async function ogFonts() {
  const [tight, display] = await Promise.all([
    fetch(
      "https://cdn.jsdelivr.net/fontsource/fonts/inter-tight@5.2.5/latin-600-normal.ttf",
    )
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null),
    fetch(
      "https://cdn.jsdelivr.net/fontsource/fonts/bricolage-grotesque@5.2.1/latin-700-normal.ttf",
    )
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null),
  ]);
  const fonts: {
    name: string;
    data: ArrayBuffer;
    weight: 600 | 700;
    style: "normal";
  }[] = [];
  if (tight) {
    fonts.push({
      name: "Inter Tight",
      data: tight,
      weight: 600,
      style: "normal",
    });
  }
  if (display) {
    fonts.push({
      name: "Bricolage Grotesque",
      data: display,
      weight: 700,
      style: "normal",
    });
  }
  return fonts;
}

function OgGlow({
  color,
  x,
  y,
  size,
  peak,
}: {
  color: string;
  x: number;
  y: number;
  size: number;
  peak: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        background: `radial-gradient(circle, ${rgba(color, peak)} 0%, ${rgba(color, peak * 0.45)} 22%, ${rgba(color, peak * 0.18)} 48%, ${rgba(color, peak * 0.05)} 70%, transparent 92%)`,
      }}
    />
  );
}

function CheckSvg({ color, size = 12 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12">
      <path
        d="M2.2 6.2l2.4 2.4 5.2-5.4"
        fill="none"
        stroke={color}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarSvg({ color, size = 18 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20">
      <path
        fill={color}
        d="M10 1.8l2.2 4.6 5 .6-3.7 3.4.9 5-4.4-2.5-4.4 2.5.9-5L2.8 7l5-.6z"
      />
    </svg>
  );
}

function OgWatermark({ color, check }: { color: string; check: string }) {
  const host = SITE_URL.replace(/^https?:\/\//, "");
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        left: 0,
        bottom: 20,
        width: 1200,
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
      }}
    >
      <MarkSvg size={18} ink={color} check={check} />
      <div
        style={{
          display: "flex",
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color,
        }}
      >
        {host}
      </div>
    </div>
  );
}

function MarkSvg({ size = 52, ink = INK, check = CREAM }: { size?: number; ink?: string; check?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect x="2.2" y="2.2" width="12.2" height="12.2" rx="3" fill="none" stroke={ink} strokeWidth="1.8" />
      <rect x="17.6" y="2.2" width="12.2" height="12.2" rx="3" fill="none" stroke={ink} strokeWidth="1.8" />
      <rect x="2.2" y="17.6" width="12.2" height="12.2" rx="3" fill="none" stroke={ink} strokeWidth="1.8" />
      <rect x="17.6" y="17.6" width="12.2" height="12.2" rx="3" fill={ink} />
      <path
        d="M20.4 24.05l2.15 2.15 4.35-4.7"
        fill="none"
        stroke={check}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OgCritter({
  id,
  ink,
  size = 22,
}: {
  id: CritterId;
  ink: "dark" | "light";
  size?: number;
}) {
  const pixels = critterPixels(id);
  const palette = critterPalette(id, ink);
  const cell = size / CRITTER_SIZE;
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      {pixels.map((pixel) => (
        <div
          key={`${pixel.x}-${pixel.y}`}
          style={{
            display: "flex",
            position: "absolute",
            left: Math.round(pixel.x * cell),
            top: Math.round(pixel.y * cell),
            width: Math.ceil(cell),
            height: Math.ceil(cell),
            backgroundColor: palette[pixel.c],
          }}
        />
      ))}
    </div>
  );
}

function Lockup({
  title,
  color,
  size = 52,
  wrap = true,
}: {
  title: string;
  color: string;
  size?: number;
  wrap?: boolean;
}) {
  const pieces = titlePieces(title);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: wrap ? "wrap" : "nowrap",
        gap: size < 28 ? 6 : 12,
      }}
    >
      {pieces.map((piece, i) =>
        piece.kind === "year" ? (
          <div
            key={`${piece.kind}-${i}`}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "4px 16px 2px",
              border: `2.5px solid ${color}`,
              borderRadius: 999,
              transform: "rotate(-7deg)",
              fontSize: size * 0.78,
              fontWeight: 700,
              letterSpacing: "-0.06em",
              fontFamily: "Inter Tight",
              color,
            }}
          >
            {piece.text}
          </div>
        ) : (
          <div
            key={`${piece.kind}-${i}`}
            style={{
              display: "flex",
              fontSize: piece.kind === "lead" ? size * 0.48 : size,
              fontWeight: piece.kind === "lead" ? 600 : 700,
              letterSpacing: "-0.055em",
              fontFamily: "Inter Tight",
              color,
              opacity: piece.kind === "lead" ? 0.7 : 1,
            }}
          >
            {piece.text}
          </div>
        ),
      )}
    </div>
  );
}

function MiniCard({
  theme,
  rotate,
  cells,
  checked,
  title,
  grid,
}: {
  theme: "lavanda" | "durazno";
  rotate: number;
  cells: string[];
  checked: number[];
  title: string;
  grid: 4 | 5;
}) {
  const lavanda = theme === "lavanda";
  const base = lavanda ? "#F7F2FF" : "#FFF6EE";
  const done = lavanda ? "#6B5AA8" : "#D4785A";
  const ink = "#1e1b2e";
  const marks = new Set(checked);
  const cell = grid === 4 ? 60 : 44;
  const gap = grid === 4 ? 5 : 4;
  const board = cell * grid + gap * (grid - 1);
  const pad = 16;
  const rows = Array.from({ length: grid }, (_, r) =>
    Array.from({ length: grid }, (_, c) => r * grid + c),
  );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: board + pad * 2,
        padding: `${pad}px ${pad}px 14px`,
        borderRadius: 20,
        background: base,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 18px 40px rgba(28, 25, 22, 0.16)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: 10,
          width: board,
        }}
      >
        <Lockup title={title} color={ink} size={grid === 4 ? 20 : 16} wrap={false} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: board,
          gap,
        }}
      >
        {rows.map((row, r) => (
          <div key={r} style={{ display: "flex", gap }}>
            {row.map((i) => {
              const text = cells[i] ?? "";
              const on = marks.has(i);
              const free = grid === 5 && i === 12;
              const layout = ogCellLayout(text, cell);
              return (
                <div
                  key={text + i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    width: cell,
                    height: cell,
                    borderRadius: 8,
                    background: free ? "#C4B5E8" : on ? done : "rgba(255,255,255,0.86)",
                    color: free || on ? "#fff6ee" : ink,
                    fontSize: free ? 11 : layout.fontSize,
                    fontWeight: 700,
                    fontFamily: "Bricolage Grotesque",
                    letterSpacing: "-0.03em",
                    textAlign: "center",
                    padding: "4px 3px",
                    position: "relative",
                    gap: free ? 1 : 0,
                    overflowWrap: "normal",
                    wordBreak: "normal",
                  }}
                >
                  {on && !free ? (
                    <div
                      style={{
                        display: "flex",
                        position: "absolute",
                        top: 3,
                        right: 3,
                        width: 12,
                        height: 12,
                        borderRadius: 99,
                        background: "#fff6ee",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <CheckSvg color={done} size={8} />
                    </div>
                  ) : null}
                  {free ? <StarSvg color="#fff6ee" size={10} /> : null}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      width: cell - 8,
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      lineHeight: 1.1,
                      overflowWrap: "normal",
                      wordBreak: "normal",
                    }}
                  >
                    {(free ? [FREE_CELL_LABEL] : layout.lines).map((line, li) => (
                      <div key={`${li}-${line}`}>{line || " "}</div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SiteOg() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: CREAM,
        fontFamily: "Inter Tight",
        color: INK,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <OgGlow color="#fef08a" x={360} y={-420} size={1400} peak={0.16} />
      <OgGlow color="#a7f3d0" x={520} y={-180} size={1500} peak={0.1} />
      <OgGlow color="#fde68a" x={-560} y={80} size={1260} peak={0.08} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px 0 72px",
          width: 520,
          height: "100%",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <MarkSvg />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "-0.04em",
            }}
          >
            Bingo
            <div
              style={{
                display: "flex",
                padding: "2px 10px",
                border: `2px solid ${INK}`,
                borderRadius: 999,
                fontSize: 18,
                fontWeight: 700,
                transform: "rotate(-6deg)",
                letterSpacing: "-0.06em",
              }}
            >
              27
            </div>
          </div>
        </div>
        <Lockup title="My 2027 Bingo" color={INK} size={64} />
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 4,
            top: 72,
          }}
        >
          <MiniCard
            theme="lavanda"
            grid={5}
            rotate={-7}
            title="My 2027 Bingo"
            cells={SAMPLE_LAVANDA}
            checked={[1]}
          />
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 266,
            top: 252,
          }}
        >
          <MiniCard
            theme="durazno"
            grid={4}
            rotate={6}
            title="My 2027 Bingo"
            cells={SAMPLE_DURAZNO}
            checked={[0, 1, 2]}
          />
        </div>
      </div>
      <OgWatermark color="rgba(28,25,22,0.48)" check={CREAM} />
    </div>
  );
}

function ogCellLayout(text: string, cell: number) {
  const maxWidth = cell - 14;
  return layoutCellText({
    text,
    maxWidth,
    maxHeight: cell - 16,
    measureAt: (size, value) => approxMeasure(size, value),
    minSize: 8,
    maxSize: Math.max(13, Math.round(cell * 0.14)),
  });
}

function shareHost(id?: string) {
  const host = SITE_URL.replace(/^https?:\/\//, "");
  return id ? `${host}/b/${id}` : host;
}

export function BoardOg({ board, id }: { board: BoardState; id?: string }) {
  const theme = getTheme(board.theme);
  const resolved = resolveBackground(board.background);
  const chrome = chromeForBackground(board.background);
  const rawTone = accentForBackground(board.background);
  const tone = { ...rawTone, freeText: textOn(rawTone.free) };
  const dark = chrome.ink === "light";
  const bg =
    resolved.color ??
    resolved.fluid?.base ??
    resolved.gradient?.base ??
    theme.bg;
  const ink = chrome.text;
  const muted = chrome.muted;
  const grid = asGrid(board.grid);
  const gap = grid === 4 ? 10 : 8;
  const cell = grid === 4 ? 122 : 96;
  const boardSize = cell * grid + gap * (grid - 1);
  const emptyFill = dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.9)";
  const emptyLine = dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.95)";
  const pastelBlobs =
    resolved.fluid?.colors ?? resolved.gradient?.blobs?.map((b) => b.color) ?? [];
  const href = shareHost(id);
  const pet = critterFor(board.name, board.critter);
  const rows = Array.from({ length: grid }, (_, r) =>
    Array.from({ length: grid }, (_, c) => r * grid + c),
  );

  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        background: bg,
        color: ink,
        fontFamily: "Inter Tight",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {dark ? (
        <>
          <OgGlow color="#fef08a" x={280} y={-520} size={1600} peak={0.05} />
          <OgGlow color="#a7f3d0" x={-560} y={40} size={1500} peak={0.04} />
        </>
      ) : (
        <>
          <OgGlow
            color={pastelBlobs[0] ?? "#fef08a"}
            x={-460}
            y={-380}
            size={1400}
            peak={0.11}
          />
          <OgGlow
            color={pastelBlobs[2] ?? pastelBlobs[1] ?? "#a7f3d0"}
            x={480}
            y={-400}
            size={1360}
            peak={0.08}
          />
          <OgGlow color="#fef08a" x={-280} y={120} size={1240} peak={0.05} />
        </>
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: 560,
          height: 630,
          padding: "48px 28px 48px 64px",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <MarkSvg size={40} ink={ink} check={bg} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "-0.04em",
            }}
          >
            Bingo
            <div
              style={{
                display: "flex",
                padding: "1px 8px",
                border: `1.5px solid ${ink}`,
                borderRadius: 999,
                fontSize: 14,
                fontWeight: 700,
                transform: "rotate(-6deg)",
                letterSpacing: "-0.06em",
              }}
            >
              27
            </div>
          </div>
        </div>
        <Lockup title={board.title} color={ink} size={44} />
        {board.name.trim() ? (
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              alignItems: "center",
              gap: 8,
              padding: "4px 14px 4px 8px",
              border: `1.5px dashed ${muted}`,
              borderRadius: 999,
              transform: "rotate(3deg)",
              fontSize: 18,
              color: muted,
              fontWeight: 600,
            }}
          >
            {pet ? <OgCritter id={pet} ink={resolved.ink} size={16} /> : null}
            {board.name.trim()}
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            marginTop: 8,
            fontSize: 16,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: muted,
          }}
        >
          {href}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          height: 630,
          padding: "48px 56px 48px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: boardSize,
            height: boardSize,
            gap,
          }}
        >
          {rows.map((row, r) => (
            <div key={r} style={{ display: "flex", gap }}>
              {row.map((i) => {
                const free = isCenter(i, grid);
                const done = Boolean(board.done[i] && !free);
                const text = free ? FREE_CELL_LABEL : (board.cells[i] ?? "");
                const layout = ogCellLayout(text, cell);
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: cell,
                      height: cell,
                      borderRadius: 12,
                      background: free
                        ? tone.free
                        : done
                          ? theme.done
                          : emptyFill,
                      border: free || done ? "0px solid transparent" : `1px solid ${emptyLine}`,
                      color: free
                        ? tone.freeText
                        : done
                          ? theme.doneText
                          : chrome.cellText,
                      fontSize: free ? Math.max(16, Math.round(cell * 0.22)) : layout.fontSize,
                      fontWeight: 700,
                      fontFamily: "Bricolage Grotesque",
                      letterSpacing: "-0.03em",
                      textAlign: "center",
                      padding: "8px 6px",
                      flexDirection: "column",
                      gap: free ? 2 : 0,
                      position: "relative",
                      overflowWrap: "normal",
                      wordBreak: "normal",
                    }}
                  >
                    {done ? (
                      <div
                        style={{
                          display: "flex",
                          position: "absolute",
                          top: 5,
                          right: 6,
                          width: 16,
                          height: 16,
                          borderRadius: 99,
                          background: theme.doneText,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CheckSvg color={theme.done} size={10} />
                      </div>
                    ) : null}
                    {free ? <StarSvg color={tone.freeText} size={14} /> : null}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        width: cell - 14,
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        lineHeight: 1.15,
                        overflowWrap: "normal",
                        wordBreak: "normal",
                      }}
                    >
                      {(free ? [FREE_CELL_LABEL] : layout.lines).map((line, li) => (
                        <div key={`${li}-${line}`}>{line || " "}</div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <OgWatermark color={muted} check={bg} />
    </div>
  );
}

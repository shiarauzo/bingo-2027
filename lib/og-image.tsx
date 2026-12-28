import { asGrid, cellCount, isCenter, type BoardState } from "./board";
import { resolveBackground } from "./backgrounds";
import { getTheme } from "./themes";
import { titlePieces } from "./title";

export const OG_SIZE = { width: 1200, height: 630 };

const CREAM = "#F4EFE6";
const INK = "#1C1916";

const SAMPLE_LAVANDA = [
  "Run a 10K",
  "Read 12 books",
  "Travel alone",
  "Ceramics",
  "Leave the feed",
  "Dinner",
  "Surf",
  "Move house",
  "Journal",
];
const SAMPLE_DURAZNO = [
  "10K",
  "12 books",
  "Travel",
  "Ceramics",
  "No feed",
  "Dinner",
  "Surf",
  "Move",
  "Journal",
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

function Lockup({
  title,
  color,
  size = 52,
}: {
  title: string;
  color: string;
  size?: number;
}) {
  const pieces = titlePieces(title);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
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
}: {
  theme: "lavanda" | "durazno";
  rotate: number;
  cells: string[];
  checked: number[];
  title: string;
}) {
  const lavanda = theme === "lavanda";
  const base = lavanda ? "#F7F2FF" : "#FFF6EE";
  const done = lavanda ? "#6B5AA8" : "#D4785A";
  const ink = "#1e1b2e";
  const marks = new Set(checked);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 340,
        padding: "22px 18px 16px",
        borderRadius: 22,
        background: base,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 18px 40px rgba(28, 25, 22, 0.16)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
        <Lockup title={title} color={ink} size={22} />
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        {cells.slice(0, 9).map((text, i) => {
          const on = marks.has(i);
          return (
            <div
              key={text + i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 98,
                height: 72,
                borderRadius: 10,
                background: on ? done : "rgba(255,255,255,0.86)",
                color: on ? "#fff6ee" : ink,
                fontSize: 13,
                fontWeight: 700,
                fontFamily: "Bricolage Grotesque",
                letterSpacing: "-0.03em",
                textAlign: "center",
                padding: on ? "16px 8px 8px" : "10px 8px",
                position: "relative",
              }}
            >
              {on ? (
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    top: 5,
                    right: 6,
                    width: 16,
                    height: 16,
                    borderRadius: 99,
                    background: "#fff6ee",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckSvg color={done} size={10} />
                </div>
              ) : null}
              {text}
            </div>
          );
        })}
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
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: -80,
          right: -40,
          width: 520,
          height: 520,
          borderRadius: 999,
          background: "radial-gradient(circle, #fef08a 0%, transparent 68%)",
          opacity: 0.7,
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 40,
          right: -120,
          width: 480,
          height: 620,
          borderRadius: 999,
          background: "radial-gradient(circle, #a7f3d0 0%, transparent 70%)",
          opacity: 0.55,
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: -140,
          left: -80,
          width: 380,
          height: 380,
          borderRadius: 999,
          background: "radial-gradient(circle, #fde68a 0%, transparent 68%)",
          opacity: 0.35,
        }}
      />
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
            left: 24,
            top: 118,
          }}
        >
          <MiniCard
            theme="lavanda"
            rotate={-8}
            title="My 2027 Bingo"
            cells={SAMPLE_LAVANDA}
            checked={[1]}
          />
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 168,
            top: 168,
          }}
        >
          <MiniCard
            theme="durazno"
            rotate={7}
            title="My 2027 Bingo"
            cells={SAMPLE_DURAZNO}
            checked={[0, 1, 2]}
          />
        </div>
      </div>
    </div>
  );
}

export function BoardOg({ board }: { board: BoardState }) {
  const theme = getTheme(board.theme);
  const resolved = resolveBackground(board.background);
  const bg =
    resolved.color ??
    resolved.fluid?.base ??
    resolved.gradient?.base ??
    theme.bg;
  const ink = resolved.ink === "light" ? "#F4EFE6" : theme.text;
  const muted = resolved.ink === "light" ? "#C8C2B8" : theme.muted;
  const grid = asGrid(board.grid);
  const n = cellCount(grid);
  const cellW = grid === 4 ? 118 : 94;
  const cellH = grid === 4 ? 118 : 94;
  const blobs = resolved.fluid?.colors ?? resolved.gradient?.blobs?.map((b) => b.color) ?? [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: bg,
        color: ink,
        fontFamily: "Inter Tight",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {blobs.slice(0, 3).map((color, i) => (
        <div
          key={color + i}
          style={{
            display: "flex",
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: 999,
            background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
            top: i === 0 ? -80 : i === 1 ? 80 : 280,
            left: i === 0 ? -60 : i === 1 ? 820 : 200,
            opacity: 0.7,
          }}
        />
      ))}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          marginBottom: 22,
        }}
      >
        <Lockup title={board.title} color={ink} size={48} />
        {board.name.trim() ? (
          <div
            style={{
              display: "flex",
              padding: "4px 14px",
              border: `1.5px dashed ${muted}`,
              borderRadius: 999,
              transform: "rotate(3deg)",
              fontSize: 18,
              color: muted,
              fontWeight: 600,
            }}
          >
            {board.name.trim()}
          </div>
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          width: grid * (cellW + 8) - 8,
          gap: 8,
        }}
      >
        {Array.from({ length: n }, (_, i) => {
          const free = isCenter(i, grid);
          const done = Boolean(board.done[i] && !free);
          const text = free ? "Free" : (board.cells[i] ?? "");
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: cellW,
                height: cellH,
                borderRadius: 12,
                background: free
                  ? theme.free
                  : done
                    ? theme.done
                    : resolved.ink === "light"
                      ? "rgba(255,255,255,0.16)"
                      : "rgba(255,255,255,0.86)",
                color: free
                  ? theme.freeText
                  : done
                    ? theme.doneText
                    : ink,
                fontSize: grid === 4 ? 16 : 14,
                fontWeight: 700,
                fontFamily: "Bricolage Grotesque",
                letterSpacing: "-0.03em",
                textAlign: "center",
                padding: done ? "18px 8px 10px" : "10px 8px",
                flexDirection: "column",
                gap: free ? 4 : 0,
                position: "relative",
              }}
            >
              {done ? (
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    top: 6,
                    right: 7,
                    width: 18,
                    height: 18,
                    borderRadius: 99,
                    background: theme.doneText,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckSvg color={theme.done} size={11} />
                </div>
              ) : null}
              {free ? <StarSvg color={theme.freeText} size={16} /> : null}
              {text}
            </div>
          );
        })}
      </div>
    </div>
  );
}

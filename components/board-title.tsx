import { titlePieces } from "@/lib/title";

type Props = {
  title: string;
  compact?: boolean;
};

export function BoardLockup({ title, compact = false }: Props) {
  const pieces = titlePieces(title);
  return (
    <p className={`board-lockup-line${compact ? " is-compact" : ""}`}>
      {pieces.map((piece, i) => (
        <span
          key={`${piece.kind}-${i}`}
          className={`board-lockup-${piece.kind}`}
        >
          {piece.text}
        </span>
      ))}
    </p>
  );
}

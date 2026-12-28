import { CELL_COUNT, CENTER_INDEX } from "@/lib/board";
import { IconStar } from "./icons";

const PREVIEW_CELLS = [
  "Correr 10K",
  "Leer 12 libros",
  "Viajar sola",
  "Un taller de cerámica",
  "Dejar el feed",
  "Cena con amigas",
  "Aprender a surfear",
  "Mudarme",
  "Un diario",
  "Plantar un árbol",
  "Hablar en público",
  "Cortar el azúcar",
  "Libre",
  "Ver a mis papás",
  "Un mes sin Uber",
  "Pintar algo",
  "Dormir 8 horas",
  "Un concierto",
  "Terminar la tesis",
  "Nadar en el mar",
  "Cocinar para 8",
  "Borrar fotos viejas",
  "Un idioma nuevo",
  "Mandar la carta",
  "Celebrar en enero",
];

export function LandingPreview({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`board landing-board ${compact ? "is-compact" : ""}`}
      role="img"
      aria-label="Ejemplo de Bingo 2027"
    >
      {Array.from({ length: CELL_COUNT }, (_, i) =>
        i === CENTER_INDEX ? (
          <div className="cell cell-free" key={i}>
            <IconStar size={compact ? 14 : 22} />
            <span>Libre</span>
          </div>
        ) : (
          <div className="cell" key={i}>
            <span className="cell-preview-text">{PREVIEW_CELLS[i]}</span>
          </div>
        ),
      )}
    </div>
  );
}

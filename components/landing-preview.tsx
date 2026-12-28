import { CELL_COUNT, CENTER_INDEX } from "@/lib/board";
import { useCopy, useLocaleStore } from "@/store/use-locale";
import { IconStar } from "./icons";

const PREVIEW = {
  es: [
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
  ],
  en: [
    "Run a 10K",
    "Read 12 books",
    "Travel alone",
    "A ceramics class",
    "Leave the feed",
    "Dinner with friends",
    "Learn to surf",
    "Move house",
    "Keep a journal",
    "Plant a tree",
    "Speak in public",
    "Cut the sugar",
    "Free",
    "See my parents",
    "A month without Uber",
    "Paint something",
    "Sleep 8 hours",
    "A concert",
    "Finish the thesis",
    "Swim in the sea",
    "Cook for 8",
    "Delete old photos",
    "A new language",
    "Send the letter",
    "Celebrate in January",
  ],
} as const;

type Props = {
  compact?: boolean;
  tone?: "light" | "navy";
};

export function LandingPreview({ compact = false, tone = "light" }: Props) {
  const copy = useCopy();
  const locale = useLocaleStore((s) => s.locale);
  const cells = PREVIEW[locale];

  return (
    <div
      className={`board landing-board ${compact ? "is-compact" : ""} ${tone === "navy" ? "is-navy" : ""}`}
      role="img"
      aria-label={copy.previewAria}
    >
      {Array.from({ length: CELL_COUNT }, (_, i) =>
        i === CENTER_INDEX ? (
          <div className="cell cell-free" key={i}>
            <IconStar size={compact ? 14 : 22} />
            <span>{copy.free}</span>
          </div>
        ) : (
          <div className="cell" key={i}>
            <span className="cell-preview-text">{cells[i]}</span>
          </div>
        ),
      )}
    </div>
  );
}

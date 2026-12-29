"use client";

import {
  type CritterId,
  CRITTER_SIZE,
  critterLabel,
  critterPalette,
  critterPixels,
} from "@/lib/critters";
import { useCopy, useLocaleStore } from "@/store/use-locale";

type SvgProps = {
  id: CritterId;
  ink: "dark" | "light";
  size?: number;
};

export function CritterSvg({ id, ink, size = 16 }: SvgProps) {
  const pixels = critterPixels(id);
  const palette = critterPalette(id, ink);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${CRITTER_SIZE} ${CRITTER_SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="critter-svg"
    >
      {pixels.map((pixel) => (
        <rect
          key={`${pixel.x}-${pixel.y}`}
          x={pixel.x}
          y={pixel.y}
          width={1}
          height={1}
          fill={palette[pixel.c]}
        />
      ))}
    </svg>
  );
}

type Props = SvgProps & {
  onReroll?: () => void;
};

export function CritterAvatar({ id, ink, size = 16, onReroll }: Props) {
  const copy = useCopy();
  const locale = useLocaleStore((s) => s.locale);
  const label = critterLabel(id, locale);

  if (onReroll) {
    return (
      <button
        type="button"
        className="critter"
        onClick={onReroll}
        aria-label={copy.critterReroll(label)}
      >
        <CritterSvg id={id} ink={ink} size={size} />
      </button>
    );
  }

  return (
    <span className="critter" aria-label={label}>
      <CritterSvg id={id} ink={ink} size={size} />
    </span>
  );
}

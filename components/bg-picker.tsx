"use client";

import {
  type BackgroundState,
  FLUIDS,
  GRADIENTS,
  SOLIDS,
  isHex,
} from "@/lib/backgrounds";
import { useCopy } from "@/store/use-locale";

type Props = {
  value: BackgroundState;
  onChange: (next: BackgroundState) => void;
};

export function BackgroundPicker({ value, onChange }: Props) {
  const copy = useCopy();
  const kinds: { id: BackgroundState["kind"]; label: string }[] = [
    { id: "solid", label: copy.bgSolid },
    { id: "gradient", label: copy.bgGradient },
    { id: "fluid", label: copy.bgFluid },
  ];
  const customColors =
    value.kind === "fluid" && value.id === "custom"
      ? value.colors ?? ["#FFB38A", "#C5B4EA"]
      : ["#FFB38A", "#C5B4EA"];

  return (
    <div className="bg-picker">
      <div className="segment" role="group" aria-label={copy.bgKind}>
        {kinds.map((kind) => (
          <button
            key={kind.id}
            type="button"
            className={value.kind === kind.id ? "is-on" : ""}
            aria-pressed={value.kind === kind.id}
            onClick={() => {
              if (value.kind === kind.id) return;
              if (kind.id === "solid") onChange({ kind: "solid", id: "crema" });
              if (kind.id === "gradient")
                onChange({ kind: "gradient", id: "hora-dorada" });
              if (kind.id === "fluid") onChange({ kind: "fluid", id: "aurora" });
            }}
          >
            {kind.label}
          </button>
        ))}
      </div>

      {value.kind === "solid" ? (
        <div className="swatches" role="group" aria-label={copy.bgColor}>
          {SOLIDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`swatch ${value.id === item.id ? "is-on" : ""}`}
              aria-label={item.label}
              aria-pressed={value.id === item.id}
              style={{ background: item.color }}
              onClick={() => onChange({ kind: "solid", id: item.id })}
            />
          ))}
        </div>
      ) : null}

      {value.kind === "gradient" ? (
        <div className="swatches bg-swatches" role="group" aria-label={copy.bgGradient}>
          {GRADIENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`swatch swatch-wide ${value.id === item.id ? "is-on" : ""}`}
              aria-label={item.label}
              aria-pressed={value.id === item.id}
              style={{ background: item.css }}
              onClick={() => onChange({ kind: "gradient", id: item.id })}
            />
          ))}
        </div>
      ) : null}

      {value.kind === "fluid" ? (
        <>
          <div className="swatches bg-swatches" role="group" aria-label={copy.bgFluid}>
            {FLUIDS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`swatch swatch-wide ${value.id === item.id ? "is-on" : ""}`}
                aria-label={item.label}
                aria-pressed={value.id === item.id}
                style={{
                  background: `radial-gradient(at 30% 30%, ${item.colors[0]}, transparent 55%), radial-gradient(at 80% 70%, ${item.colors[1]}, ${item.base})`,
                }}
                onClick={() => onChange({ kind: "fluid", id: item.id })}
              />
            ))}
            <button
              type="button"
              className={`swatch swatch-wide ${value.id === "custom" ? "is-on" : ""}`}
              aria-label={copy.yours}
              aria-pressed={value.id === "custom"}
              style={{
                background: `linear-gradient(135deg, ${customColors.join(",")})`,
              }}
              onClick={() =>
                onChange({
                  kind: "fluid",
                  id: "custom",
                  colors: customColors,
                })
              }
            />
          </div>
          {value.id === "custom" ? (
            <div className="custom-colors">
              {customColors.map((color, i) => (
                <label key={i} className="color-field">
                  <span className="sr-only">{copy.colorN(i + 1)}</span>
                  <input
                    type="color"
                    value={isHex(color) ? color : "#FFB38A"}
                    onChange={(e) => {
                      const next = [...customColors];
                      next[i] = e.target.value;
                      onChange({ kind: "fluid", id: "custom", colors: next });
                    }}
                  />
                </label>
              ))}
              {customColors.length < 4 ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onChange({
                      kind: "fluid",
                      id: "custom",
                      colors: [...customColors, "#A8C4F5"],
                    })
                  }
                >
                  {copy.anotherColor}
                </button>
              ) : null}
              {customColors.length > 2 ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onChange({
                      kind: "fluid",
                      id: "custom",
                      colors: customColors.slice(0, -1),
                    })
                  }
                >
                  {copy.removeColor}
                </button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

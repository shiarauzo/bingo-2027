"use client";

import { useState } from "react";
import {
  type BackgroundState,
  type BgKind,
  type BgTone,
  FLUIDS,
  GRADIENTS,
  SOLIDS,
  clampBlur,
  customFluid,
  isHex,
  toneOfGradient,
  withBlur,
} from "@/lib/backgrounds";
import { useCopy } from "@/store/use-locale";
import { IconSparkle } from "./icons";

type Props = {
  value: BackgroundState;
  onChange: (next: BackgroundState) => void;
};

const TONES: BgTone[] = ["pastel", "dark", "sunset", "radiant"];

function swatchCss(item: (typeof FLUIDS)[number]) {
  return `radial-gradient(at 30% 28%, ${item.colors[0]}, transparent 55%), radial-gradient(at 78% 72%, ${item.colors[1]}, ${item.base})`;
}

function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

function toneFrom(value: BackgroundState): BgTone {
  if (value.kind === "fluid") {
    if (value.id === "custom") return customFluid(value.colors ?? []).tone;
    return FLUIDS.find((item) => item.id === value.id)?.tone ?? "pastel";
  }
  if (value.kind === "gradient") {
    const item = GRADIENTS.find((g) => g.id === value.id);
    return item ? toneOfGradient(item) : "pastel";
  }
  return "pastel";
}

export function BackgroundPicker({ value, onChange }: Props) {
  const copy = useCopy();
  const [tone, setTone] = useState<BgTone>(() => toneFrom(value));
  const blur = clampBlur(value.blur);
  const kinds: { id: BgKind; label: string }[] = [
    { id: "fluid", label: copy.bgWallpapers },
    { id: "gradient", label: copy.bgGradient },
    { id: "solid", label: copy.bgSolid },
  ];
  const toneLabel: Record<BgTone, string> = {
    pastel: copy.bgPastel,
    dark: copy.bgDark,
    sunset: copy.bgSunset,
    radiant: copy.bgRadiant,
  };
  const customColors =
    value.kind === "fluid" && value.id === "custom"
      ? value.colors ?? ["#FFB38A", "#C5B4EA"]
      : ["#FFB38A", "#C5B4EA"];

  const fluids = FLUIDS.filter((item) => item.tone === tone);
  const gradients = GRADIENTS.filter((item) => toneOfGradient(item) === tone);
  const setKind = (kind: BgKind) => {
    if (value.kind === kind) return;
    if (kind === "solid") onChange(withBlur({ kind, id: "obsidiana" }, blur));
    if (kind === "gradient") {
      const first = gradients[0] ?? GRADIENTS[0];
      onChange(withBlur({ kind, id: first.id }, blur));
    }
    if (kind === "fluid") {
      const first = fluids[0] ?? FLUIDS[0];
      onChange(withBlur({ kind, id: first.id }, blur));
    }
  };

  const pickRandom = () => {
    if (value.kind === "fluid") {
      const pool = fluids.length ? fluids : FLUIDS;
      onChange(withBlur({ kind: "fluid", id: pickOne(pool).id }, blur));
      return;
    }
    if (value.kind === "gradient") {
      const pool = gradients.length ? gradients : GRADIENTS;
      onChange(withBlur({ kind: "gradient", id: pickOne(pool).id }, blur));
      return;
    }
    onChange(withBlur({ kind: "solid", id: pickOne(SOLIDS).id }, blur));
  };

  const pickTone = (id: BgTone) => {
    setTone(id);
    if (value.kind === "fluid") {
      const pool = FLUIDS.filter((item) => item.tone === id);
      if (pool.length && !pool.some((item) => item.id === value.id)) {
        onChange(withBlur({ kind: "fluid", id: pool[0]!.id }, blur));
      }
      return;
    }
    if (value.kind === "gradient") {
      const pool = GRADIENTS.filter((item) => toneOfGradient(item) === id);
      if (pool.length && !pool.some((item) => item.id === value.id)) {
        onChange(withBlur({ kind: "gradient", id: pool[0]!.id }, blur));
      }
    }
  };

  return (
    <div className="bg-picker">
      <div className="segment" role="group" aria-label={copy.bgKind}>
        {kinds.map((kind) => (
          <button
            key={kind.id}
            type="button"
            className={value.kind === kind.id ? "is-on" : ""}
            aria-pressed={value.kind === kind.id}
            onClick={() => setKind(kind.id)}
          >
            {kind.label}
          </button>
        ))}
      </div>

      {value.kind !== "solid" ? (
        <div className="bg-pills" role="group" aria-label={copy.bgKind}>
          {TONES.map((id) => (
            <button
              key={id}
              type="button"
              className={`bg-pill ${tone === id ? "is-on" : ""}`}
              aria-pressed={tone === id}
              onClick={() => pickTone(id)}
            >
              {toneLabel[id]}
            </button>
          ))}
        </div>
      ) : null}

      <button type="button" className="bg-random" onClick={pickRandom}>
        <IconSparkle size={14} />
        {copy.bgRandom}
      </button>

      {value.kind === "solid" ? (
        <div className="bg-tiles" role="group" aria-label={copy.bgColor}>
          {SOLIDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`swatch swatch-tile ${value.id === item.id ? "is-on" : ""}`}
              aria-label={item.label}
              aria-pressed={value.id === item.id}
              style={{ background: item.color }}
              onClick={() => onChange(withBlur({ kind: "solid", id: item.id }, blur))}
            />
          ))}
        </div>
      ) : null}

      {value.kind === "gradient" ? (
        <div className="bg-tiles" role="group" aria-label={copy.bgGradient}>
          {gradients.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`swatch swatch-tile ${value.id === item.id ? "is-on" : ""}`}
              aria-label={item.label}
              aria-pressed={value.id === item.id}
              style={{ background: item.css }}
              onClick={() =>
                onChange(withBlur({ kind: "gradient", id: item.id }, blur))
              }
            />
          ))}
        </div>
      ) : null}

      {value.kind === "fluid" ? (
        <>
          <div className="bg-tiles" role="group" aria-label={copy.bgWallpapers}>
            {fluids.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`swatch swatch-tile ${value.id === item.id ? "is-on" : ""}`}
                aria-label={item.label}
                aria-pressed={value.id === item.id}
                style={{ background: swatchCss(item) }}
                onClick={() =>
                  onChange(withBlur({ kind: "fluid", id: item.id }, blur))
                }
              />
            ))}
            <button
              type="button"
              className={`swatch swatch-tile ${value.id === "custom" ? "is-on" : ""}`}
              aria-label={copy.yours}
              aria-pressed={value.id === "custom"}
              style={{
                background: `linear-gradient(135deg, ${customColors.join(",")})`,
              }}
              onClick={() =>
                onChange(
                  withBlur(
                    { kind: "fluid", id: "custom", colors: customColors },
                    blur,
                  ),
                )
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
                      onChange(
                        withBlur(
                          { kind: "fluid", id: "custom", colors: next },
                          blur,
                        ),
                      );
                    }}
                  />
                </label>
              ))}
              {customColors.length < 4 ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onChange(
                      withBlur(
                        {
                          kind: "fluid",
                          id: "custom",
                          colors: [...customColors, "#A8C4F5"],
                        },
                        blur,
                      ),
                    )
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
                    onChange(
                      withBlur(
                        {
                          kind: "fluid",
                          id: "custom",
                          colors: customColors.slice(0, -1),
                        },
                        blur,
                      ),
                    )
                  }
                >
                  {copy.removeColor}
                </button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}

      <label className="bg-blur">
        <span>{copy.bgBlur}</span>
        <input
          type="range"
          min={0}
          max={24}
          value={blur}
          aria-valuemin={0}
          aria-valuemax={24}
          aria-valuenow={blur}
          onChange={(e) =>
            onChange(withBlur({ ...value, blur: undefined }, Number(e.target.value)))
          }
        />
      </label>
    </div>
  );
}

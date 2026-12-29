"use client";

import { useState } from "react";
import {
  type BackgroundState,
  type BgGroup,
  groupOfBackground,
  pickerItems,
} from "@/lib/backgrounds";
import { useCopy } from "@/store/use-locale";
import { IconSparkle } from "./icons";

type Props = {
  value: BackgroundState;
  onChange: (next: BackgroundState) => void;
};

const GROUPS: BgGroup[] = ["light", "dark", "vivid"];
const ITEMS = pickerItems();

function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

export function BackgroundPicker({ value, onChange }: Props) {
  const copy = useCopy();
  const [group, setGroup] = useState<BgGroup>(() => groupOfBackground(value));
  const labels: Record<BgGroup, string> = {
    light: copy.bgLight,
    dark: copy.bgDark,
    vivid: copy.bgVivid,
  };
  const tiles = ITEMS.filter((item) => item.group === group);
  const selected = `${value.kind}:${value.id}`;

  const apply = (kind: BackgroundState["kind"], id: string) => {
    onChange({ kind, id });
  };

  const pickRandom = () => {
    const pool = tiles.length ? tiles : ITEMS;
    const item = pickOne(pool);
    apply(item.kind, item.id);
  };

  return (
    <div className="bg-picker">
      <div className="segment" role="group" aria-label={copy.bgKind}>
        {GROUPS.map((id) => (
          <button
            key={id}
            type="button"
            className={group === id ? "is-on" : ""}
            aria-pressed={group === id}
            onClick={() => setGroup(id)}
          >
            {labels[id]}
          </button>
        ))}
      </div>

      <button type="button" className="bg-random" onClick={pickRandom}>
        <IconSparkle size={14} />
        {copy.bgRandom}
      </button>

      <div className="bg-tiles" role="group" aria-label={copy.bgKind}>
        {tiles.map((item) => {
          const key = `${item.kind}:${item.id}`;
          return (
            <button
              key={key}
              type="button"
              className={`swatch swatch-tile ${selected === key ? "is-on" : ""}`}
              aria-label={item.label}
              aria-pressed={selected === key}
              style={{ background: item.css }}
              onClick={() => apply(item.kind, item.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

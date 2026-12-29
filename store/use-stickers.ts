"use client";

import { create } from "zustand";
import {
  PACKS,
  randomTilt,
  type PlacedSticker,
  type StickerId,
  type StickerPackId,
} from "@/lib/stickers";

type StickersState = {
  pack: StickerPackId;
  on: boolean;
  placed: PlacedSticker[];
  selected: string | null;
  setPack: (pack: StickerPackId) => void;
  setOn: (on: boolean) => void;
  add: (sticker: StickerId) => void;
  move: (id: string, x: number, y: number) => void;
  select: (id: string | null) => void;
  remove: (id: string) => void;
  drop: (id: string, x: number, y: number) => void;
};

function nid() {
  return Math.random().toString(36).slice(2, 9);
}

export const useStickerStore = create<StickersState>((set, get) => ({
  pack: PACKS[0],
  on: true,
  placed: [],
  selected: null,
  setPack: (pack) => set({ pack }),
  setOn: (on) => set({ on, selected: on ? get().selected : null }),
  add: (sticker) => {
    const id = nid();
    const top = Math.random() < 0.7;
    const placed: PlacedSticker = {
      id,
      sticker,
      x: 0.12 + Math.random() * 0.76,
      y: top ? 0.08 + Math.random() * 0.16 : 0.8 + Math.random() * 0.1,
      tilt: randomTilt(),
    };
    set({ placed: [...get().placed, placed], selected: id, on: true });
  },
  move: (id, x, y) => {
    set({
      placed: get().placed.map((item) =>
        item.id === id ? { ...item, x, y } : item,
      ),
    });
  },
  select: (id) => set({ selected: id }),
  remove: (id) =>
    set({
      placed: get().placed.filter((item) => item.id !== id),
      selected: get().selected === id ? null : get().selected,
    }),
  drop: (id, x, y) => {
    if (x < -0.04 || x > 1.04 || y < -0.04 || y > 1.04) {
      get().remove(id);
      return;
    }
    get().move(id, Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y)));
  },
}));

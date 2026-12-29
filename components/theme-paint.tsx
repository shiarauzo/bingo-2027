"use client";

import { useEffect } from "react";

export function ThemePaint({ color }: { color: string }) {
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.backgroundColor;
    const prevBody = body.style.backgroundColor;
    html.style.backgroundColor = color;
    body.style.backgroundColor = color;
    html.style.setProperty("--bg", color);

    const metas = [
      ...document.querySelectorAll('meta[name="theme-color"]'),
    ] as HTMLMetaElement[];
    const prev = metas.map((meta) => ({
      meta,
      content: meta.getAttribute("content"),
      media: meta.getAttribute("media"),
    }));
    if (metas.length === 0) {
      const meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      meta.setAttribute("content", color);
      document.head.appendChild(meta);
      metas.push(meta);
    } else {
      for (const meta of metas) {
        meta.setAttribute("content", color);
        meta.removeAttribute("media");
      }
    }

    return () => {
      html.style.backgroundColor = prevHtml;
      body.style.backgroundColor = prevBody;
      for (const item of prev) {
        if (item.content) item.meta.setAttribute("content", item.content);
        if (item.media) item.meta.setAttribute("media", item.media);
      }
    };
  }, [color]);

  return null;
}

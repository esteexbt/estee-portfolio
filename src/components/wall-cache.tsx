"use client";

import { useEffect } from "react";
import type { WallSheet } from "@/lib/media";

type Wall = { stop: () => void };
declare global {
  interface Window {
    startWall?: (cv: HTMLCanvasElement, sheet?: WallSheet, onNeed?: (show: (pic: TexImageSource) => void) => void) => Wall | null;
    loadWall?: (url: string) => Promise<ImageBitmap>;
  }
  interface HTMLCanvasElement {
    wall?: Wall | null;
  }
}

let asked: Promise<void> | undefined;

/** Makes sure public/wall.js is there. On a side page it already is; the first page fetches it. */
export function wallCode() {
  if (window.startWall) return Promise.resolve();
  asked ??= new Promise<void>((done, fail) => {
    const s = document.createElement("script");
    s.src = "/wall.js";
    s.onload = () => done();
    s.onerror = () => {
      asked = undefined;
      fail(new Error("wall.js"));
    };
    document.head.append(s);
  });
  return asked;
}

/** Gets walls ready before they're needed (on the first page, and for the other side). Skips phones
 *  and anyone saving data. */
export function WarmWalls({ sheets }: { sheets: (WallSheet | undefined)[] }) {
  const urls = sheets.flatMap((s) => (s ? [s.small, s.full] : [])).join("|");
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!urls || net?.saveData || !window.matchMedia("(min-width: 768px)").matches) return;
    const go = () => {
      wallCode().then(() => urls.split("|").forEach((u) => window.loadWall?.(u).catch(() => {})), () => {});
    };
    if (document.readyState === "complete") return go();
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, [urls]);
  return null;
}

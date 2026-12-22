"use client";
// The hero's curved walls. The drawing itself is in public/wall.js, which is written straight into the
// page so the wall is up before the rest of the site has loaded. This part looks after it once React
// takes over, and starts it when you arrive from another page.
// With npm run dev the wall is put together here from the separate images, so new ones show up.
import { useEffect, useRef } from "react";
import { wallCode } from "@/components/wall-cache";
import type { WallSheet } from "@/lib/media";

// These match the numbers in scripts/images.mjs and public/wall.js.
const COLS = 6; // columns in the sheet: the first three are the left wall, the last three the right
const ROWS = 18; // tiles per column, enough that the far column (18 rows on screen) needn't repeat
const SHEET_W = 2048; // sheet size in pixels (powers of two, so the GPU can smooth it)
const SHEET_H = 4096;

// How many different images each column gets, [edge, middle, far], for one wall. The far column shows
// the most rows at once, so it gets the most. No image is ever in two columns.
const SPLITS = [
  [9, 18, 18],
  [9, 9, 18],
  [6, 9, 9],
  [6, 6, 9],
  [6, 6, 6],
  [3, 6, 6],
];

/** Which image goes in a column and row, for n images. */
function planner(n: number) {
  const split = SPLITS.find((s) => (s[0] + s[1] + s[2]) * 2 <= n);
  if (!split) return (c: number, row: number) => (c * 5 + row) % Math.max(1, n); // too few to split up
  const sizes = [...split, ...[...split].reverse()]; // the right wall runs from far to edge
  const starts = sizes.map((_, i) => sizes.slice(0, i).reduce((a, b) => a + b, 0));
  return (c: number, row: number) => starts[c] + (row % sizes[c]);
}

/** Packs the images into one sheet of rounded tiles. */
async function buildSheet(srcs: string[], bg: string) {
  const imgs = await Promise.all(
    srcs.map(
      (src) =>
        new Promise<HTMLImageElement | null>((res) => {
          const im = new Image();
          im.decoding = "async";
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = src;
        }),
    ),
  );
  const ok = imgs.filter(Boolean) as HTMLImageElement[];
  const cv = document.createElement("canvas");
  cv.width = SHEET_W;
  cv.height = SHEET_H;
  const x = cv.getContext("2d")!;
  const cw = SHEET_W / COLS;
  const ch = SHEET_H / ROWS;
  const gap = 9;
  const r = 11;
  const at = planner(ok.length);
  for (let c = 0; c < COLS; c++) {
    await new Promise((r) => setTimeout(r)); // a breath between columns, so scrolling and taps stay smooth
    for (let row = 0; row < ROWS; row++) {
      const im = ok[at(c, row)];
      const bx = c * cw + gap;
      const by = row * ch + gap + Math.round(((c * 0.37) % 1) * ch);
      const w = cw - gap * 2;
      const h = ch - gap * 2;
      x.save();
      x.beginPath();
      x.roundRect(bx, by, w, h, r);
      if (by + h > SHEET_H) x.roundRect(bx, by - SHEET_H, w, h, r); // wraps to the top
      x.clip();
      for (const oy of by + h > SHEET_H ? [0, -SHEET_H] : [0]) {
        x.fillStyle = bg;
        x.fillRect(bx, by + oy, w, h);
        if (im) {
          const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
          const iw = im.naturalWidth * s;
          const ih = im.naturalHeight * s;
          x.drawImage(im, bx + (w - iw) / 2, by + oy + (h - ih) * (ih > h * 1.4 ? 0.25 : 0.5), iw, ih);
        }
      }
      x.restore();
    }
  }
  return cv;
}

export function CurvedWall({ images, sheet, className = "" }: { images: string[]; sheet?: WallSheet; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = sheet ? sheet.full : images.join("|");
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let gone = false;
    wallCode().then(() => {
      if (gone) return;
      window.startWall?.(cv, sheet, (show) => {
        const tileBg = getComputedStyle(cv).getPropertyValue("--secondary").trim() || "#eeeeee";
        buildSheet(images, tileBg).then(show);
      });
    }, () => {});
    return () => {
      gone = true;
      cv.wall?.stop();
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // key: a new wall gets a new canvas, so the two sides never mix.
  return <canvas key={key} ref={ref} className={className} aria-hidden suppressHydrationWarning />;
}

"use client";

import { useEffect, useId, useRef } from "react";

const LIP = 15; // how far in from the rim the glass is curved, in pixels
const BEND = 58; // how hard it bends
const SOFT = 5; // how soft the middle is
const TINT = 0.5; // page colour in the middle, only while the plain page is behind (it hushes headlines)
const FRINGE = 7; // how far apart red and blue land, like a prism

const lums = new WeakMap<HTMLImageElement, { d: Uint8ClampedArray; n: number }>();

/** How bright a picture is at one spot (0 to 1), or null if it can't be read yet. */
function picture(el: HTMLImageElement, x: number, y: number) {
  if (!el.complete || !el.naturalWidth) return null;
  const n = 24;
  let map = lums.get(el);
  if (!map) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = n;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    if (!cx) return null;
    cx.drawImage(el, 0, 0, n, n);
    map = { d: cx.getImageData(0, 0, n, n).data, n };
    lums.set(el, map);
  }
  // Work out which part of the picture is at that spot, from how it's fitted to its box.
  const r = el.getBoundingClientRect();
  const css = getComputedStyle(el);
  const fx = r.width / el.naturalWidth, fy = r.height / el.naturalHeight;
  const s = css.objectFit === "contain" ? Math.min(fx, fy) : Math.max(fx, fy);
  const [ox, oy] = css.objectPosition.split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
  const w = el.naturalWidth * (css.objectFit === "fill" ? fx : s), h = el.naturalHeight * (css.objectFit === "fill" ? fy : s);
  const u = (x - r.left - (r.width - w) * ox) / w;
  const v = (y - r.top - (r.height - h) * oy) / h;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  const at = (t: number) => Math.min(n - 1, Math.max(0, Math.floor(t * n)));
  const i = (at(v) * n + at(u)) * 4;
  if (map.d[i + 3] < 140) return null; // see-through here, so look further down
  return (map.d[i] * 0.299 + map.d[i + 1] * 0.587 + map.d[i + 2] * 0.114) / 255;
}

let paint: CanvasRenderingContext2D | null = null;
function colour(css: string) {
  if (css === "rgba(0, 0, 0, 0)" || css === "transparent") return null;
  paint ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!paint) return null;
  paint.clearRect(0, 0, 1, 1);
  paint.fillStyle = css;
  paint.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
  return a < 128 ? null : (r * 0.299 + g * 0.587 + b * 0.114) / 255;
}

/** How bright the page is behind the bar at each spot. Everything is looked up in one pass, so the
 *  browser only has to work out the layout once. */
function behind(bar: Element, spots: [number, number][]) {
  // The big scrolling scene ignores the mouse, which hides its cards from this check too.
  const [mx, my] = spots[spots.length >> 1];
  const stage = document.elementsFromPoint(mx, my).find((e) => e.classList.contains("scene-stage"));
  stage?.classList.add("glass-probe");
  const hits = spots.map(([x, y]) => document.elementsFromPoint(x, y));
  stage?.classList.remove("glass-probe");

  const seen = new Map<Element, number | null>(); // plain colours, worked out once each
  const page = colour(getComputedStyle(bar).getPropertyValue("--background")) ?? 1;
  return spots.map(([x, y], n) => {
    for (const el of hits[n]) {
      if (bar.contains(el)) continue;
      if (!(el instanceof HTMLImageElement) && !seen.has(el)) seen.set(el, colour(getComputedStyle(el).backgroundColor));
      const l = el instanceof HTMLImageElement ? picture(el, x, y) : seen.get(el);
      if (l != null && el.checkVisibility({ opacityProperty: true })) return l;
    }
    return page;
  });
}

/** Turns the bar it sits in into liquid glass: clear, with a rounded lip that bends what's behind it.
 *  Only Chrome, Edge and other Chromium browsers can do this; the rest keep the frosted version. */
export function GlassEdge() {
  const id = `glass${useId().replace(/\W/g, "")}`;
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const root = svg.current;
    const bar = root?.parentElement;
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!root || !bar || !brands?.some((b) => b.brand === "Chromium")) return;

    let last = "";
    const lens = () => {
      const w = Math.round(bar.offsetWidth), h = Math.round(bar.offsetHeight);
      if (!w || !h || last === `${w}x${h}`) return;
      last = `${w}x${h}`;
      // A map of which way each pixel is pushed: red is sideways, green is up and down, 128 is still.
      // Blue says where the rim ends and the calm middle begins.
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const cx = cv.getContext("2d");
      if (!cx) return;
      const img = cx.createImageData(w, h);
      const r = h / 2;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const px = x + 0.5, py = y + 0.5;
          const ax = Math.min(Math.max(px, r), w - r); // nearest point on the pill's middle line
          const dx = px - ax, dy = py - r;
          const d = Math.hypot(dx, dy) || 1;
          const depth = Math.min(1, Math.max(0, 1 - (r - d) / LIP)); // 1 at the rim, 0 past the lip
          const push = 1 - Math.sqrt(1 - depth * depth); // the curve of a round lip
          const i = (y * w + x) * 4;
          img.data[i] = 128 - (dx / d) * push * 127;
          img.data[i + 1] = 128 - (dy / d) * push * 127;
          img.data[i + 2] = depth * 255; // how close to the rim
          img.data[i + 3] = 255;
        }
      }
      cx.putImageData(img, 0, 0);
      const map = root.querySelector("feImage")!;
      map.setAttribute("href", cv.toDataURL());
      for (const el of [root.querySelector("filter")!, map]) {
        el.setAttribute("width", String(w));
        el.setAttribute("height", String(h));
      }
      bar.style.setProperty("--lens", `url(#${id})`);
      bar.dataset.liquid = "";
    };

    let raf = 0;
    const tones = () => {
      raf = 0;
      let plain = true;
      const labels = [...bar.querySelectorAll<HTMLElement>(".nav-glass")].filter((el) => el.offsetWidth);
      if (!labels.length) return;
      const across = [0.1, 0.35, 0.65, 0.9];
      const light = behind(
        bar,
        labels.flatMap((el) => {
          const r = el.getBoundingClientRect();
          return across.map((t): [number, number] => [r.left + r.width * t, r.top + r.height / 2]);
        }),
      );
      for (const [n, el] of labels.entries()) {
        const l = light.slice(n * across.length, (n + 1) * across.length).reduce((a, b) => a + b, 0) / across.length;
        // A label over the page's own colour keeps its own colour. The gap stops it flickering midway.
        const was = el.dataset.tone;
        const dark = was === "on-dark" ? l < 0.6 : l < 0.5;
        const own = dark === (bar.closest("[data-side]")?.getAttribute("data-side") === "estee") && (l > 0.9 || l < 0.12);
        const tone = own ? "" : dark ? "on-dark" : "on-light";
        if (tone) plain = false;
        if (was !== tone) el.dataset.tone = tone;
      }
      bar.style.setProperty("--glass-tint", String(plain ? TINT : 0));
    };
    const soon = () => {
      if (!raf) raf = window.setTimeout(tones, 90);
    };

    lens();
    soon();
    const ro = new ResizeObserver(() => {
      lens();
      soon();
    });
    ro.observe(bar);
    window.addEventListener("scroll", soon, { passive: true });
    const settle = window.setInterval(soon, 250); // things that move without scrolling, like the scene settling
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", soon);
      clearInterval(settle);
      clearTimeout(raf);
      bar.style.removeProperty("--lens");
      bar.style.removeProperty("--glass-tint");
      delete bar.dataset.liquid;
    };
  }, [id]);

  const only = (r: number, g: number, b: number) => `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
  return (
    <svg ref={svg} className="pointer-events-none absolute size-0" aria-hidden>
      <filter id={id} x="0" y="0" width="1" height="1" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
        {/* Red, green and blue bend by slightly different amounts, then go back together. */}
        <feDisplacementMap in="SourceGraphic" in2="map" scale={BEND - FRINGE} xChannelSelector="R" yChannelSelector="G" result="r1" />
        <feColorMatrix in="r1" values={only(1, 0, 0)} result="r" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={BEND} xChannelSelector="R" yChannelSelector="G" result="g1" />
        <feColorMatrix in="g1" values={only(0, 1, 0)} result="g" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={BEND + FRINGE} xChannelSelector="R" yChannelSelector="G" result="b1" />
        <feColorMatrix in="b1" values={only(0, 0, 1)} result="b" />
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" result="rim" />
        {/* The middle is only softened and lightly tinted, so the labels stay easy to read. */}
        <feGaussianBlur in="SourceGraphic" stdDeviation={SOFT} result="soft" />
        <feFlood floodColor="var(--background)" style={{ floodOpacity: "var(--glass-tint, 0)", transition: "flood-opacity 0.25s" }} result="tint" />
        <feMerge result="body">
          <feMergeNode in="soft" />
          <feMergeNode in="tint" />
        </feMerge>
        <feColorMatrix in="map" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 -1.7 0 1.12" result="middle" />
        <feComposite in="body" in2="middle" operator="in" result="calm" />
        <feMerge>
          <feMergeNode in="rim" />
          <feMergeNode in="calm" />
        </feMerge>
      </filter>
    </svg>
  );
}

import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

// Looks for files you dropped into public/assets/projects/<slug>/
const root = path.join(process.cwd(), "public", "assets", "projects");
const imgExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

export type Media = { cover?: string; loop?: string; screens: string[] };

export function getMedia(slug: string): Media {
  const dir = path.join(root, slug);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir);
  } catch {
    return { screens: [] };
  }
  const url = (f: string) => `/assets/projects/${slug}/${f}`;
  const cover = files.find((f) => f.startsWith("cover") && imgExt.includes(path.extname(f).toLowerCase()));
  const loop = files.find((f) => f.startsWith("loop") && [".mp4", ".webm"].includes(path.extname(f).toLowerCase()));
  const screens = files
    .filter((f) => f.startsWith("screen") && imgExt.includes(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map(url);
  return { cover: cover && url(cover), loop: loop && url(loop), screens };
}

/** The small copy of an image for walls and cards, if there is one (public/assets/thumbs/<slug>/). */
export function thumb(src: string) {
  const small = src.replace("/assets/projects/", "/assets/thumbs/").replace(/\.\w+$/, ".webp");
  return fs.existsSync(path.join(process.cwd(), "public", small)) ? small : src;
}

/** The hero wall's own tiny copy (made by scripts/images.mjs), or the card copy. */
export function wallImage(src: string) {
  const small = src.replace("/assets/projects/", "/assets/wall/").replace(/\.\w+$/, ".webp");
  return fs.existsSync(path.join(process.cwd(), "public", small)) ? small : thumb(src);
}

export type WallSheet = { small: string; full: string };

/** The ready-made wall for a side (baked by scripts/images.mjs on each build). While you're editing
 *  with npm run dev, the wall is put together from the images instead, so new ones show up. */
export function wallSheet(side: string): WallSheet | undefined {
  if (process.env.NODE_ENV !== "production") return undefined;
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/assets/wall/sheets.json"), "utf8"))[side];
  } catch {
    return undefined;
  }
}

/** The wall's drawing code, without its comments, to write into the page. */
export function wallScript() {
  return fs.readFileSync(path.join(process.cwd(), "public", "wall.js"), "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\n\s*/g, "\n");
}

/** A lighter copy of your portrait for small spots (<name>-700.webp), if there is one. */
export function smallPhoto(src: string) {
  const small = src.replace(/\.webp$/, "-700.webp");
  return fs.existsSync(path.join(process.cwd(), "public", small)) ? small : src;
}

/** Lets phones pick a smaller copy of a big image (made by scripts/images.mjs). */
export function sizesFor(src: string, sizes: string) {
  const mid = src.replace("/assets/projects/", "/assets/mid/").replace(/\.\w+$/, ".webp");
  if (!fs.existsSync(path.join(process.cwd(), "public", mid))) return {};
  try {
    const { width } = imageSize(fs.readFileSync(path.join(process.cwd(), "public", src)));
    return { srcSet: `${mid} 900w, ${src} ${width}w`, sizes };
  } catch {
    return {};
  }
}

export function youtubeId(link?: string) {
  if (!link) return null;
  const m = link.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/** The address that plays a YouTube link inside the site. */
export function youtubeEmbed(link?: string) {
  const id = youtubeId(link);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : undefined;
}

// Width / height of an image in /public, read at build time, so layouts can keep the photo's true shape.
export function photoRatio(src: string) {
  try {
    const { width, height } = imageSize(fs.readFileSync(path.join(process.cwd(), "public", src)));
    return width && height ? width / height : 1;
  } catch {
    return 1;
  }
}

// Makes the small copies of your images that keep the site fast. Runs by itself before every build.
//   public/assets/thumbs  cards (kept in the repo)
//   public/assets/wall    the curved walls in the hero (made fresh on each build)
//   public/assets/mid     project pages on phones (made fresh on each build)
//   public/assets/og      the picture shown when a project link is shared (made fresh on each build)
// Only missing or outdated files are made. If anything fails, the site uses the full images instead.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const A = path.join(process.cwd(), "public", "assets");
const src = path.join(A, "projects");
const isImg = (f) => /\.(jpe?g|png|webp)$/i.test(f);

const fresh = (from, to) => fs.existsSync(to) && fs.statSync(to).mtimeMs >= fs.statSync(from).mtimeMs;
const out = (kind, slug, name) => {
  fs.mkdirSync(path.join(A, kind, slug), { recursive: true });
  return path.join(A, kind, slug, name);
};

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.log("images: sharp isn't available, so the full images will be used.");
  process.exit(0);
}

let made = 0;
async function one(slug, f) {
  const from = path.join(src, slug, f);
  const base = f.replace(/\.\w+$/, "");
  try {
    const { width: w, height: h } = await sharp(from).metadata();
    const thumb = out("thumbs", slug, `${base}.webp`);
    if (!fs.existsSync(thumb)) {
      await sharp(from).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 74 }).toFile(thumb);
      made++;
    }
    const wall = out("wall", slug, `${base}.webp`);
    if (!fresh(from, wall)) {
      // Same crop as the wall uses: tall pictures keep more of their top.
      const W = 324, H = 210;
      const s = Math.max(W / w, H / h);
      const iw = Math.max(W, Math.round(w * s)), ih = Math.max(H, Math.round(h * s));
      await sharp(from)
        .resize(iw, ih)
        .extract({ left: Math.round((iw - W) / 2), top: Math.round((ih - H) * (ih > H * 1.4 ? 0.25 : 0.5)), width: W, height: H })
        .webp({ quality: 72 })
        .toFile(wall);
      made++;
    }
    const mid = out("mid", slug, `${base}.webp`);
    if (w > 1000 && !fresh(from, mid)) {
      await sharp(from).resize({ width: 900 }).webp({ quality: 78 }).toFile(mid);
      made++;
    }
    if (base.startsWith("cover")) {
      fs.mkdirSync(path.join(A, "og"), { recursive: true });
      const og = path.join(A, "og", `${slug}.jpg`);
      if (!fresh(from, og)) {
        await sharp(from).resize(1200, 630, { fit: "cover", position: "top" }).flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(og);
        made++;
      }
    }
  } catch (e) {
    console.log(`images: skipped ${slug}/${f} (${e.message})`);
  }
}

const jobs = fs
  .readdirSync(src, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) => fs.readdirSync(path.join(src, d.name)).filter(isImg).map((f) => [d.name, f]));
const next = async () => {
  for (let j; (j = jobs.pop()); ) await one(...j);
};
await Promise.all([next(), next(), next(), next()]);
console.log(`images: ${made} small copies made`);

// The hero walls, each baked into one ready-made picture so it shows as soon as the page opens.
// A tiny version shows first and the sharp one replaces it. If you change the layout numbers here,
// change them in src/components/curved-wall.tsx too.
const COLS = 6, ROWS = 18, SHEET_W = 2048, SHEET_H = 4096;
const SPLITS = [[9, 18, 18], [9, 9, 18], [6, 9, 9], [6, 6, 9], [6, 6, 6], [3, 6, 6]];

function planner(n) {
  const split = SPLITS.find((s) => (s[0] + s[1] + s[2]) * 2 <= n);
  if (!split) return (c, row) => (c * 5 + row) % Math.max(1, n);
  const sizes = [...split, ...[...split].reverse()];
  const starts = sizes.map((_, i) => sizes.slice(0, i).reduce((a, b) => a + b, 0));
  return (c, row) => starts[c] + (row % sizes[c]);
}

/** Same order as poolFor() in src/lib/pool.ts: one image per project at a time. */
function poolOf(side) {
  const lists = side.projects.map(({ slug }) => {
    let files = [];
    try {
      files = fs.readdirSync(path.join(src, slug)).filter(isImg);
    } catch {}
    const screens = files.filter((f) => f.startsWith("screen")).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const cover = files.find((f) => f.startsWith("cover"));
    return [...screens, cover && !cover.includes("cover-set") ? cover : null]
      .filter(Boolean)
      .map((f) => path.join(A, "wall", slug, f.replace(/\.\w+$/, ".webp")))
      .filter((f) => fs.existsSync(f));
  });
  const all = [];
  for (let i = 0; i < Math.max(0, ...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) all.push(l[i]);
  return all;
}

async function sheet(pics) {
  const cw = SHEET_W / COLS, ch = SHEET_H / ROWS, gap = 9;
  const w = Math.round(cw - gap * 2), h = Math.round(ch - gap * 2);
  const corners = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="11"/></svg>`);
  const tiles = await Promise.all(pics.map((f) => sharp(f).resize(w, h, { fit: "cover" }).ensureAlpha().composite([{ input: corners, blend: "dest-in" }]).png({ compressionLevel: 1 }).toBuffer()));
  const at = planner(pics.length);
  const layers = [];
  for (let c = 0; c < COLS; c++) {
    for (let row = 0; row < ROWS; row++) {
      const input = tiles[at(c, row)];
      const left = Math.round(c * cw + gap);
      const top = Math.round(row * ch + gap) + Math.round(((c * 0.37) % 1) * ch);
      if (top + h <= SHEET_H) layers.push({ input, left, top });
      else {
        // Runs off the bottom, so the rest comes back in at the top.
        const keep = Math.max(0, Math.min(h, SHEET_H - top));
        if (keep) layers.push({ input: await sharp(input).extract({ left: 0, top: 0, width: w, height: keep }).png().toBuffer(), left, top });
        layers.push({ input: await sharp(input).extract({ left: 0, top: keep, width: w, height: h - keep }).png().toBuffer(), left, top: Math.max(0, top - SHEET_H) });
      }
    }
  }
  return sharp({ create: { width: SHEET_W, height: SHEET_H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png({ compressionLevel: 1 }).toBuffer();
}

const dir = path.join(A, "wall");
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (/^sheet-|^sheets\.json$/.test(f)) fs.rmSync(path.join(dir, f), { force: true });
try {
  const ts = (await import("typescript")).default;
  const code = ts.transpileModule(fs.readFileSync("src/content/site.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const { sides } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
  const list = {};
  for (const [key, side] of Object.entries(sides)) {
    const pics = poolOf(side);
    if (!pics.length) continue;
    const big = await sheet(pics);
    const save = async (name, buf) => {
      // The name changes when the picture does, so browsers can keep it for good.
      const f = `sheet-${key}-${name}-${createHash("sha256").update(buf).digest("hex").slice(0, 10)}.webp`;
      fs.writeFileSync(path.join(dir, f), buf);
      console.log(`images: ${f} ${Math.round(buf.length / 1024)} KB`);
      return `/assets/wall/${f}`;
    };
    list[key] = {
      small: await save("small", await sharp(big).resize(512, 1024).webp({ quality: 50, alphaQuality: 60 }).toBuffer()),
      full: await save("full", await sharp(big).webp({ quality: 66, alphaQuality: 80, effort: 5 }).toBuffer()),
    };
  }
  fs.writeFileSync(path.join(dir, "sheets.json"), JSON.stringify(list));
} catch (e) {
  console.log(`images: walls not baked, the site will build them in the browser instead (${e.message})`);
}

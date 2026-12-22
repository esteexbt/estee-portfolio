// Makes the small copies of your images that keep the site fast. Runs by itself before every build.
//   public/assets/thumbs  cards (kept in the repo)
//   public/assets/wall    the curved walls in the hero (made fresh on each build)
//   public/assets/mid     project pages on phones (made fresh on each build)
//   public/assets/og      the picture shown when a project link is shared (made fresh on each build)
// Only missing or outdated files are made. If anything fails, the site uses the full images instead.
import fs from "node:fs";
import path from "node:path";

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

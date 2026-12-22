// Shares the work out so the same picture doesn't keep coming back.
// Every image on a side goes into one pool. Each part of the page asks the dealer for the number
// it needs and always gets the images that have been used least so far, from as many different
// projects as possible. A picture only comes back once every other one has had a turn.
import { getMedia, photoRatio } from "@/lib/media";
import type { Project, Side } from "@/content/site";

export type Pick = { project: Project; src?: string };

/** Projects with a cover image. The others stay off the page until their cover is added. */
export const shown = (side: Side) => side.projects.filter((p) => getMedia(p.slug).cover);

/** An image's own shape (width / height), kept between a portrait card and a wide one. */
export const shape = (src?: string) => (src ? Math.min(1.8, Math.max(0.75, photoRatio(src))) : 4 / 3);

/** Every image on this side, one project at a time, so neighbours come from different projects. */
export function poolFor(side: Side): Pick[] {
  const lists = side.projects.map((project) => {
    const m = getMedia(project.slug);
    // A "cover-set" is several of the project's own images side by side, so it only goes on project cards.
    const cover = m.cover?.includes("cover-set") ? undefined : m.cover;
    return [...m.screens, cover].filter(Boolean).map((src) => ({ project, src: src as string }));
  });
  const out: Pick[] = [];
  const most = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < most; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

export function dealer(side: Side) {
  const real = poolFor(side);
  // No images at all yet: fall back to the drawn covers.
  const pool: Pick[] = real.length ? real : side.projects.map((project) => ({ project }));
  const used = new Map<Pick, number>(pool.map((p) => [p, 0]));
  const misfit = (p: Pick, want?: "tall" | "wide") => !!want && !!p.src && (want === "tall" ? photoRatio(p.src) > 1.4 : photoRatio(p.src) < 1.15);
  const count = (p: Pick) => used.set(p, (used.get(p) ?? 0) + 1);

  return {
    /** Counts images that are already on the page (the project covers), so they get dealt last. */
    mark(srcs: (string | undefined)[]) {
      for (const p of pool) if (p.src && srcs.includes(p.src)) count(p);
    },
    /** Set want to "tall" or "wide" to get images that suit the card, so less gets cropped off. */
    deal(n: number, want?: "tall" | "wide"): Pick[] {
      const out: Pick[] = [];
      const perProject = new Map<string, number>();
      while (out.length < n && pool.length) {
        const left = pool.filter((p) => !out.includes(p));
        const from = left.length ? left : pool;
        let best = from[0];
        let bestScore = Infinity;
        for (const p of from) {
          // Least used first, then whichever project shows least in this group.
          const score = (used.get(p) ?? 0) * 1000 + (misfit(p, want) ? 500 : 0) + (perProject.get(p.project.slug) ?? 0);
          if (score < bestScore) {
            best = p;
            bestScore = score;
          }
        }
        out.push(best);
        count(best);
        perProject.set(best.project.slug, (perProject.get(best.project.slug) ?? 0) + 1);
      }
      return out;
    },
  };
}

// The hero, after the "Rolling" reference: a centred intro with a wall of work on each edge.
// The walls are drawn by CurvedWall, which bends the pictures themselves into a C. Phones get
// two simple rows of work under the intro instead.
import { ArrowRight, Video } from "lucide-react";
import Link from "next/link";
import { Media, kindFor, type ArtKind } from "@/components/art";
import { InViewClass } from "@/components/fx";
import { CurvedWall } from "@/components/curved-wall";
import { getMedia } from "@/lib/media";
import type { Side } from "@/content/site";

type Tile = { key: string; src?: string; name: string; tint: string; seed: string; kind: ArtKind; ratio: number; tilt: number };

const RATIOS = [4 / 3, 1, 16 / 10, 3 / 4, 4 / 3, 5 / 4];

function tilesFor(side: Side, col: number, count: number): Tile[] {
  // Projects with real images show twice as often as the ones still on drawn covers.
  const withImg = side.projects.filter((p) => getMedia(p.slug).cover);
  const rest = side.projects.filter((p) => !getMedia(p.slug).cover);
  const ps = [...withImg, ...rest, ...withImg];
  return Array.from({ length: count }, (_, i) => {
    const p = ps[(i * 3 + col * 5) % ps.length];
    const n = i + col * count;
    const m = getMedia(p.slug);
    return {
      key: `${p.slug}-${col}-${i}`,
      src: m.cover,
      name: p.name,
      tint: p.tint,
      seed: `wall-${side.key}-${col}-${i}`,
      kind: kindFor(p.kind, n),
      ratio: RATIOS[n % RATIOS.length],
      tilt: ((n * 37) % 7) - 3,
    };
  });
}

export function WallsHero({ side }: { side: Side }) {
  const first = side.contact[0];
  // Every real project image on this side, for the curved walls.
  const wallImages = side.projects.flatMap((p) => {
    const m = getMedia(p.slug);
    return [m.cover, ...m.screens].filter(Boolean) as string[];
  });
  const mobileRows = [tilesFor(side, 7, 8), tilesFor(side, 8, 8)];
  return (
    <InViewClass className="walls-hero relative isolate flex flex-col overflow-hidden" activeClass="walls-on">
      <CurvedWall images={wallImages} className="pointer-events-none absolute inset-0 -z-10 hidden size-full md:block" />

      <div className="hero-copy relative mx-auto flex w-full max-w-[1000px] flex-1 flex-col items-center justify-center px-5 pt-24 pb-10 text-center md:pb-[6svh] md:pt-0">
        <div className="relative">
          <div className="hero-avatar overflow-hidden rounded-full bg-primary">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={side.photo} alt={side.photoAlt} fetchPriority="high" decoding="async" className="size-full object-cover object-center" />
          </div>
        </div>
        <div className="mt-4 text-[13px] font-medium text-muted-foreground">{side.fullName}</div>
        <h1 className="hero-title mt-3 font-normal leading-[1.04] tracking-[-0.05em] text-foreground/75">
          <span className="block">{side.headline[0]}</span>
          <span className="block">{side.headline[1]}</span>
        </h1>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href={first.href} target={first.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="pill pill-dark">
            <Video className="size-4 fill-[#ffd23f] text-[#ffd23f]" />
            {first.label}
          </Link>
          <Link href="#contact" className="pill pill-light">
            Start a project <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-4 font-mono text-[10.5px] text-muted-foreground">{side.since}</div>
      </div>

      <div className="flex flex-col gap-2.5 pb-10 md:hidden" aria-hidden>
        {mobileRows.map((row, r) => (
          <div key={r} className="overflow-hidden">
            <div className="mrow-track flex w-max gap-2.5" style={{ animationDirection: r ? "reverse" : "normal" }}>
              {[0, 1].map((copy) =>
                row.map((t) => (
                  <div key={`${copy}-${t.key}`} className="h-28 overflow-hidden rounded-lg" style={{ aspectRatio: 4 / 3 }}>
                    <Media src={t.src} alt="" seed={`m-${t.seed}-${copy}`} name={t.name} tint={t.tint} kind={t.kind} ratio={4 / 3} />
                  </div>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
    </InViewClass>
  );
}

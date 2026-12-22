// One side of the site, after the two references: the "Rolling" hero, then the Pallet Ross story
// where one stack of work travels through pinned screens, then the sections that scroll normally.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Clapperboard, Code2, Layers, MousePointer2, Palette, PenTool, Play, Sparkles, Type, Zap } from "lucide-react";
import { Nav } from "@/components/nav";
import { WallsHero } from "@/components/walls-hero";
import { Btn, TextLink } from "@/components/btn";
import { Media, kindFor } from "@/components/art";
import { CopyLine, InViewClass, PageProgress, Rail, ReelCard, Shrink, VideoCard, type CardData } from "@/components/fx";
import { Scene, Words, type Screen } from "@/components/scene";
import { BlurFade } from "@/components/ui/blur-fade";
import { smallPhoto, getMedia, thumb, youtubeEmbed } from "@/lib/media";
import { dealer, shape, shown, type Pick } from "@/lib/pool";
import { sides, type Project, type SideKey } from "@/content/site";
import { logos } from "@/content/logos";

/** Grey footer with link columns, like the end of the reference. */
export function Footer({ sideKey }: { sideKey: SideKey }) {
  const side = sides[sideKey];
  const other = sides[sideKey === "estee" ? "chimbuzor" : "estee"];
  const base = `/${sideKey}`;
  const cols: [string, [string, string][]][] = [
    ["Pages", [["Work", `${base}#work`], ["Services", `${base}#services`], ["About", `${base}#about`], ["Reel", `${base}#reel`]]],
    ["Work", shown(side).filter((p) => p.featured).slice(0, 4).map((p) => [p.name, `${base}/work/${p.slug}`] as [string, string])],
    ["Find me", side.socials.map((s) => [s.label, s.href] as [string, string])],
  ];
  return (
    <footer className="site-foot mt-4 rounded-t-[32px] px-[clamp(16px,4vw,48px)] pt-14 pb-10">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.03em]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={smallPhoto(side.photo)} alt={side.photoAlt} width={28} height={28} loading="lazy" decoding="async" className="size-7 rounded-full object-cover object-center" />
              {side.fullName}
            </div>
            <p className="mt-3 max-w-[280px] text-[14.5px] leading-relaxed text-muted-foreground">{side.intro}</p>
            <div className="mt-5">
              <TextLink href={`/${other.key}`}>Visit the {other.label} side</TextLink>
            </div>
          </div>
          {cols.map(([title, links]) => (
            <div key={title}>
              <div className="mb-4 text-[13px] font-medium text-muted-foreground">{title}</div>
              <ul className="space-y-3.5 text-[15px] md:space-y-2.5 md:text-[14.5px]">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="tap text-foreground/80 transition-colors hover:text-accent">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-3 border-t pt-6 text-[13px] text-muted-foreground">
          <span>{side.fullName}. Design by Estee.</span>
          <span>{side.since}</span>
        </div>
      </div>
    </footer>
  );
}

function H2({ a, b, className = "" }: { a: string; b: string; className?: string }) {
  return (
    <h2 className={`h2 font-medium leading-[1.04] tracking-[-0.045em] ${className}`}>
      {a}
      <br />
      <span className="text-muted-foreground">{b}</span>
    </h2>
  );
}

function Label({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`mb-4 flex items-center gap-2 text-[13.5px] font-medium tracking-[-0.01em] text-muted-foreground ${className}`}>
      <span className="size-1.5 rounded-full bg-[var(--hot)]" />
      {children}
    </div>
  );
}

/** Places a block on a pinned screen: x and y are the block's centre (or its left edge with
 *  left), as a share of the screen. On phones the blocks simply stack. */
function At({ x, y, w, children, className = "", left }: { x: number; y: number; w?: string; children: ReactNode; className?: string; left?: boolean }) {
  return (
    <div className={`s-at ${left ? "s-left" : ""} ${className}`} style={{ "--x": x, "--y": y, "--w": w ?? "auto" } as CSSProperties}>
      {children}
    </div>
  );
}

function Bubble({ children, x, y, r = 0 }: { children: string; x: number; y: number; r?: number }) {
  return (
    <At x={x} y={y} className="s-deco">
      <span className="bubble inline-flex h-9 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-medium" style={{ rotate: `${r}deg` }}>
        {children}
      </span>
    </At>
  );
}

function Icon({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <At x={x} y={y} className="s-deco">
      <span className="grid size-12 place-items-center rounded-2xl border bg-[var(--card)] text-foreground/70 shadow-[var(--shadow)]">{children}</span>
    </At>
  );
}

const wrap = "mx-auto w-full max-w-[1240px] px-[clamp(16px,4vw,48px)]";

function card(sideKey: SideKey, p: Project, i: number, tag = ""): CardData {
  const m = getMedia(p.slug);
  return {
    key: `${tag}${p.slug}-${i}`,
    href: `/${sideKey}/work/${p.slug}`,
    src: m.cover,
    name: p.name,
    tint: p.tint,
    seed: `${tag}${sideKey}-${p.slug}-${i}`,
    kind: kindFor(p.kind, i),
    line: p.line,
  };
}

/** A card for one dealt image, linking to the project it came from. */
function dealt(sideKey: SideKey, p: Pick, i: number, tag: string): CardData {
  return { ...card(sideKey, p.project, i, tag), src: p.src && thumb(p.src) };
}

function Tile({ c, ratio = 4 / 3 }: { c: CardData; ratio?: number }) {
  return <Media src={c.src} alt={c.name} seed={c.seed} name={c.name} tint={c.tint} kind={c.kind} ratio={ratio} />;
}

const TOOLS = [PenTool, Type, Layers, MousePointer2, Sparkles, Zap, Palette, Play, Code2, Clapperboard];

/** Splits items into the fewest rows that fit `max` across, with row sizes as even as they can be
 *  (bigger rows first), so a last row never holds one lonely card: 7 at 6 across is 4 + 3. */
function evenRows<T>(items: T[], max: number): T[][] {
  const rows = Math.max(1, Math.ceil(items.length / max));
  const base = Math.floor(items.length / rows);
  const extra = items.length % rows;
  const out: T[][] = [];
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const size = base + (r < extra ? 1 : 0);
    out.push(items.slice(i, i + size));
    i += size;
  }
  return out;
}

export function SidePage({ sideKey }: { sideKey: SideKey }) {
  const side = sides[sideKey];
  const other = sides[sideKey === "estee" ? "chimbuzor" : "estee"];
  const ps = shown(side);
  // Story cards go two to a row, so an odd one out joins the slider below.
  const allFeatured = ps.filter((p) => p.featured);
  const featured = allFeatured.slice(0, allFeatured.length - (allFeatured.length % 2));
  const more = [...allFeatured.slice(featured.length), ...ps.filter((p) => !p.featured)];
  const behance = side.socials.find((s) => s.label === "Behance")?.href ?? "https://www.behance.net/esteexbt";

  // Every group of pictures below is dealt from one pool, so nothing repeats until it has all been
  // shown. The covers are already on the project cards, so they go to the back of the queue.
  const d = dealer(side);
  d.mark(ps.map((p) => getMedia(p.slug).cover));
  const deal = (n: number, tag: string, want?: "tall" | "wide") => d.deal(n, want).map((p, i) => dealt(sideKey, p, i, tag));
  const stack = deal(7, "st", "tall");
  const shrinkTiles = deal(8, "g", "wide");
  const rows = [deal(12, "row0"), deal(12, "row1")];
  const [hello] = deal(1, "hi");
  const stickers = deal(side.marquee.length, "tk");
  // Phones show a short row of cards on five screens instead of the moving stack.
  const phone = dealer(side);
  phone.deal(16); // the ones already in the phone hero's two rows
  phone.mark(ps.map((p) => getMedia(p.slug).cover));
  const phoneRows = [4, 4, 4, 4, 6].map((n, r) => phone.deal(n, "tall").map((p, i) => dealt(sideKey, p, i, `ph${r}`)));

  const screens: Screen[] = [
    {
      key: "home",
      node: (
        <>
          <At x={0.5} y={0.2} w="min(900px, 86vw)" className="text-center">
            <H2 a="Brands, products and motion," b="all in one place." className="s-h2" />
          </At>
          <Bubble x={0.2} y={0.5} r={-6}>{side.services[0].title}</Bubble>
          <Bubble x={0.81} y={0.47} r={5}>{side.services[1].title}</Bubble>
          <Bubble x={0.77} y={0.75} r={-4}>{side.services[2].title}</Bubble>
          <At x={0.5} y={0.87} w="min(520px, 90vw)" className="text-center">
            <p className="s-p mx-auto max-w-[440px] text-muted-foreground">{side.intro}</p>
            <div className="mt-4 flex justify-center">
              <Link href="#work" className="pill pill-dark">
                Explore the work <ArrowRight className="size-4" />
              </Link>
            </div>
          </At>
        </>
      ),
    },
    {
      key: "showcase",
      node: (
        <>
          <At x={0.07} y={0.42} w="min(700px, 46vw)" left>
            <Label>Showcase</Label>
            <h2 className="s-h1 font-medium leading-[1.02] tracking-[-0.05em]">
              Brands that launch,
              <br />
              <span className="text-[var(--line2)]">products that ship,</span>
              <br />
              videos that move.
            </h2>
            <p className="s-p mt-5 max-w-[420px] text-muted-foreground">
              {side.audience} {side.available[1]}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Btn href="#work">Explore the work</Btn>
              <Btn href="#reel" outline>
                Watch the reel
              </Btn>
            </div>
          </At>
          <Bubble x={0.6} y={0.3} r={-5}>New work</Bubble>
          <Bubble x={0.9} y={0.38} r={6}>{`${side.label} side`}</Bubble>
        </>
      ),
    },
    {
      key: "reel",
      node: (
        <>
          <At x={0.07} y={0.17} w="min(620px, 60vw)" left>
            <H2 a="See the work" b="when it moves." className="s-h2" />
          </At>
          <Bubble x={0.6} y={0.14} r={4}>Showreel</Bubble>
          <At x={0.5} y={0.63} w="min(86vw, 130svh)">
            <ReelCard
              title={side.reel.title}
              note={side.reel.note}
              embed={youtubeEmbed(side.reel.video)}
              photo={smallPhoto(side.cutout ?? side.photo)}
              photoAlt={side.photoAlt}
              focus={side.photoFocus ?? { x: 0.5, y: 0.35 }}
            />
          </At>
        </>
      ),
    },
    {
      key: "names",
      node: (
        <At x={0.5} y={0.5} w="min(1180px, 90vw)" className="text-center">
          <Label className="justify-center">Brands I&apos;ve worked with</Label>
          {/* One layout per screen size (6, 4 or 3 across at most), each split evenly across its rows */}
          {[6, 4, 3].map((max) => {
            const rows = evenRows(side.workedOn, max);
            return (
            <div key={max} className={`logo-grid logo-grid-${max} mt-3 flex-col gap-3.5`} style={{ "--per": rows[0]?.length ?? 1 } as CSSProperties}>
              {rows.map((row, ri) => (
                <div key={ri} className="flex justify-center gap-3.5">
                  {row.map((n) => {
                    const l = logos[n] ?? {};
                    const inner = l.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.src} alt={n} loading="lazy" decoding="async" className="max-h-[58%] object-contain" style={{ width: `${(l.w ?? 0.5) * 100}%` }} />
                    ) : (
                      <span className="logo-name px-3 leading-tight font-semibold tracking-[-0.03em] text-[#141414]">{n}</span>
                    );
                    const cls = "logo-card grid place-items-center overflow-hidden rounded-[16px] sm:rounded-[18px]";
                    const style = l.bg ? { background: l.bg } : undefined;
                    const proj = l.slug && ps.find((p) => p.slug === l.slug);
                    return proj ? (
                      <Link key={n} href={`/${sideKey}/work/${proj.slug}`} aria-label={`${n}: see the project`} className={`${cls} logo-card-link`} style={style}>
                        {inner}
                      </Link>
                    ) : (
                      <div key={n} className={cls} style={style}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            );
          })}
        </At>
      ),
    },
    {
      key: "sentence",
      node: (
        <>
          <At x={0.5} y={0.43} w="min(1200px, 94vw)" className="s-sentence text-center font-medium tracking-[-0.05em]">
            <div>
              <Words text="I design the brand," />
            </div>
            <div className="s-gap-row">
              <span className="text-right">
                <Words text="build the" />
              </span>
              <span />
              <span className="text-left">
                <Words text="product" accent />
              </span>
            </div>
            <div>
              <Words text="and cut the launch video." />
            </div>
          </At>
          <Icon x={0.12} y={0.24}>
            <Palette className="size-5" />
          </Icon>
          <Icon x={0.88} y={0.22}>
            <Code2 className="size-5" />
          </Icon>
          <Icon x={0.9} y={0.74}>
            <Clapperboard className="size-5" />
          </Icon>
          <Bubble x={0.14} y={0.76} r={-5}>One person</Bubble>
          <Bubble x={0.5} y={0.86} r={3}>End to end</Bubble>
        </>
      ),
    },
    {
      key: "about",
      node: (
        <At x={0.05} y={0.46} w="min(470px, 27vw)" left>
          <div className="rounded-[26px] border bg-[var(--card)] p-6 shadow-[var(--shadow)]">
            <div className="flex items-center gap-3">
              <span className="size-11 overflow-hidden rounded-full bg-primary">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={smallPhoto(side.photo)} alt="" loading="lazy" className="size-full object-cover" />
              </span>
              <div>
                <div className="text-[15px] font-semibold">{side.fullName}</div>
                <div className="text-[12.5px] text-muted-foreground">{side.since}</div>
              </div>
            </div>
            <p className="s-about mt-5 font-medium leading-[1.35] tracking-[-0.02em]">
              <Words text={side.about} fast />
            </p>
          </div>
        </At>
      ),
    },
    {
      key: "folder",
      node: (
        <>
          <At x={0.07} y={0.42} w="min(440px, 36vw)" left>
            <H2 a="Everything," b="in one folder." className="s-h2" />
            <p className="s-p mt-5 max-w-[360px] text-muted-foreground">{ps.length} projects across brand, product and motion. Open any card for the full story.</p>
            <div className="mt-6">
              <Btn href="#work">Explore all work</Btn>
            </div>
            <div className="mt-8 grid w-max grid-cols-4 gap-2 text-foreground/60">
              {TOOLS.slice(0, 8).map((I, i) => (
                <span key={i} className="grid size-10 place-items-center rounded-xl border">
                  <I className="size-4" strokeWidth={1.5} />
                </span>
              ))}
            </div>
          </At>
          <div className="s-folder s-deco">
            <div className="s-folder-tabs">
              <span className="s-tab s-tab-on">{side.label} work</span>
              <span className="s-tab">{ps.length} projects</span>
            </div>
            <div className="s-folder-body" />
          </div>
        </>
      ),
    },
  ];

  return (
    <div data-side={sideKey} className="min-h-screen bg-background text-foreground">
      <Nav side={side} other={other} />
      <PageProgress />
      <WallsHero side={side} />

      <main>
        <Scene
          cards={stack}
          phoneRows={phoneRows}
          screens={screens}
          anchors={[
            { id: "reel", step: 2 },
            { id: "about", step: 5 },
          ]}
        />

        {/* Work: two drifting rows with the heading between them */}
        <InViewClass className="pt-24 sm:pt-32" activeClass="rows-on">
          <div id="work" className="scroll-mt-24" />
          {rows.map((row, r) => (
            <div key={r}>
              <div className="overflow-hidden py-1.5">
                <div className="drift-track flex w-max gap-3" style={{ animationDirection: r ? "reverse" : "normal" }}>
                  {[0, 1].map((copy) =>
                    row.map((c) => (
                      <div key={`${copy}-${c.key}`} className="h-[clamp(84px,9vw,128px)] shrink-0 overflow-hidden rounded-[16px]" style={{ aspectRatio: shape(c.src) }}>
                        <Media src={c.src} alt="" seed={`${c.seed}-${copy}`} name={c.name} tint={c.tint} kind={c.kind} ratio={4 / 3} />
                      </div>
                    )),
                  )}
                </div>
              </div>
              {r === 0 && (
                <BlurFade inView className={`${wrap} py-14 text-center sm:py-20`}>
                  <Label className="justify-center">Selected work</Label>
                  <H2 a="Every project" b="has a story." className="h2-lg" />
                </BlurFade>
              )}
            </div>
          ))}
        </InViewClass>

        {/* Story cards */}
        <section className={`${wrap} pt-20 sm:pt-28`}>
          <div className="grid gap-5 md:grid-cols-2">
            {featured.map((p, i) => {
              const c = card(sideKey, p, i, "story");
              return (
                <BlurFade key={p.slug} inView delay={0.05 * (i % 2)}>
                  <Link href={c.href!} className="story-card group flex h-full flex-col rounded-[30px] border p-3">
                    <div className="relative overflow-hidden rounded-[22px]" style={{ aspectRatio: 16 / 10 }}>
                      <div className="size-full transition-transform duration-500 ease-out group-hover:scale-[1.035]">
                        <Tile c={c} ratio={16 / 10} />
                      </div>
                      {p.status && <span className="absolute left-3 top-3 inline-flex h-7 items-center rounded-full bg-white/90 px-3 text-[12px] font-medium text-black">{p.status}</span>}
                    </div>
                    <div className="flex flex-1 flex-col px-3 pb-2 pt-5">
                      <div className="flex flex-wrap gap-1.5">
                        {p.kind.map((k) => (
                          <span key={k} className="inline-flex h-6 items-center rounded-full bg-secondary px-2.5 text-[12px] text-muted-foreground">
                            {k}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 text-[24px] font-semibold tracking-[-0.035em]">{p.name}</div>
                      <p className="mt-1.5 max-w-[460px] text-[15px] leading-relaxed text-muted-foreground">{p.summary}</p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-medium text-accent">
                        Read more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </BlurFade>
              );
            })}
          </div>
        </section>

        {/* More work: a row you can slide through */}
        {more.length > 0 && (
          <section className={`${wrap} pt-28 sm:pt-36`}>
            <BlurFade inView className="mb-10">
              <Label>More work</Label>
              <H2 a="Smaller pieces," b="same care." />
            </BlurFade>
            <Rail
              more={
                <a href={behance} target="_blank" rel="noreferrer" className="pill pill-pop shrink-0">
                  View all <ArrowUpRight className="size-4" />
                </a>
              }
            >
              {more.map((p, i) => {
                const c = card(sideKey, p, i, "more");
                // All cards share one height; each is as wide as its own cover, so nothing gets cut off.
                const r = Math.max(0.8, shape(c.src));
                return (
                  <Link key={p.slug} href={c.href!} className="group shrink-0 snap-start" style={{ width: `calc(min(300px, 46vw) * ${r.toFixed(3)})` }}>
                    <div className="overflow-hidden rounded-[22px]" style={{ aspectRatio: r }}>
                      <div className="size-full transition-transform duration-500 group-hover:scale-[1.04]">
                        <Tile c={c} ratio={r} />
                      </div>
                    </div>
                    <div className="mt-3 text-[16px] font-medium">{p.name}</div>
                    <div className="text-[14px] text-muted-foreground">{p.line}</div>
                  </Link>
                );
              })}
            </Rail>
          </section>
        )}

        {/* Video edits, from side.videos in site.ts. They play in the pop-up, never leaving the site. */}
        {side.videos && side.videos.length > 0 && (
          <section id="videos" className={`${wrap} scroll-mt-24 pt-28 sm:pt-36`}>
            <BlurFade inView className="mb-10">
              <Label>Video edits</Label>
              <H2 a="My own videos," b="edited by me." />
            </BlurFade>
            <div className="grid gap-x-5 gap-y-9 md:grid-cols-2">
              {side.videos.map((v, i) => (
                <BlurFade key={v.video} inView delay={0.05 * (i % 2)}>
                  <VideoCard title={v.title} embed={youtubeEmbed(v.video)!} poster={v.poster} className="rounded-[22px]" />
                  <div className="mt-3 text-[16px] font-medium">{v.title}</div>
                  <div className="text-[14px] text-muted-foreground">{v.line}</div>
                </BlurFade>
              ))}
            </div>
          </section>
        )}

        {/* What I do: three lines, then the big card that shrinks into the grid */}
        <section id="services" className={`${wrap} scroll-mt-24 pt-28 sm:pt-36`}>
          <BlurFade inView className="text-center">
            <Label className="justify-center">What I do</Label>
            <H2 a="Three things," b="done end to end." />
          </BlurFade>
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {side.services.map((s, i) => {
              const I = [Palette, Code2, Clapperboard][i] ?? Sparkles;
              return (
                <BlurFade key={s.title} inView delay={0.06 * i}>
                  <div className="flex h-full gap-4 rounded-[24px] border p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--hot)] text-black">
                      <I className="size-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <div className="text-[18px] font-semibold tracking-[-0.03em]">{s.title}</div>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-muted-foreground">{s.line}</p>
                    </div>
                  </div>
                </BlurFade>
              );
            })}
          </div>
        </section>
        <Shrink
          tiles={shrinkTiles.map((c) => (
            <Tile key={c.key} c={c} />
          ))}
          center={
            <div className="relative size-full bg-[var(--hot)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={smallPhoto(side.cutout ?? side.photo)}
                alt={side.photoAlt}
                loading="lazy"
                decoding="async"
                className="absolute inset-y-0 right-0 h-full w-[68%] object-cover [mask-image:linear-gradient(90deg,transparent,#000_35%)]"
                style={{ objectPosition: `${(side.photoFocus?.x ?? 0.5) * 100}% ${(side.photoFocus?.y ?? 0.3) * 100}%` }}
              />
              <div className="absolute bottom-[9%] left-[7%] text-black" style={{ opacity: "var(--o, 1)" }}>
                <div className="text-[clamp(12px,1.4vw,19px)] font-semibold leading-tight tracking-[-0.03em]">{side.fullName}</div>
                <div className="text-[clamp(11px,0.85vw,12px)] opacity-70">{side.available[0]}</div>
              </div>
            </div>
          }
        />

        {/* Ways to work together */}
        <section id="ways" className={`${wrap} pt-20 sm:pt-28`}>
          <BlurFade inView className="text-center">
            <Label className="justify-center">Working together</Label>
            <H2 a="Pick what fits," b="we'll talk scope." />
          </BlurFade>
          <div className="ways mx-auto mt-14 grid max-w-[1000px] gap-4 sm:grid-cols-3 sm:gap-0">
            {side.ways.map((w, i) => (
              <BlurFade key={w.title} inView delay={0.08 * i}>
                <div className={`way-card way-${i} flex h-full min-h-[230px] flex-col sm:min-h-[320px] rounded-[26px] border p-6 ${w.popular ? "way-pop" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium tabular-nums opacity-70">0{i + 1}</span>
                    {w.popular && <span className="inline-flex h-6 items-center rounded-full bg-black px-2.5 text-[11px] font-medium text-white">Popular</span>}
                  </div>
                  <div className="mt-auto text-[30px] font-semibold leading-none tracking-[-0.04em]">{w.title}</div>
                  <p className="mt-3 text-[14.5px] leading-relaxed opacity-75">{w.line}</p>
                  <Link href="#contact" className={`tap mt-5 inline-flex items-center gap-1 self-start text-[14.5px] font-medium underline-offset-4 hover:underline ${w.popular ? "text-black" : "text-accent"}`}>
                    Ask about it <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </BlurFade>
            ))}
          </div>
        </section>

        {/* Lime band with moving text, then tools that drop into a pile */}
        <InViewClass className="mt-28 overflow-hidden sm:mt-36" activeClass="band-on">
          <div className="ticker py-5" role="img" aria-label={side.marquee.join(", ")}>
            <div className="ticker-track flex w-max items-center" aria-hidden>
              {[0, 1].map((copy) =>
                side.marquee.map((t, i) => {
                  const c = stickers[i % stickers.length];
                  return (
                    <span key={`${copy}-${t}`} className="flex items-center gap-5 pr-5 text-[clamp(30px,4vw,54px)] font-semibold tracking-[-0.045em] text-black">
                      {t}
                      <span className="inline-block size-[0.9em] overflow-hidden rounded-[0.25em]">
                        <Media src={c.src} alt="" seed={`${c.seed}-${copy}`} name={c.name} tint={c.tint} kind={c.kind} ratio={1} />
                      </span>
                    </span>
                  );
                }),
              )}
            </div>
          </div>
          <div className="pile relative mx-auto h-[150px] max-w-[760px]" aria-hidden>
            {TOOLS.map((I, i) => (
              <span
                key={i}
                className="pile-item absolute bottom-3 grid size-14 place-items-center rounded-2xl border bg-[var(--card)] text-foreground/70 shadow-[var(--shadow)]"
                style={{ left: `${4 + ((i * 37) % 86)}%`, "--r": `${((i * 53) % 50) - 25}deg`, "--lift": `${(i % 3) * 34}px`, animationDelay: `${i * 0.09}s` } as CSSProperties}
              >
                <I className="size-6" strokeWidth={1.5} />
              </span>
            ))}
          </div>
        </InViewClass>

        {/* Contact: two big cards */}
        <section id="contact" className={`${wrap} scroll-mt-24 pt-20 sm:pt-28`}>
          <BlurFade inView className="mb-12 text-center">
            <H2 a="Let's make" b="something good." />
          </BlurFade>
          <div className="grid gap-4 md:grid-cols-2">
            <BlurFade inView>
              <div className="relative flex min-h-[420px] min-w-0 flex-col justify-end overflow-hidden rounded-[28px] p-6 sm:min-h-[540px] sm:rounded-[32px] sm:p-9">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={smallPhoto(side.photo)} alt={side.photoAlt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${(side.photoFocus?.x ?? 0.5) * 100}% ${(side.photoFocus?.y ?? 0.3) * 100}%` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="relative text-white">
                  <div className="text-[clamp(30px,3.4vw,44px)] font-semibold leading-[1] tracking-[-0.045em]">
                    Start a<br />project
                  </div>
                  <p className="mt-3 max-w-[320px] text-[15px] leading-relaxed text-white/75">{side.available[1]} Tell me what you&apos;re building.</p>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {side.contact.map((c) => (
                      <Btn key={c.label} href={c.href} outline={!c.primary} className={c.primary ? "!bg-white !text-black hover:!bg-white/90" : "!border-white/40 !bg-white/10 !text-white hover:!bg-white/20"}>
                        {c.label}
                      </Btn>
                    ))}
                  </div>
                </div>
              </div>
            </BlurFade>
            <BlurFade inView delay={0.08}>
              <div className="relative flex min-h-[420px] min-w-0 flex-col justify-end overflow-hidden rounded-[28px] p-6 sm:min-h-[540px] sm:rounded-[32px] sm:p-9">
                <div className="absolute inset-0">
                  <Tile c={hello} ratio={1} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/35" />
                <div className="relative text-white">
                  <div className="text-[clamp(30px,3.4vw,44px)] font-semibold leading-[1] tracking-[-0.045em]">
                    Or just<br />say hello
                  </div>
                  <div className="mt-5">
                    <CopyLine email={side.email} />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-[15px]">
                    {side.socials.map((s) => (
                      <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="tap font-medium text-[var(--hot)] underline-offset-4 hover:underline">
                        {s.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </BlurFade>
          </div>
        </section>
      </main>
      <div className="h-20" />
      <Footer sideKey={sideKey} />
    </div>
  );
}

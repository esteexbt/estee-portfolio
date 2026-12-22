import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Nav } from "@/components/nav";
import { PageProgress, VideoCard } from "@/components/fx";
import { iconsFor } from "@/lib/icons";
import { Footer } from "@/components/side-page";
import { Btn } from "@/components/btn";
import { StatusBadge } from "@/components/bits";
import { BlurFade } from "@/components/ui/blur-fade";
import { BrowserWindow } from "@/components/ui/browser-window";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { TextAnimate } from "@/components/ui/text-animate";
import { getMedia, photoRatio, sizesFor, youtubeEmbed } from "@/lib/media";
import { shown } from "@/lib/pool";
import { JsonLd } from "@/components/json-ld";
import { pageMeta, projectCard, projectData } from "@/lib/seo";
import { Art, kindFor } from "@/components/art";
import { getSide, sideKeys, sides } from "@/content/site";

export function generateStaticParams() {
  return sideKeys.flatMap((side) => sides[side].projects.map((p) => ({ side, slug: p.slug })));
}

async function load(props: PageProps<"/[side]/work/[slug]">) {
  const { side, slug } = await props.params;
  const s = getSide(side);
  const p = s?.projects.find((x) => x.slug === slug);
  if (!s || !p) return null;
  const list = shown(s);
  return { s, p, next: list[(list.indexOf(p) + 1) % list.length] ?? p };
}

export async function generateMetadata(props: PageProps<"/[side]/work/[slug]">): Promise<Metadata> {
  const d = await load(props);
  if (!d) return {};
  const { s, p } = d;
  const title = `${p.name}: ${p.line} | ${s.key === "estee" ? "Estee (esteexbt)" : s.fullName}`;
  return { ...pageMeta({ title, description: p.summary, path: `/${s.key}/work/${p.slug}`, image: projectCard(s, p), alt: `${p.name}: ${p.line}` }), icons: iconsFor(s.key) };
}

export default async function ProjectPage(props: PageProps<"/[side]/work/[slug]">) {
  const d = await load(props);
  if (!d) notFound();
  const { s, p, next } = d;
  const other = sides[s.key === "estee" ? "chimbuzor" : "estee"];
  const m = getMedia(p.slug);
  // When a clip takes the top spot, the cover joins the images below it.
  const gallery = m.loop && m.cover ? [m.cover, ...m.screens] : m.screens;
  const wide = gallery.filter((src) => photoRatio(src) >= 1.25);
  const tall = gallery.filter((src) => photoRatio(src) < 1.25);
  const pixel = false; // both sides use the same clean type
  const embed = youtubeEmbed(p.video);
  const host = p.links?.[0]?.href.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? `${p.slug}`;

  return (
    <div data-side={s.key} className="min-h-screen bg-background text-foreground">
      <JsonLd data={projectData(s, p)} />
      <Nav side={s} other={other} base={`/${s.key}`} />
      <PageProgress />
      <main className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,56px)] pt-32">
        <Link href={`/${s.key}#work`} className="tap inline-flex items-center gap-2 text-sm font-medium text-accent">
          <ArrowLeft className="size-4" /> All work
        </Link>
        {process.env.NODE_ENV === "development" && p.demo && (
          <p className="mt-4 w-fit rounded-full border border-dashed border-accent px-3 py-1 text-xs text-accent">Demo text. Edit this project in src/content/site.ts</p>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-3">
          {p.status && <StatusBadge pixel={pixel}>{p.status}</StatusBadge>}
          <span className="text-sm text-muted-foreground">{[p.kind.join(" + "), p.year].filter(Boolean).join(" \u00b7 ")}</span>
        </div>
        <TextAnimate as="h1" by="character" animation="blurInUp" duration={0.5} className={`mt-4 text-[clamp(52px,9vw,128px)] leading-[0.9] ${pixel ? "font-pixel-square" : "font-semibold tracking-[-0.05em]"}`}>
          {p.name}
        </TextAnimate>
        <TextAnimate as="p" by="word" animation="blurIn" delay={0.3} className="serif-i mt-4 text-[clamp(26px,3.2vw,40px)] leading-tight text-muted-foreground">
          {p.line}
        </TextAnimate>

        {/* Plain CSS, so the main picture shows straight away instead of waiting for scripts. */}
        <div className="rise mt-14">
          {embed ? (
            <VideoCard title={`${p.name} video`} embed={embed} poster={m.cover} loop={m.loop} className="rounded-3xl" />
          ) : (
            <BrowserWindow variant="safari" size="xl" url={host} className="w-full !max-w-none">
              <div
                className="absolute inset-0"
                style={{
                  background:
                    m.loop || m.cover
                      ? p.tint
                      : `radial-gradient(120% 90% at 30% 0%, color-mix(in srgb, ${p.tint} 70%, transparent), transparent 75%), var(--secondary)`,
                }}
              >
                {m.loop ? (
                  <video src={m.loop} poster={m.cover} autoPlay muted loop playsInline className="size-full object-cover object-top" />
                ) : m.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.cover} {...sizesFor(m.cover, "(max-width: 1200px) 94vw, 1090px")} alt={`${p.name}: ${p.line}`} fetchPriority="high" className="size-full object-cover object-top" />
                ) : (
                  <Art seed={`page-${s.key}-${p.slug}`} name={p.name} tint={p.tint} kind={kindFor(p.kind)} ratio={16 / 10} />
                )}
              </div>
            </BrowserWindow>
          )}
        </div>

        <section className="grid gap-x-16 gap-y-8 py-24 md:grid-cols-[1fr_1.5fr]">
          <BlurFade inView>
            <dl className="space-y-6 text-[15px]">
              <div>
                <dt className="text-sm text-muted-foreground">Role</dt>
                <dd className="mt-1">{p.role}</dd>
              </div>
              {p.result && (
                <div>
                  <dt className="text-sm text-muted-foreground">Result</dt>
                  <dd className="mt-1">{p.result}</dd>
                </div>
              )}
            </dl>
          </BlurFade>
          <BlurFade inView delay={0.08}>
            <p className="text-[clamp(20px,2.2vw,26px)] leading-snug tracking-tight">{p.summary}</p>
            {p.links && p.links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2.5">
                {p.links.map((l, i) => (
                  <Btn key={l.href} href={l.href} outline={i > 0}>
                    {l.label} <ArrowUpRight />
                  </Btn>
                ))}
              </div>
            )}
          </BlurFade>
        </section>

        {m.screens.length > 0 && (
          <section className="space-y-6 pb-24">
            {/* Wide images run full width; square and tall ones sit two to a row at their own height. */}
            {wide.map((src, i) => (
              <BlurFade key={src} inView>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} {...sizesFor(src, "(max-width: 1200px) 94vw, 1090px")} alt={`${p.name}: ${p.line}, image ${i + 1}`} loading="lazy" decoding="async" className="w-full rounded-3xl border" style={{ aspectRatio: photoRatio(src) }} />
              </BlurFade>
            ))}
            {tall.length > 0 && (
              <div className="gap-6 sm:columns-2">
                {tall.map((src, i) => (
                  <BlurFade key={src} inView className="mb-6 break-inside-avoid">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} {...sizesFor(src, "(max-width: 639px) 94vw, (max-width: 1200px) 46vw, 535px")} alt={`${p.name}: ${p.line}, image ${wide.length + i + 1}`} loading="lazy" decoding="async" className="w-full rounded-3xl border" style={{ aspectRatio: photoRatio(src) }} />
                  </BlurFade>
                ))}
              </div>
            )}
          </section>
        )}

        <Link href={`/${s.key}/work/${next.slug}`} className="group mb-24 flex items-end justify-between gap-6 border-t pt-10">
          <div className="min-w-0">
            <div className="text-sm text-muted-foreground">Next project</div>
            <div className={`mt-2 text-[clamp(34px,6vw,84px)] leading-[0.95] break-words ${pixel ? "font-pixel-square" : "font-semibold tracking-[-0.05em]"}`}>{next.name}</div>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-full sm:size-14 bg-primary text-primary-foreground transition-transform group-hover:-rotate-45">
            <ArrowRight className="size-5" />
          </span>
        </Link>
      </main>
      <Footer sideKey={s.key} />
      <ProgressiveBlur position="top" height="110px" className="pointer-events-none fixed inset-x-0 top-0 z-40" />
    </div>
  );
}

import type { Metadata } from "next";
import type React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TextAnimate } from "@/components/ui/text-animate";
import { sides } from "@/content/site";
import { photoRatio, wallSheet } from "@/lib/media";
import { WarmWalls } from "@/components/wall-cache";
import { JsonLd } from "@/components/json-ld";
import { homeData, pageMeta, PERSON } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: `${PERSON.name} (${PERSON.alias}) | ${PERSON.role}`,
  description: "Portfolio of Chimbuzor Ogodo, also known as Estee (esteexbt): brand identity, product design and motion graphics for Web3 teams, startups and businesses.",
  path: "/",
  image: "/og/home.jpg",
  alt: "Chimbuzor Ogodo, also known as Estee",
});

// Both portraits fill most of the door: bottom-anchored, head centred on photoFocus.x.
function Portrait({ focus, ratio, children }: { focus: { x: number; y: number }; ratio: number; children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[94%] overflow-hidden">
      <div
        className="absolute bottom-0 left-1/2 h-full origin-bottom transition-transform duration-300 group-hover:scale-[1.03]"
        style={{ aspectRatio: ratio, translate: `${(-focus.x * 100).toFixed(1)}% 4%` }}
      >
        {children}
      </div>
    </div>
  );
}

// Home: two doors. Hovering a door widens it. Name, line and button sit at the bottom left,
// over a soft fade so they read on top of the photo.
export default function Home() {
  const e = sides.estee;
  const c = sides.chimbuzor;
  const door =
    "group relative flex min-h-[86svh] flex-1 flex-col justify-end overflow-hidden bg-background p-[clamp(20px,4vw,48px)] text-foreground transition-[flex-grow] duration-300 ease-out md:min-h-0 md:hover:grow-[1.4]";
  const enter = "mt-5 inline-flex h-11 items-center gap-2 self-start rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground";
  const glow = <div className="absolute inset-x-[-20%] bottom-[-30%] h-[80%]" style={{ background: "radial-gradient(closest-side, var(--glow), transparent)" }} />;
  const scrim = <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[45%] bg-gradient-to-t from-background via-background/75 to-transparent" />;
  const doors = [
    { s: e, href: "/estee", line: "The Web3 side. Brand, product and motion design for crypto teams." },
    { s: c, href: "/chimbuzor", line: "The Web2 side. Brand, product and motion design for startups and businesses." },
  ];
  return (
    <main className="flex flex-col md:h-svh md:min-h-[640px] md:flex-row">
      <JsonLd data={homeData()} />
      {/* Both walls are ready before a side is picked. */}
      <WarmWalls sheets={[wallSheet("estee"), wallSheet("chimbuzor")]} />
      <h1 className="sr-only">
        {PERSON.name}, also known as {PERSON.alias}: {PERSON.role.toLowerCase()}
      </h1>
      {doors.map(({ s, href, line }) => (
        <Link key={href} href={href} data-side={s.key} className={door}>
          {glow}
          <Portrait focus={s.photoFocus} ratio={photoRatio(s.cutout ?? s.photo)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.cutout ?? s.photo} srcSet={`${(s.cutout ?? s.photo).replace(".webp", "-700.webp")} 700w, ${s.cutout ?? s.photo} 1200w`} sizes="(max-width: 767px) 90vw, 70vh" alt={s.photoAlt} fetchPriority="high" decoding="async" className="block size-full object-cover" />
          </Portrait>
          {scrim}
          <div className="relative z-10 flex flex-col">
            <h2 className="text-[clamp(36px,4.2vw,68px)] font-semibold leading-none tracking-[-0.05em]">{s.name}</h2>
            <TextAnimate as="p" by="word" animation="blurInUp" className="mt-2 max-w-xs text-[14px] text-muted-foreground">
              {line}
            </TextAnimate>
            <span className={enter}>
              Explore <ArrowRight className="size-4" />
            </span>
          </div>
        </Link>
      ))}
    </main>
  );
}

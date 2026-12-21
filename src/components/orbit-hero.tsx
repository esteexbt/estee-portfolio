"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { ArrowRight, Box, Clapperboard, LayoutGrid, PenTool, Play, Shapes } from "lucide-react";
import { Btn } from "@/components/btn";
import { TextAnimate } from "@/components/ui/text-animate";
import type { Kind, SideKey } from "@/content/site";

type OrbitCard = { slug: string; name: string; line: string; kind: Kind };
type Focus = { x: number; y: number; crop?: number; ring?: number };
type Props = {
  side: SideKey;
  name: string;
  photo: string;
  photoAlt: string;
  photoFocus: Focus;
  photoRatio: number;
  headline: [string, string];
  intro: string;
  badge: string;
  available: [string, string];
  cards: OrbitCard[];
};

const icon = { Product: Box, Brand: PenTool, Motion: Clapperboard, Graphics: Shapes };
const tint = { Product: "#c9f27a", Brand: "#c8b6ff", Motion: "#ffc59a", Graphics: "#a8e1ff" };

// The band: panels ride an oval around the head, like a ring of glass screens, and keep turning.
// Angles are in degrees, 0 is straight at you. Panels fade out before they reach the front of
// the face and fade back in past it, so the face is never covered.
const DEPTH = 0.5; // the oval is shallower front to back than side to side
const TILT_X = 19; // front of the band dips toward the chin, back rises over the head
const TILT_Z = -7; // slight lean, lower on the left
const SPEED = 7; // degrees per second, one turn in under a minute
const CLEAR = 42; // no panel shows within this many degrees of straight ahead

// Works out where a panel is on screen and how it is turned, without a shared 3D scene,
// so it looks the same in every browser. Panels in front sit over the photo, the rest behind it.
function place(deg: number, R: number) {
  const a = (deg * Math.PI) / 180;
  const sin = Math.sin(a), cos = Math.cos(a);
  const x0 = R * sin;
  const z = R * DEPTH * cos;
  const y0 = z * Math.sin((TILT_X * Math.PI) / 180);
  const t = (TILT_Z * Math.PI) / 180;
  const x = x0 * Math.cos(t) - y0 * Math.sin(t);
  const y = x0 * Math.sin(t) + y0 * Math.cos(t);
  const persp = 1 + z / (R * 4.5); // nearer panels a little larger
  let face = (Math.atan2(sin, cos / DEPTH) * 180) / Math.PI;
  face *= 0.7; // turned a little less than the curve, so the panels stay readable
  if (cos < 0) face += 180; // back panels face you, as if you see the inside of the ring
  const off = Math.abs(((deg % 360) + 540) % 360 - 180); // distance from straight ahead
  const fade = Math.min(1, Math.max(0, (off - CLEAR) / 16));
  return {
    transform: `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) perspective(${(R * 6).toFixed(0)}px) rotateX(${-TILT_X * 0.5}deg) rotateY(${face.toFixed(2)}deg) scale(${persp.toFixed(3)})`,
    zIndex: cos > 0 ? 30 : 5,
    opacity: (cos > 0 ? 1 : 0.92) * fade,
    front: cos > 0,
  };
}

export function OrbitHero(p: Props) {
  const fx = p.photoFocus.x;
  const fy = p.photoFocus.y;
  const crop = p.photoFocus.crop ?? 0.72; // where the photo is cut, from the top (chest line)
  const ringK = p.photoFocus.ring ?? 0.4; // band radius as a share of the photo's width

  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const panelEls = useRef<(HTMLElement | null)[]>([]);
  const leftCard = useRef<HTMLDivElement>(null);
  const rightCard = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ h: number; w: number; narrow: boolean } | null>(null);
  const [wires, setWires] = useState<{ w: number; h: number; d: string[] } | null>(null);

  // Size the photo: its top meets the top of the stage, it is cut at the chest at the bottom of the hero.
  useEffect(() => {
    const fit = () => {
      const s = stage.current;
      if (!s) return;
      const narrow = innerWidth < 640;
      // On phones the photo is sized from the screen width and the stage follows it.
      let h = narrow ? (innerWidth * 1.12) / p.photoRatio : s.clientHeight / crop;
      if (!narrow) h = Math.min(h, (s.clientWidth * 1.05) / p.photoRatio, 1400);
      setBox({ h, w: h * p.photoRatio, narrow });
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [crop, p.photoRatio]);

  // On phones the band is kept inside the screen and opened a little wider around the face.
  // On wide screens the photo sits in the right half, so the band is kept inside that half.
  const R = box ? (box.narrow ? Math.min(box.w * ringK, innerWidth * 0.34) : Math.min(box.w * ringK, innerWidth * (innerWidth >= 1024 ? 0.17 : 0.3))) : 0;
  const items = [
    ...p.cards.map((c) => ({ type: "card" as const, ...c })),
    { type: "tile" as const, slug: "reel", name: "Showreel", href: "#reel", Icon: Play },
    { type: "tile" as const, slug: "all", name: "All work", href: "#work", Icon: LayoutGrid },
  ];
  // Cards and tiles alternate around the ring, evenly spaced. The start angle puts a card
  // either side of the face on first load.
  const order = items.length === 8 ? [0, 6, 2, 4, 5, 3, 7, 1].map((i) => items[i]) : items;
  const n = order.length;
  const base = order.map((_, i) => 45 + (i * 360) / n);

  // The band keeps turning slowly. Hovering a panel pauses it.
  useEffect(() => {
    if (!R) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    let last = performance.now();
    let paused = false;
    let raf = 0;
    const el = figure.current!;
    const onOver = (e: PointerEvent) => (paused = !!(e.target as HTMLElement).closest("[data-band]"));
    el.addEventListener("pointerover", onOver);
    // Only runs while the hero is on screen and the tab is open, and only touches transform and opacity.
    let visible = true;
    const zs: number[] = [];
    const frame = (now: number) => {
      if (!visible || document.hidden) {
        raf = 0;
        return;
      }
      if (!paused && !reduce) t += Math.min(0.05, (now - last) / 1000);
      last = now;
      const turn = t * SPEED;
      panelEls.current.forEach((elp, i) => {
        if (!elp) return;
        const pl = place(base[i] + turn, R);
        elp.style.transform = pl.transform;
        elp.style.opacity = pl.opacity.toFixed(3);
        if (zs[i] !== pl.zIndex) {
          zs[i] = pl.zIndex;
          elp.style.zIndex = String(pl.zIndex);
          elp.style.pointerEvents = pl.front ? "auto" : "none";
        }
      });
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (visible && !document.hidden && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", wake);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      el.removeEventListener("pointerover", onOver);
    };
    // base depends only on n
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [R, n]);

  // Thin curves from the two side cards down to the ends of the band.
  useEffect(() => {
    const draw = () => {
      const hb = hero.current?.getBoundingClientRect();
      const fb = figure.current?.getBoundingClientRect();
      const L = leftCard.current?.getBoundingClientRect();
      const Rt = rightCard.current?.getBoundingClientRect();
      if (!hb || !fb || !L || !Rt || L.width === 0 || !R) return setWires(null);
      const cx = fb.left - hb.left + fb.width * fx;
      const cy = fb.top - hb.top + fb.height * fy;
      const reach = R * 0.98;
      // Left card joins from its right side, right card from its left side.
      const lx = L.right - hb.left, ly = L.top - hb.top + L.height * 0.62;
      const rx = Rt.left - hb.left, ry = Rt.top - hb.top + Rt.height * 0.4;
      const el = cx - reach, er = cx + reach;
      setWires({
        w: hb.width,
        h: hb.height,
        d: [
          `M${lx} ${ly} C ${lx + 90} ${ly}, ${el - 70} ${cy + 20}, ${el} ${cy + 14}`,
          `M${rx} ${ry} C ${rx - 90} ${ry}, ${er + 70} ${cy + 10}, ${er} ${cy + 4}`,
        ],
      });
    };
    draw();
    const ro = new ResizeObserver(draw);
    if (hero.current) ro.observe(hero.current);
    return () => ro.disconnect();
  }, [R, fx, fy]);

  const pw = R * 0.7; // panel size follows the band
  const ph = R * 0.46;
  const small = R < 230;

  return (
    <section ref={hero} className="hero relative isolate flex flex-col overflow-hidden">
      <div className="hero-text relative z-40 mx-auto max-w-[1100px] px-4 pt-28 text-center">
        <h1 className="display hero-h1 text-[clamp(34px,9.6vw,52px)] leading-[0.98] tracking-[-0.035em]">
          <TextAnimate as="span" by="word" animation="blurInUp" duration={0.6} className="block font-sans font-semibold tracking-[-0.05em]">
            {p.headline[0]}
          </TextAnimate>
          <TextAnimate as="span" by="word" animation="blurInUp" delay={0.3} duration={0.6} className="block italic">
            {p.headline[1]}
          </TextAnimate>
        </h1>
        <TextAnimate as="p" by="line" animation="fadeIn" delay={0.6} className="hero-intro mx-auto mt-5 max-w-[440px] text-[15px] leading-relaxed text-muted-foreground">
          {p.intro}
        </TextAnimate>
        <div className="hero-btns mt-7 flex flex-wrap justify-center gap-2.5">
          <Btn href="#work" className="hero-btn">
            See my work <ArrowRight />
          </Btn>
          <Btn href="#reel" outline className="hero-btn">
            <span className="grid size-5 place-items-center rounded-full bg-foreground text-background">
              <Play className="!size-2.5 translate-x-px fill-current" />
            </span>
            Watch reel
          </Btn>
        </div>
      </div>

      {/* rotating badge */}
      <div className="hero-badge !hidden absolute right-[8vw] z-30 hidden lg:block" aria-hidden>
        <svg viewBox="0 0 100 100" className="spin-slow size-full text-foreground">
          <defs>
            <path id={`badge-${p.side}`} d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" />
          </defs>
          <text className="fill-current text-[9px] uppercase tracking-[0.12em]">
            <textPath href={`#badge-${p.side}`} textLength="230" lengthAdjust="spacingAndGlyphs">
              {p.badge}
            </textPath>
          </text>
        </svg>
        <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 fill-current text-foreground">
          <path d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0z" />
        </svg>
      </div>

      {/* side cards */}
      <div ref={leftCard} className="side-card hero-card hero-card-l absolute left-[9vw] top-[27%] z-30 hidden -rotate-[5deg] lg:block">
        <Link href="#reel" className="hc-ic grid size-9 place-items-center rounded-full bg-primary text-primary-foreground" aria-label="Watch the reel">
          <Play className="size-3.5 translate-x-px fill-current" />
        </Link>
        <b className="block font-medium leading-tight tracking-tight">Watch the reel</b>
        <small className="block leading-snug text-muted-foreground">Motion, brand and product work in one cut.</small>
      </div>
      <div ref={rightCard} className="side-card hero-card hero-card-r absolute right-[7.5vw] top-[37%] z-30 hidden rotate-[5deg] lg:block">
        <span className="hc-dot block size-2.5 rounded-full bg-primary shadow-[0_0_0_5px_color-mix(in_srgb,var(--primary)_22%,transparent)]" />
        <b className="block font-medium leading-tight tracking-tight">{p.available[0]}</b>
        <small className="block leading-snug text-muted-foreground">{p.available[1]}</small>
      </div>
      {wires && (
        <svg className="pointer-events-none absolute inset-0 z-[15] hidden size-full lg:block" viewBox={`0 0 ${wires.w} ${wires.h}`} aria-hidden>
          {wires.d.map((d) => (
            <path key={d} d={d} fill="none" stroke="var(--muted-foreground)" strokeOpacity="0.4" />
          ))}
        </svg>
      )}

      {/* corner notes */}
      <div className="hero-note hero-note-l absolute bottom-[12%] left-[9vw] z-30 hidden leading-snug text-muted-foreground lg:block">
        <hr className="mb-[1.6em] w-6 border-muted-foreground/60" />
        Designing since 2021,
        <br />
        from the logo to the launch.
      </div>
      <div className="hero-note hero-note-r absolute bottom-[12%] right-[7.5vw] z-30 hidden leading-snug text-muted-foreground lg:block">
        <svg viewBox="0 0 24 24" className="mb-[1.4em] ml-auto block size-[1.1em] fill-current text-foreground" aria-hidden>
          <path d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0z" />
        </svg>
        <div className="flex items-start gap-4">
          <hr className="mt-2.5 w-6 border-muted-foreground/60" />
          <span>
            Brand. Product.
            <br />
            Motion.
          </span>
        </div>
      </div>

      {/* The photo and the band. One 3D scene, so panels behind the head really pass behind it. */}
      <div
        ref={stage}
        className="hero-stage relative z-20 mt-8 h-[90vw] sm:h-auto sm:min-h-0 sm:flex-1"
        style={box?.narrow ? { height: box.h * crop } : undefined}
      >
        <div
          ref={figure}
          className="absolute bottom-0 left-1/2"
          style={{
            width: box?.w ?? 0,
            height: box?.h ?? 0,
            transform: `translateX(${(-fx * 100).toFixed(1)}%) translateY(${((1 - crop) * 100).toFixed(1)}%)`,
          }}
        >
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.photo}
              alt={p.photoAlt}
              fetchPriority="high"
              className="absolute inset-0 z-20 size-full"
              style={{ maskImage: `linear-gradient(to bottom, black ${((crop - 0.24) * 100).toFixed(0)}%, transparent ${(crop * 100).toFixed(0)}%)` }}
            />
            <div className="absolute" style={{ left: `${fx * 100}%`, top: `${fy * 100}%` }}>
              {R > 0 &&
                order.map((it, i) => {
                  const pl = place(base[i], R);
                  const style: React.CSSProperties = { width: pw, height: ph, transform: pl.transform, zIndex: pl.zIndex, opacity: pl.opacity };
                  if (it.type === "tile") {
                    const Icon = it.Icon;
                    style.width = ph * 1.05;
                    style.height = ph * 1.25;
                    return (
                      <Link
                        key={it.slug}
                        href={it.href}
                        data-band
                        ref={(el) => {
                          panelEls.current[i] = el;
                        }}
                        className="band-panel band-tile absolute left-0 top-0 grid place-items-center rounded-[18px]"
                        style={style}
                      >
                        <span className="grid place-items-center gap-1.5 text-center" style={{ fontSize: Math.max(11, R * 0.042) }}>
                          <span className="grid size-[2.4em] place-items-center rounded-full bg-foreground/90 text-background">
                            <Icon className="size-[1.1em]" />
                          </span>
                          <span className="font-medium">{it.name}</span>
                        </span>
                      </Link>
                    );
                  }
                  const Icon = icon[it.kind];
                  return (
                    <Link
                      key={it.slug}
                      href={`/${p.side}/work/${it.slug}`}
                      data-band
                      ref={(el) => {
                        panelEls.current[i] = el;
                      }}
                      className="band-panel absolute left-0 top-0 flex flex-col justify-end rounded-[18px]"
                      style={{ ...style, padding: R * 0.05 }}
                    >
                      <span className="mb-auto grid size-[2em] place-items-center rounded-[0.6em] text-[#111]" style={{ background: tint[it.kind], fontSize: Math.max(11, R * 0.045) }}>
                        <Icon className="size-[0.95em]" />
                      </span>
                      <b className="block truncate font-medium leading-tight tracking-tight" style={{ fontSize: Math.max(11, R * 0.05) }}>
                        {it.name}
                      </b>
                      {!small && (
                        <small className="mt-0.5 block truncate leading-snug text-muted-foreground" style={{ fontSize: R * 0.036 }}>
                          {it.line}
                        </small>
                      )}
                    </Link>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

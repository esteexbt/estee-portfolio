"use client";
// The small interactive pieces of the side pages.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Play, X } from "lucide-react";
import ButtonCopy from "@/components/ui/button-copy";
import { Media, type ArtKind } from "@/components/art";

export type CardData = {
  key: string;
  href?: string;
  src?: string;
  name: string;
  tint: string;
  seed: string;
  kind: ArtKind;
  line?: string;
  tag?: string;
};

/** Adds a class while the element is on screen, so loops can pause when it isn't. */
export function InViewClass({
  children,
  className = "",
  activeClass,
}: {
  children: ReactNode;
  className?: string;
  activeClass: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), {
      rootMargin: "80px",
    });
    io.observe(el);
    const vis = () => setOn(!document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return (
    <section ref={ref} className={`${className} ${on ? activeClass : ""}`}>
      {children}
    </section>
  );
}

/** A stack of work that fans out when it scrolls into view, with little tags beside it. */
export function Fan({ cards, tags }: { cards: CardData[]; tags: string[] }) {
  const reduce = useReducedMotion();
  const n = cards.length;
  const mid = (n - 1) / 2;
  return (
    <div className="fan relative mx-auto h-[300px] w-full max-w-[980px] sm:h-[360px]">
      {cards.map((c, i) => {
        const d = i - mid;
        return (
          <div
            key={c.key}
            className={`fan-slot absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 ${Math.abs(d) > 2 ? "max-sm:hidden" : ""}`}
            style={{ zIndex: 10 - Math.abs(Math.round(d)) }}
          >
            <motion.div
              className="fan-card overflow-hidden rounded-[22px] border-4 border-[var(--card)] bg-[var(--card)] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.45)]"
              initial={reduce ? false : { x: "0%", y: 0, rotate: 0 }}
              whileInView={{
                x: `${d * 62}%`,
                y: Math.abs(d) * 10,
                rotate: d * 7,
              }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{
                type: "spring",
                stiffness: 70,
                damping: 16,
                delay: 0.05 * Math.abs(d),
              }}
            >
              {c.href ? (
                <Link
                  href={c.href}
                  aria-label={c.name}
                  className="block size-full"
                >
                  <Media
                    src={c.src}
                    alt={c.name}
                    seed={c.seed}
                    name={c.name}
                    tint={c.tint}
                    kind={c.kind}
                    ratio={3 / 4}
                  />
                </Link>
              ) : (
                <Media
                  src={c.src}
                  alt={c.name}
                  seed={c.seed}
                  name={c.name}
                  tint={c.tint}
                  kind={c.kind}
                  ratio={3 / 4}
                />
              )}
            </motion.div>
          </div>
        );
      })}
      {tags.map((t, i) => (
        <motion.span
          key={t}
          className="bubble absolute z-20 inline-flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium"
          style={
            [
              { left: "12%", top: "8%" },
              { right: "10%", top: "14%" },
              { left: "20%", bottom: "6%" },
              { right: "18%", bottom: "2%" },
            ][i % 4]
          }
          initial={reduce ? false : { opacity: 0, scale: 0.6, y: 10 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{
            type: "spring",
            stiffness: 160,
            damping: 14,
            delay: 0.35 + i * 0.12,
          }}
        >
          {t}
        </motion.span>
      ))}
    </div>
  );
}

/** "What I do": pick Brand, Product or Motion and the grid shows that kind of work. */
export function ServiceTabs({
  services,
  grids,
}: {
  services: { title: string; line: string }[];
  grids: CardData[][];
}) {
  const [at, setAt] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
      <div className="flex flex-col gap-2">
        {services.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => setAt(i)}
            aria-pressed={at === i}
            className={`group flex items-start gap-4 rounded-[22px] border p-5 text-left transition-colors duration-200 ${at === i ? "border-[var(--glass-border)] bg-[var(--card)] shadow-[var(--shadow)]" : "border-transparent hover:bg-[var(--ghost)]"}`}
          >
            <span
              className={`mt-0.5 text-[13px] tabular-nums ${at === i ? "text-accent" : "text-muted-foreground"}`}
            >
              0{i + 1}
            </span>
            <span>
              <span className="block text-[22px] font-semibold tracking-[-0.03em]">
                {s.title}
              </span>
              <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">
                {s.line}
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className="relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={at}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {grids[at].map((c, i) => (
              <Link
                key={c.key}
                href={c.href ?? "#work"}
                className={`group relative overflow-hidden rounded-[20px] ${i === 1 ? "row-span-2" : ""}`}
                style={{ aspectRatio: i === 1 ? undefined : 1 }}
              >
                <div className="size-full transition-transform duration-500 group-hover:scale-[1.04]">
                  <Media
                    src={c.src}
                    alt={c.name}
                    seed={c.seed}
                    name={c.name}
                    tint={c.tint}
                    kind={c.kind}
                    ratio={i === 1 ? 1 / 2 : 1}
                  />
                </div>
                <span className="absolute bottom-2 left-2 inline-flex h-7 items-center rounded-full bg-black/55 px-3 text-[12px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {c.name}
                </span>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The big reel card. Opens the video when there's a YouTube link in site.ts. */
export function ReelCard({
  title,
  note,
  embed,
  photo,
  photoAlt,
  focus,
}: {
  title: string;
  note: string;
  embed?: string;
  photo: string;
  photoAlt: string;
  focus: { x: number; y: number };
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="reel-card group relative block w-full overflow-hidden rounded-[32px] text-left"
        aria-label={`Play ${title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt={photoAlt}
          loading="lazy"
          decoding="async"
          className="reel-photo absolute inset-y-0 right-0 h-full w-[62%] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
        />
        <span className="absolute left-6 top-6 inline-flex size-3 rounded-full bg-black/80 sm:left-8 sm:top-8" />
        <span className="absolute left-6 top-11 inline-flex size-3 rounded-full bg-black/80 sm:left-8 sm:top-13" />
        <span className="absolute bottom-6 left-6 flex items-center gap-3 sm:bottom-8 sm:left-8">
          <span className="inline-flex h-11 items-center gap-2 rounded-full bg-black px-5 text-[15px] font-medium text-white transition-transform duration-300 group-hover:scale-[1.03]">
            <Play className="size-4 fill-current" /> Watch the reel
          </span>
        </span>
        <span className="absolute bottom-7 right-6 flex gap-2 sm:bottom-9 sm:right-8">
          <span className="size-3 rounded-full bg-white" />
          <span className="size-3 rounded-full bg-white/60" />
        </span>
      </button>
      <VideoPopup open={open} close={() => setOpen(false)} title={title} note={note} embed={embed} />
    </>
  );
}

/** The video player that opens over the page. Rendered on the page body, so a moving or clipped
 *  parent can't trap or cut it. */
function VideoPopup({ open, close, title, note, embed }: { open: boolean; close: () => void; title: string; note?: string; embed?: string }) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, close]);
  if (!mounted) return null;
  return createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4 pt-20 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-label={title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => close()}
              >
                <motion.div
                  className="relative w-full max-w-[min(64rem,calc((100svh-8rem)*16/9))]"
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 180, damping: 22 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => close()}
                    className="absolute -top-14 right-0 grid size-11 place-items-center rounded-full bg-white text-black shadow-[0_6px_20px_rgba(0,0,0,0.45)] ring-1 ring-black/10 transition-transform hover:scale-105"
                    aria-label="Close the video"
                  >
                    <X className="size-5" strokeWidth={2.5} />
                  </button>
                  <div className="aspect-video overflow-hidden rounded-3xl bg-black">
                    {embed ? (
                      <iframe
                        src={embed}
                        title={title}
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="size-full"
                      />
                    ) : (
                      <div className="grid size-full place-items-center p-8 text-center text-[15px] text-white/70">
                        {note}
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        );
}

/** A video thumbnail (or a silent clip) with a play button. Opens the full video in the same pop-up. */
export function VideoCard({ title, embed, poster, loop, className = "" }: { title: string; embed: string; poster?: string; loop?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const media = "size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Play ${title}`} className={`group relative block aspect-video w-full overflow-hidden border bg-black text-left ${className}`}>
        {loop ? (
          <video src={loop} poster={poster} autoPlay muted loop playsInline className={media} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" loading="lazy" decoding="async" className={`${media} object-left-top`} />
        )}
        <span className="absolute bottom-4 left-4 inline-flex h-11 items-center gap-2 rounded-full bg-black px-5 text-[15px] font-medium text-white ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-[1.03] sm:bottom-5 sm:left-5">
          <Play className="size-4 fill-current" /> Play video
        </span>
      </button>
      <VideoPopup open={open} close={() => setOpen(false)} title={title} embed={embed} />
    </>
  );
}

/** Email with a copy button, for the dark contact card. */
export function CopyLine({ email }: { email: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <a
        href={`mailto:${email}`}
        className="tap min-w-0 break-all text-[clamp(15px,4.4vw,17px)] font-medium text-[var(--hot)] underline-offset-4 hover:underline sm:break-normal"
      >
        {email}
      </a>
      <ButtonCopy onCopy={() => navigator.clipboard.writeText(email)} />
    </div>
  );
}

export function MoreLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[var(--hot)] px-5 text-[15px] font-medium text-black"
    >
      {children} <ArrowUpRight className="size-4" />
    </Link>
  );
}

/** A row of cards you can slide through: drag it with the mouse, swipe it on touch, or use the
 *  arrows. No scrollbar; a thin line shows where you are, and the edges fade while there's more. */
export function Rail({
  children,
  more,
}: {
  children: ReactNode;
  more?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [prog, setProg] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProg(max > 0 ? el.scrollLeft / max : 1);
      setEnds({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 });
    };
    on();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    // Drag with the mouse. A drag of more than a few pixels doesn't count as a click.
    let down = false;
    let moved = false;
    let x0 = 0;
    let s0 = 0;
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      e.preventDefault(); // no text selection or image drag while dragging the row
      down = true;
      moved = false;
      x0 = e.clientX;
      s0 = el.scrollLeft;
    };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        el.classList.add("rail-drag");
      }
      if (moved) el.scrollLeft = s0 - dx;
    };
    const pu = () => {
      if (!down) return;
      down = false;
      el.classList.remove("rail-drag");
    };
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      el.removeEventListener("click", click, true);
    };
  }, []);
  const go = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    el.scrollBy({
      left: dir * ((first?.offsetWidth ?? 300) + 16),
      behavior: "smooth",
    });
  };
  const arrow =
    "grid size-11 shrink-0 place-items-center rounded-full border transition-[background-color,opacity] hover:bg-secondary disabled:pointer-events-none disabled:opacity-35";
  return (
    <div>
      <div
        ref={ref}
        className={`rail no-scrollbar -mx-[clamp(16px,4vw,48px)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[clamp(16px,4vw,48px)] px-[clamp(16px,4vw,48px)] ${ends.start ? "" : "rail-fade-l"} ${ends.end ? "" : "rail-fade-r"}`}
      >
        {children}
      </div>
      <div className="mt-8 flex items-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={ends.start}
          aria-label="Previous"
          className={arrow}
        >
          <ArrowUpRight className="size-4 -rotate-[135deg]" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={ends.end}
          aria-label="Next"
          className={arrow}
        >
          <ArrowUpRight className="size-4 rotate-45" />
        </button>
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-[var(--hot)] transition-[width] duration-200"
            style={{ width: `${Math.max(12, prog * 100)}%` }}
          />
        </div>
        {more}
      </div>
    </div>
  );
}

/** Stands in for the browser's scrollbar: a thin line on the right edge that shows how far
 *  down the page you are, and only shows while you scroll. */
export function PageProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let hide = 0;
    const frame = () => {
      raf = 0;
      const el = bar.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      el.style.transform = `scaleY(${p.toFixed(4)})`;
      el.parentElement?.classList.add("page-progress-on");
      window.clearTimeout(hide);
      hide = window.setTimeout(
        () => el.parentElement?.classList.remove("page-progress-on"),
        900,
      );
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
      window.clearTimeout(hide);
    };
  }, []);
  return (
    <div
      className="page-progress pointer-events-none fixed right-1.5 top-1/2 z-[60] h-[38svh] w-[3px] -translate-y-1/2 overflow-hidden rounded-full"
      aria-hidden
    >
      <div
        ref={bar}
        className="h-full w-full origin-top rounded-full bg-[var(--hot)]"
        style={{ transform: "scaleY(0)" }}
      />
    </div>
  );
}

/** A big card that fills the screen, then shrinks into the middle of a grid of work as you scroll. */
export function Shrink({
  center,
  tiles,
}: {
  center: ReactNode;
  tiles: ReactNode[];
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)")
        .matches
    )
      return;
    let raf = 0;
    let cur = Number.NaN;
    let last = 0;
    const frame = (now: number) => {
      raf = 0;
      const w = wrap.current;
      const m = mid.current;
      const g = grid.current;
      if (!w || !m || !g) return;
      const r = w.getBoundingClientRect();
      const H = window.innerHeight;
      const goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - H)));
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      cur = Number.isNaN(cur)
        ? goal
        : cur + (goal - cur) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - cur) < 0.0005) cur = goal;
      const t = Math.min(1, cur / 0.8);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const big =
        Math.max(
          window.innerWidth / (m.offsetWidth || 1),
          H / (m.offsetHeight || 1),
        ) * 1.02;
      m.style.transform = `scale(${(big + (1 - big) * e).toFixed(4)})`;
      g.style.setProperty(
        "--o",
        `${Math.min(1, Math.max(0, (t - 0.3) / 0.6)).toFixed(3)}`,
      );
      if (cur !== goal) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame(performance.now());
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={wrap} className="shrink-wrap relative md:h-[300svh]">
      <div className="grid place-items-center py-10 md:sticky md:top-0 md:h-[100svh] md:overflow-hidden md:py-0">
        <div
          ref={grid}
          className="shrink-grid relative grid w-[min(88vw,112svh)] grid-cols-3 gap-3 sm:gap-4"
        >
          {tiles.slice(0, 8).map((t, i) => {
            const slot = i < 4 ? i : i + 1;
            return (
              <div
                key={i}
                className="shrink-tile aspect-[4/3] overflow-hidden rounded-[20px]"
                style={{
                  gridColumn: (slot % 3) + 1,
                  gridRow: Math.floor(slot / 3) + 1,
                }}
              >
                {t}
              </div>
            );
          })}
          <div
            ref={mid}
            className="shrink-mid relative z-10 aspect-[4/3] overflow-hidden rounded-[20px]"
            style={{ gridColumn: 2, gridRow: 2 }}
          >
            {center}
          </div>
        </div>
      </div>
    </div>
  );
}

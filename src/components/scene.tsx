"use client";
// The scroll story after the second reference: one stack of work cards travels through seven
// pinned screens and changes shape at each one (a row, a staircase, a corner stack, a stack in a
// sentence, a staircase again, a folder grid). The screens hold while you read, then slide up.
// Everything is written straight to the elements on scroll, so React doesn't re-render.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Media } from "@/components/art";
import type { CardData } from "@/components/fx";

type Pose = { x: number; y: number; r: number; s: number; o: number };
type Layout = (i: number, n: number) => Pose;

// Positions are fractions of the screen (x of width, y of height), for the card's centre.
const LAYOUTS: Layout[] = [
  // -1: one card, low in the middle, before the screen pins
  (i, n) => ({ x: 0.5, y: 0.86, r: -6 + (i - n / 2) * 0.4, s: 0.82, o: i === n - 1 ? 1 : 0.999 }),
  // 0: fanned row under the headline
  (i, n) => {
    const d = i - (n - 1) / 2;
    return { x: 0.5 + d * 0.083, y: 0.6 + Math.abs(d) * 0.018, r: d * 5.5, s: 0.8, o: 1 };
  },
  // 1: diagonal staircase down to the bottom right
  (i) => ({ x: 0.55 + i * 0.066, y: 0.5 + i * 0.07, r: 0, s: 0.74, o: 1 }),
  // 2: a small stack in the top right corner
  (i) => ({ x: 0.9 + i * 0.008, y: 0.16 + i * 0.003, r: 0, s: 0.3, o: 1 }),
  // 3: gone while the names row shows
  (i) => ({ x: 0.5, y: 1.3 + i * 0.02, r: -6, s: 0.5, o: 0 }),
  // 4: a slightly fanned stack inside the sentence
  (i, n) => ({ x: 0.5 + (i - n / 2) * 0.005, y: 0.43 - (i - n / 2) * 0.008, r: -9 + i * 2.6, s: 0.38, o: 1 }),
  // 5: staircase from the text card down to the right
  (i) => ({ x: 0.36 + i * 0.09, y: 0.32 + i * 0.08, r: 0, s: 0.6, o: 1 }),
  // 6: 3 x 2 grid inside the folder
  (i) => {
    const c = i % 3;
    const row = Math.floor(i / 3);
    return { x: 0.6 + c * 0.123, y: 0.47 + row * 0.3, r: 0, s: 0.72, o: i < 6 ? 1 : 0 };
  },
];

const STEPS = 7; // pinned screens
const STEP = 1.6; // scroll distance for each screen, in screen heights

function mix(a: Pose, b: Pose, t: number): Pose {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, r: a.r + (b.r - a.r) * t, s: a.s + (b.s - a.s) * t, o: a.o + (b.o - a.o) * t };
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Raw scroll position (p from -1 to STEPS-1) to a stepped one that holds at each screen. */
function stepped(p: number) {
  if (p < 0) return ease(clamp((p + 0.75) / 0.7)) - 1;
  const k = Math.floor(p);
  const f = p - k;
  return k + ease(clamp((f - 0.12) / 0.7));
}

export type Screen = { key: string; node: ReactNode };

// On phones the screens stack, and these ones get a short row of work under them.
// Each row starts further along the list, so the same cards don't repeat screen after screen.
const STILL_ROWS = [0, 1, 4, 5, 6];
const rotate = <T,>(a: T[], by: number) => (a.length ? [...a.slice(by % a.length), ...a.slice(0, by % a.length)] : a);

export function Scene({ cards, screens, anchors = [] }: { cards: CardData[]; screens: Screen[]; anchors?: { id: string; step: number }[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const screenEls = useRef<(HTMLDivElement | null)[]>([]);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (max-height: 520px), (max-width: 1023px) and (orientation: portrait), (prefers-reduced-motion: reduce)");
    const set = () => setStill(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (still) return;
    let raf = 0;
    let W = 0;
    let H = 0;
    let base = 0;
    const n = cards.length;
    const measure = () => {
      W = stage.current?.clientWidth ?? window.innerWidth;
      H = stage.current?.clientHeight ?? window.innerHeight;
      base = Math.min(W * 0.15, H * 0.3);
      cardEls.current.forEach((el) => {
        if (!el) return;
        el.style.width = `${base}px`;
        el.style.height = `${base * 1.25}px`;
      });
    };
    // The story follows the scroll with a little lag, so each wheel step glides instead of jumping.
    let cur = Number.NaN;
    let last = 0;
    const target = () => {
      const el = wrap.current;
      if (!el) return 0;
      const top = -el.getBoundingClientRect().top;
      // -1 when the story's top reaches the bottom of the screen, 0 when it pins, then one per screen.
      const p = top < 0 ? top / H : top / (H * STEP);
      return stepped(clamp(p, -1, STEPS - 1));
    };
    const draw = (q: number) => {
      const f = q - Math.floor(q);
      cardEls.current.forEach((c, i) => {
        if (!c) return;
        const qi = clamp(q - (i - (n - 1) / 2) * 0.03 * Math.sin(Math.PI * f), -1, STEPS - 1);
        const k = Math.floor(qi);
        const t = qi - k;
        const a = LAYOUTS[clamp(k + 1, 0, LAYOUTS.length - 1)](i, n);
        const b = LAYOUTS[clamp(k + 2, 0, LAYOUTS.length - 1)](i, n);
        const pose = mix(a, b, t);
        c.style.transform = `translate3d(${(pose.x * W - base / 2).toFixed(1)}px, ${(pose.y * H - base * 0.625).toFixed(1)}px, 0) rotate(${pose.r.toFixed(2)}deg) scale(${pose.s.toFixed(4)})`;
        c.style.opacity = `${pose.o.toFixed(3)}`;
        c.style.pointerEvents = pose.o > 0.5 && Math.abs(qi - Math.round(qi)) < 0.1 ? "auto" : "none";
      });
      screenEls.current.forEach((s, i) => {
        if (!s) return;
        const off = i - Math.max(q, 0);
        s.style.transform = `translate3d(0, ${(off * 100).toFixed(3)}%, 0)`;
        s.style.visibility = Math.abs(off) < 1.05 ? "visible" : "hidden";
        s.classList.toggle("on", Math.abs(off) < 0.3);
        s.style.pointerEvents = Math.abs(off) < 0.3 ? "auto" : "none";
      });
    };
    const frame = (now: number) => {
      raf = 0;
      const goal = target();
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      cur = Number.isNaN(cur) ? goal : cur + (goal - cur) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - cur) < 0.0004) cur = goal;
      draw(cur);
      if (cur !== goal) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    measure();
    frame(performance.now());
    const onResize = () => {
      measure();
      ask();
    };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, [still, cards.length]);

  if (still) {
    // Phones (upright or on their side), upright tablets and reduced motion: the same screens one after another, with a small row of cards.
    return (
      <div className="scene-still">
        {screens.map((s, i) => (
          <div key={s.key} id={anchors.find((a) => a.step === i)?.id} className="scene-still-screen on relative">
            {s.node}
            {STILL_ROWS.includes(i) && (
              <div className="no-scrollbar still-row mt-6 flex snap-x gap-3 overflow-x-auto px-[clamp(16px,4vw,48px)] pb-2">
                {rotate(cards, STILL_ROWS.indexOf(i) * 3).slice(0, i === 6 ? 6 : 4).map((c) => (
                  <Link key={c.key} href={c.href ?? "#work"} aria-label={c.name} className="h-44 w-36 shrink-0 snap-start overflow-hidden rounded-2xl">
                    <Media src={c.src} alt={c.name} seed={`still-${i}-${c.seed}`} name={c.name} tint={c.tint} kind={c.kind} ratio={4 / 5} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={wrap} className="scene relative" style={{ height: `${(1 + (STEPS - 1) * STEP) * 100}svh` }}>
      {anchors.map((a) => (
        <span key={a.id} id={a.id} className="pointer-events-none absolute left-0" style={{ top: `${a.step * STEP * 100}svh` }} aria-hidden />
      ))}
      <div ref={stage} className="scene-stage sticky top-0 h-[100svh] overflow-hidden">
        {screens.map((s, i) => (
          <div key={s.key} ref={(el) => void (screenEls.current[i] = el)} className="scene-screen absolute inset-0" style={{ transform: `translate3d(0, ${i * 100}%, 0)` }}>
            {s.node}
          </div>
        ))}
        {cards.map((c, i) => (
          <div key={c.key} ref={(el) => void (cardEls.current[i] = el)} className="scene-card absolute left-0 top-0 origin-center overflow-hidden rounded-[18px]" style={{ zIndex: 20 + i, opacity: 0 }}>
            <Link href={c.href ?? "#work"} aria-label={c.name} className="block size-full">
              <Media src={c.src} alt={c.name} seed={c.seed} name={c.name} tint={c.tint} kind={c.kind} ratio={4 / 5} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Words that go from soft grey to full colour one after another when their screen arrives. */
export function Words({ text, className = "", accent, fast }: { text: string; className?: string; accent?: boolean; fast?: boolean }) {
  return (
    <span className={`words ${accent ? "words-accent" : ""} ${className}`}>
      {text.split(" ").map((w, i) => (
        <span key={i} style={{ transitionDelay: `${i * (fast ? 22 : 55)}ms` }}>
          {w}{" "}
        </span>
      ))}
    </span>
  );
}

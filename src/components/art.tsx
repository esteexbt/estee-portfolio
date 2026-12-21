// Placeholder covers, drawn in code from each project's name and colour.
// They stand in until real work comes from your design library: drop a cover image into
// public/assets/projects/<slug>/ and the real one shows instead (see Media below).
import type { CSSProperties, ReactNode } from "react";

export type ArtKind = "site" | "dash" | "poster" | "phone" | "brand" | "mesh";
const KINDS: ArtKind[] = ["site", "dash", "poster", "phone", "brand", "mesh"];
const HUES = ["#ff5b2e", "#5b5bff", "#b6f25e", "#ffd23f", "#ff7ac6", "#2ee6c5", "#8b5cf6", "#ff9f1c"];
const FONT = "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif";

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ctx = { w: number; h: number; r: () => number; tint: string; hue: string; hue2: string; name: string; id: string };
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];
const bar = (x: number, y: number, w: number, h: number, fill: string, o = 1, key?: string | number) => (
  <rect key={key} x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={o} />
);

function Site({ w, h, r, tint, hue, hue2, name, id }: Ctx) {
  const m = w * 0.06;
  const ink = "#141414";
  return (
    <>
      <rect width={w} height={h} fill="#fbfaf7" />
      <circle cx={m + 6} cy={m + 4} r={6} fill={hue} />
      <text x={m + 18} y={m + 8.5} fontSize={11} fontWeight={600} fill={ink} fontFamily={FONT}>{name}</text>
      {[0, 1, 2].map((i) => bar(w * 0.5 + i * 34, m + 1, 26, 6, ink, 0.18, i))}
      {bar(w - m - 46, m - 3, 46, 14, ink)}
      <text x={m} y={h * 0.34} fontSize={w * 0.075} fontWeight={600} letterSpacing={-1.2} fill={ink} fontFamily={FONT}>Make it</text>
      <text x={m} y={h * 0.34 + w * 0.08} fontSize={w * 0.075} fontWeight={600} letterSpacing={-1.2} fill={ink} opacity={0.35} fontFamily={FONT}>{r() > 0.5 ? "unforgettable." : "stand out."}</text>
      {bar(m, h * 0.52, w * 0.32, 6, ink, 0.15)}
      {bar(m, h * 0.52 + 12, w * 0.24, 6, ink, 0.15)}
      {bar(m, h * 0.66, 70, 18, hue)}
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tint} />
          <stop offset="1" stopColor={hue2} />
        </linearGradient>
      </defs>
      <rect x={w * 0.56} y={h * 0.2} width={w * 0.38} height={h * 0.56} rx={14} fill={`url(#${id}g)`} />
      <circle cx={w * 0.75} cy={h * 0.48} r={h * 0.13} fill="#fff" opacity={0.85} />
      <circle cx={w * 0.75} cy={h * 0.48} r={h * 0.06} fill={hue} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={m + i * ((w - 2 * m) / 3)} y={h * 0.84} width={(w - 2 * m) / 3 - 8} height={h * 0.3} rx={10} fill={i === 1 ? hue : "#ecebe6"} opacity={i === 1 ? 0.9 : 1} />
      ))}
    </>
  );
}

function Dash({ w, h, r, hue, name, id }: Ctx) {
  const pts = Array.from({ length: 9 }, (_, i) => [w * 0.3 + (i * w * 0.64) / 8, h * 0.62 - r() * h * 0.28] as const);
  const line = pts.map((p) => p.join(",")).join(" ");
  return (
    <>
      <rect width={w} height={h} fill="#0c0c0e" />
      <rect x={0} y={0} width={w * 0.22} height={h} fill="#141417" />
      <circle cx={w * 0.06} cy={h * 0.08} r={6} fill={hue} />
      {[0, 1, 2, 3, 4].map((i) => bar(w * 0.04, h * 0.2 + i * 18, w * (0.1 + r() * 0.06), 6, "#fff", i === 1 ? 0.7 : 0.18, i))}
      <text x={w * 0.28} y={h * 0.12} fontSize={13} fontWeight={600} fill="#fff" fontFamily={FONT}>{name}</text>
      {bar(w * 0.28, h * 0.16, 60, 5, "#fff", 0.25)}
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={hue} stopOpacity={0.45} />
          <stop offset="1" stopColor={hue} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${w * 0.3},${h * 0.66} ${line} ${w * 0.94},${h * 0.66}`} fill={`url(#${id}a)`} />
      <polyline points={line} fill="none" stroke={hue} strokeWidth={2.2} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={w * 0.28 + i * w * 0.23} y={h * 0.72} width={w * 0.21} height={h * 0.22} rx={9} fill="#18181c" stroke="#26262c" />
          <text x={w * 0.3 + i * w * 0.23} y={h * 0.84} fontSize={14} fontWeight={600} fill="#fff" fontFamily={FONT}>{`${Math.round(10 + r() * 89)}${i === 1 ? "%" : "k"}`}</text>
          {bar(w * 0.3 + i * w * 0.23, h * 0.88, 34, 4, i === 0 ? hue : "#fff", i === 0 ? 1 : 0.2)}
        </g>
      ))}
    </>
  );
}

function Poster({ w, h, r, hue, hue2, name }: Ctx) {
  const dark = r() > 0.55;
  const bg = dark ? "#121212" : hue;
  const ink = dark ? hue : "#121212";
  const big = Math.min(w / Math.max(name.length, 3) * 1.5, h * 0.42);
  return (
    <>
      <rect width={w} height={h} fill={bg} />
      <circle cx={w * (0.65 + r() * 0.2)} cy={h * (0.25 + r() * 0.2)} r={h * 0.32} fill={hue2} opacity={dark ? 0.9 : 0.75} />
      <path d={`M0 ${h} L${w * 0.45} ${h * 0.55} L${w * 0.45} ${h}Z`} fill={ink} opacity={0.12} />
      <text x={w * 0.05} y={h * 0.86} fontSize={big} fontWeight={800} letterSpacing={-big * 0.06} fill={ink} fontFamily={FONT}>{name.toUpperCase()}</text>
      {bar(w * 0.06, h * 0.08, 50, 6, ink, 0.6)}
      {bar(w * 0.06, h * 0.08 + 12, 30, 6, ink, 0.3)}
      <g transform={`translate(${w * 0.86} ${h * 0.12})`} fill={ink}>
        <path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" />
      </g>
    </>
  );
}

function Phone({ w, h, r, tint, hue, hue2, name, id }: Ctx) {
  const ph = h * 0.86;
  const pw = Math.min(ph * 0.49, w * 0.42);
  const two = w / h > 1.1;
  const one = (x: number, y: number, rot: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={pw * 0.16} fill="#111" />
      <rect x={-pw / 2 + 4} y={-ph / 2 + 4} width={pw - 8} height={ph - 8} rx={pw * 0.14} fill={k ? "#f6f5f2" : "#fff"} />
      <rect x={-pw * 0.16} y={-ph / 2 + 9} width={pw * 0.32} height={7} rx={3.5} fill="#111" />
      <text x={-pw / 2 + 12} y={-ph / 2 + 36} fontSize={pw * 0.1} fontWeight={700} fill="#111" fontFamily={FONT}>{k ? "Activity" : name}</text>
      <rect x={-pw / 2 + 12} y={-ph / 2 + 46} width={pw - 24} height={ph * 0.3} rx={12} fill={`url(#${id}p)`} />
      <circle cx={pw / 2 - 30} cy={-ph / 2 + 70} r={10} fill="#fff" opacity={0.8} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={-pw / 2 + 22} cy={-ph / 2 + ph * 0.48 + i * 26} r={8} fill={i % 2 ? hue : tint} />
          {bar(-pw / 2 + 36, -ph / 2 + ph * 0.48 + i * 26 - 6, pw * (0.3 + r() * 0.2), 5, "#111", 0.5)}
          {bar(-pw / 2 + 36, -ph / 2 + ph * 0.48 + i * 26 + 2, pw * 0.22, 4, "#111", 0.18)}
        </g>
      ))}
      {bar(-pw / 2 + 12, ph / 2 - 36, pw - 24, 22, "#111")}
    </g>
  );
  return (
    <>
      <defs>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hue} />
          <stop offset="1" stopColor={hue2} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={tint} />
      <circle cx={w * 0.5} cy={h * 0.5} r={h * 0.42} fill="#fff" opacity={0.35} />
      {two ? [one(w * 0.36, h * 0.54, -6, 0), one(w * 0.64, h * 0.5, 6, 1)] : one(w * 0.5, h * 0.53, 0, 0)}
    </>
  );
}

function Brand({ w, h, r, hue, hue2, name }: Ctx) {
  const s = Math.min(w, h) * 0.3;
  const cx = w * 0.5;
  const cy = h * 0.42;
  const mark = Math.floor(r() * 4);
  return (
    <>
      <rect width={w} height={h} fill="#f3f1ec" />
      <g fill={hue}>
        {mark === 0 && (
          <>
            <circle cx={cx - s * 0.22} cy={cy} r={s * 0.4} />
            <circle cx={cx + s * 0.22} cy={cy} r={s * 0.4} fill={hue2} opacity={0.85} />
          </>
        )}
        {mark === 1 && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.28} />}
        {mark === 2 && <path d={`M${cx} ${cy - s / 2} L${cx + s / 2} ${cy + s / 2} L${cx - s / 2} ${cy + s / 2}Z`} />}
        {mark === 3 && <path d={`M${cx} ${cy - s / 2} L${cx + s * 0.14} ${cy - s * 0.14} L${cx + s / 2} ${cy} L${cx + s * 0.14} ${cy + s * 0.14} L${cx} ${cy + s / 2} L${cx - s * 0.14} ${cy + s * 0.14} L${cx - s / 2} ${cy} L${cx - s * 0.14} ${cy - s * 0.14}Z`} />}
      </g>
      {mark === 1 && <circle cx={cx} cy={cy} r={s * 0.18} fill="#f3f1ec" />}
      <text x={cx} y={cy + s * 0.5 + h * 0.13} textAnchor="middle" fontSize={Math.min(h * 0.1, w * 0.09)} fontWeight={700} letterSpacing={-1} fill="#141414" fontFamily={FONT}>{name}</text>
      {[hue, hue2, "#141414", "#ffffff"].map((c, i) => (
        <rect key={i} x={w * 0.06 + i * (w * 0.22)} y={h * 0.86} width={w * 0.2} height={h * 0.09} rx={6} fill={c} stroke="rgba(0,0,0,0.08)" />
      ))}
    </>
  );
}

function Mesh({ w, h, r, tint, hue, hue2, name, id }: Ctx) {
  const blob = (k: string, c: string, x: number, y: number, rad: number) => (
    <g key={k}>
      <defs>
        <radialGradient id={`${id}${k}`}>
          <stop offset="0" stopColor={c} stopOpacity={0.95} />
          <stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={rad} fill={`url(#${id}${k})`} />
    </g>
  );
  return (
    <>
      <rect width={w} height={h} fill="#16141a" />
      {blob("1", hue, w * r(), h * 0.2, w * 0.6)}
      {blob("2", hue2, w * (0.6 + r() * 0.4), h * 0.9, w * 0.55)}
      {blob("3", tint, w * 0.2, h * 0.95, w * 0.4)}
      <rect x={w * 0.2} y={h * 0.3} width={w * 0.6} height={h * 0.4} rx={16} fill="#fff" opacity={0.16} stroke="#fff" strokeOpacity={0.35} />
      <text x={w * 0.5} y={h * 0.53} textAnchor="middle" fontSize={Math.min(w * 0.08, h * 0.11)} fontWeight={700} letterSpacing={-1} fill="#fff" fontFamily={FONT}>{name}</text>
      {bar(w * 0.42, h * 0.59, w * 0.16, 5, "#fff", 0.5)}
    </>
  );
}

const DRAW: Record<ArtKind, (c: Ctx) => ReactNode> = { site: Site, dash: Dash, poster: Poster, phone: Phone, brand: Brand, mesh: Mesh };

/** A drawn placeholder cover. `seed` keeps each tile the same between visits; `ratio` is width / height. */
export function Art({ seed, name, tint, kind, ratio = 4 / 3, className = "", style }: { seed: string; name: string; tint: string; kind?: ArtKind; ratio?: number; className?: string; style?: CSSProperties }) {
  const r = rng(hash(seed));
  const w = 400;
  const h = Math.round(w / ratio);
  const k = kind ?? pick(r, KINDS);
  const hue = pick(r, HUES);
  let hue2 = pick(r, HUES);
  if (hue2 === hue) hue2 = HUES[(HUES.indexOf(hue) + 3) % HUES.length];
  const id = `art${hash(seed).toString(36)}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className={`block size-full ${className}`} style={style} aria-hidden>
      {DRAW[k]({ w, h, r, tint, hue, hue2, name, id })}
    </svg>
  );
}

/** Shows the real cover when there is one, the drawn placeholder when there isn't. */
export function Media({ src, alt, seed, name, tint, kind, ratio, className = "" }: { src?: string; alt: string; seed: string; name: string; tint: string; kind?: ArtKind; ratio?: number; className?: string }) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" decoding="async" className={`block size-full object-cover ${className}`} />;
  return <Art seed={seed} name={name} tint={tint} kind={kind} ratio={ratio} className={className} />;
}

/** Picks a cover style that fits what the project is. */
export function kindFor(kinds: string[], i = 0): ArtKind {
  const k = kinds[0];
  const opts: Record<string, ArtKind[]> = {
    Product: ["site", "dash", "phone"],
    Brand: ["brand", "poster", "mesh"],
    Motion: ["mesh", "poster"],
    Graphics: ["poster", "brand"],
  };
  const o = opts[k] ?? KINDS;
  return o[i % o.length];
}

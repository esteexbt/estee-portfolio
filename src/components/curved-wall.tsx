"use client";
// The hero's two walls of work, drawn with WebGL so the pictures themselves bend.
// All the project images are packed into one sheet (columns of tiles). A shader then lays that
// sheet onto each side of the screen as a curved surface: tiles are big at the screen edge and
// squeeze smaller toward the middle, rows bow into a C, and the wall's inner edge is a C too
// (wider at the top and bottom, pinched in the middle). The sheet scrolls up through it, so the
// wall keeps rolling. One canvas, paused when the hero is off screen.
import { useEffect, useRef } from "react";

const COLS = 6; // columns in the sheet: the first three are the left wall, the last three the right
const ROWS = 18; // tiles per column, enough that the far column (18 rows on screen) needn't repeat
const SHEET_W = 2048; // sheet size in pixels (powers of two, so the GPU can smooth it)
const SHEET_H = 4096;

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// s: 0 at the screen edge, growing toward the middle. y: 0 top, 1 bottom.
const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uIntro;
uniform vec4 uBg;

const float E0 = 0.2;    // inner edge at mid height, share of screen width
const float E1 = 0.045;  // how much further the wall reaches at the top and bottom
const float NC = 3.0;    // columns across one wall
const float B = 1.2;     // how much tiles squeeze across toward the inner edge
const float K = 2.2;     // how much they shrink top to bottom toward the inner edge

vec4 wall(float s, float y, float side) {
  float d = 2.0 * y - 1.0;
  float edge = E0 + E1 * d * d;
  if (s > edge) return vec4(0.0);
  float t = s / edge;
  // Across: tiles squeeze as the wall turns away toward the middle.
  float u = (t + B * t * t) / (1.0 + B);
  float k = 1.0 + K * u * u;
  // Down: further parts are smaller, so rows bow toward the middle line (a C curve).
  float aspect = uRes.y / uRes.x;
  float colW = edge * (1.0 + B) / NC; // screen width of one column at the outer edge
  float v = d * 0.5 * aspect / (colW * 0.6667) * k;
  // The right wall reads left to right too, so it runs the other way across the sheet.
  float ax = (side > 0.5 ? (float(${COLS}) - u * NC) : u * NC) / float(${COLS});
  float ay = v / float(${ROWS}) + uTime * 0.0067 + side * 0.5 + (1.0 - uIntro) * (1.0 - uIntro) * 0.3;
  vec4 c = texture2D(uTex, vec2(ax, ay));
  float soft = 1.0 - smoothstep(edge - 0.018, edge, s);
  float a = c.a * soft * smoothstep(0.0, 0.35, uIntro);
  // Slight wash toward the inner edge, like the reference.
  vec3 col = mix(c.rgb, uBg.rgb, smoothstep(0.55, 1.0, t) * 0.35);
  return vec4(col * a, a);
}

void main() {
  vec2 q = gl_FragCoord.xy / uRes;
  float y = 1.0 - q.y;
  vec4 c = q.x < 0.5 ? wall(q.x, y, 0.0) : wall(1.0 - q.x, y, 1.0);
  gl_FragColor = c;
}
`;

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

// How many different images each column gets, [edge, middle, far], for one wall. The far column shows
// the most rows at once, so it gets the most. No image is ever in two columns.
const SPLITS = [
  [9, 18, 18],
  [9, 9, 18],
  [6, 9, 9],
  [6, 6, 9],
  [6, 6, 6],
  [3, 6, 6],
];

/** Which image goes in a column and row, for n images. */
function planner(n: number) {
  const split = SPLITS.find((s) => (s[0] + s[1] + s[2]) * 2 <= n);
  if (!split) return (c: number, row: number) => (c * 5 + row) % Math.max(1, n); // too few to split up
  const sizes = [...split, ...[...split].reverse()]; // the right wall runs from far to edge
  const starts = sizes.map((_, i) => sizes.slice(0, i).reduce((a, b) => a + b, 0));
  return (c: number, row: number) => starts[c] + (row % sizes[c]);
}

/** Packs the images into one sheet of rounded tiles. */
async function buildSheet(srcs: string[], bg: string) {
  const imgs = await Promise.all(
    srcs.map(
      (src) =>
        new Promise<HTMLImageElement | null>((res) => {
          const im = new Image();
          im.decoding = "async";
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = src;
        }),
    ),
  );
  const ok = imgs.filter(Boolean) as HTMLImageElement[];
  const cv = document.createElement("canvas");
  cv.width = SHEET_W;
  cv.height = SHEET_H;
  const x = cv.getContext("2d")!;
  const cw = SHEET_W / COLS;
  const ch = SHEET_H / ROWS;
  const gap = 9;
  const r = 11;
  const at = planner(ok.length);
  for (let c = 0; c < COLS; c++) {
    await new Promise((r) => setTimeout(r)); // a breath between columns, so scrolling and taps stay smooth
    for (let row = 0; row < ROWS; row++) {
      const im = ok[at(c, row)];
      const bx = c * cw + gap;
      const by = row * ch + gap + Math.round(((c * 0.37) % 1) * ch);
      const w = cw - gap * 2;
      const h = ch - gap * 2;
      x.save();
      x.beginPath();
      x.roundRect(bx, by, w, h, r);
      if (by + h > SHEET_H) x.roundRect(bx, by - SHEET_H, w, h, r); // wraps to the top
      x.clip();
      for (const oy of by + h > SHEET_H ? [0, -SHEET_H] : [0]) {
        x.fillStyle = bg;
        x.fillRect(bx, by + oy, w, h);
        if (im) {
          const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
          const iw = im.naturalWidth * s;
          const ih = im.naturalHeight * s;
          x.drawImage(im, bx + (w - iw) / 2, by + oy + (h - ih) * (ih > h * 1.4 ? 0.25 : 0.5), iw, ih);
        }
      }
      x.restore();
    }
  }
  return cv;
}

export function CurvedWall({ images, className = "" }: { images: string[]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = images.join("|");
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return;
    let alive = true;
    let raf = 0;
    let visible = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uIntro = gl.getUniformLocation(prog, "uIntro");
    const uBg = gl.getUniformLocation(prog, "uBg");
    gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0);

    const bgCss = getComputedStyle(cv).getPropertyValue("--background").trim() || "#ffffff";
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.fillStyle = bgCss;
    const hex = probe.fillStyle as string;
    const bg = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    gl.uniform4f(uBg, bg[0] || 1, bg[1] || 1, bg[2] || 1, 1);
    const tileBg = getComputedStyle(cv).getPropertyValue("--secondary").trim() || "#eeeeee";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.round(cv.clientWidth * dpr);
      const h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    let start = 0;
    let ready = false;
    const draw = (now: number) => {
      raf = 0;
      if (!alive || !ready) return;
      if (!start) start = now;
      const t = (now - start) / 1000;
      const intro = reduce ? 1 : Math.min(1, t / 1.4);
      const ease = 1 - Math.pow(1 - intro, 3);
      gl.uniform1f(uTime, reduce ? 0 : t);
      gl.uniform1f(uIntro, ease);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf && visible && ready) raf = requestAnimationFrame(draw);
    };

    // Phones never show the wall, so they never download it. It loads once the page itself is done,
    // and also if a small window is made bigger later.
    let asked = false;
    const load = () => {
      if (asked || !alive || !cv.clientWidth) return;
      asked = true;
      buildSheet(images, tileBg).then(show);
    };
    const show = (sheet: HTMLCanvasElement) => {
      if (!alive) return;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      resize();
      ready = true;
      kick();
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });

    const ro = new ResizeObserver(() => {
      if (!cv.clientWidth) return;
      if (document.readyState === "complete") load();
      resize();
      if (reduce && ready) requestAnimationFrame(draw);
      kick();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      kick();
    });
    io.observe(cv);
    const vis = () => {
      visible = !document.hidden;
      kick();
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("load", load);
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={ref} className={className} aria-hidden />;
}

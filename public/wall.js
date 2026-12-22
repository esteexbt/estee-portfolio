// The hero's two walls of work, drawn with WebGL so the pictures themselves bend.
// The images are packed into one sheet (6 columns of 18 tiles), baked by scripts/images.mjs. A shader
// lays that sheet onto each side of the screen as a curved surface: tiles are big at the screen edge
// and squeeze smaller toward the middle, rows bow into a C, and so does the wall's inner edge.
// The sheet scrolls up through it, so the wall keeps rolling. It pauses when off screen.
//
// This is plain JavaScript because it's written straight into the page, so the wall draws while the
// page is still loading. src/components/curved-wall.tsx picks it up from there.
(function () {
  if (window.startWall) return;
  var VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;
  // s: 0 at the screen edge, growing toward the middle. y: 0 top, 1 bottom.
  var FRAG = `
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
  float ax = (side > 0.5 ? (float(6) - u * NC) : u * NC) / float(6);
  float ay = v / float(18) + uTime * 0.0067 + side * 0.5 + (1.0 - uIntro) * (1.0 - uIntro) * 0.3;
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

  // Sheets already fetched and unpacked in this visit, so switching sides shows them at once.
  var cache = new Map();
  window.loadWall = function (url) {
    var p = cache.get(url);
    if (!p) {
      p = fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        })
        .then(function (b) {
          return createImageBitmap(b, { premultiplyAlpha: "none" });
        });
      p.catch(function () {
        cache.delete(url);
      });
      cache.set(url, p);
    }
    return p;
  };

  function shader(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  // sheet: { small, full } addresses. Without one, onNeed() is called when the wall wants a picture.
  window.startWall = function (cv, sheet, onNeed) {
    if (cv.wall) return cv.wall;
    var gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(prog, "uRes");
    var uTime = gl.getUniformLocation(prog, "uTime");
    var uIntro = gl.getUniformLocation(prog, "uIntro");
    gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0);

    var probe = document.createElement("canvas").getContext("2d");
    probe.fillStyle = getComputedStyle(cv).getPropertyValue("--background").trim() || "#ffffff";
    var hex = probe.fillStyle;
    var bg = [1, 3, 5].map(function (i) {
      return parseInt(hex.slice(i, i + 2), 16) / 255;
    });
    gl.uniform4f(gl.getUniformLocation(prog, "uBg"), isNaN(bg[0]) ? 1 : bg[0], isNaN(bg[1]) ? 1 : bg[1], isNaN(bg[2]) ? 1 : bg[2], 1);

    var alive = true, visible = true, ready = false, asked = false, sharp = false;
    var raf = 0, start = 0, tex = null;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      var w = Math.round(cv.clientWidth * dpr);
      var h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    }
    function draw(now) {
      raf = 0;
      if (!alive || !ready) return;
      if (!start) start = now;
      var t = (now - start) / 1000;
      // The way in: the wall rolls up into place and settles as it fades in.
      var intro = reduce ? 1 : Math.min(1, t / 1.4);
      gl.uniform1f(uTime, reduce ? 0 : t);
      gl.uniform1f(uIntro, 1 - Math.pow(1 - intro, 3));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    }
    function kick() {
      if (!raf && visible && ready) raf = requestAnimationFrame(draw);
    }
    function show(pic) {
      if (!alive) return;
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      var aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      resize();
      ready = true;
      if (raf) cancelAnimationFrame(raf);
      draw(performance.now()); // straight away, not on the next frame
    }
    // Phones never show the wall, so they never download it. If a small window is made bigger
    // later, it loads then.
    function load() {
      if (asked || !alive || !cv.clientWidth) return;
      if (!sheet) {
        if (!onNeed) return;
        asked = true;
        return onNeed(show);
      }
      asked = true;
      // The tiny copy goes up first, then the sharp one takes its place.
      window.loadWall(sheet.small).then(
        function (b) {
          if (!sharp) show(b);
        },
        function () {},
      );
      window.loadWall(sheet.full).then(
        function (b) {
          sharp = true;
          show(b);
        },
        function () {},
      );
    }

    var ro = new ResizeObserver(function () {
      if (!cv.clientWidth) return;
      load();
      resize();
      if (reduce && ready) requestAnimationFrame(draw);
      kick();
    });
    ro.observe(cv);
    var io = new IntersectionObserver(function (e) {
      visible = e[e.length - 1].isIntersecting && !document.hidden;
      kick();
    });
    io.observe(cv);
    function vis() {
      visible = !document.hidden;
      kick();
    }
    document.addEventListener("visibilitychange", vis);
    load();

    cv.wall = {
      stop: function () {
        alive = false;
        cv.wall = null;
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", vis);
      },
    };
    return cv.wall;
  };
})();

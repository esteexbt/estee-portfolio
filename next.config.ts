import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

// What the pages are allowed to load. Everything comes from this site, except the YouTube player.
// If you add an outside service later (analytics, a form, a new video host), allow it here first.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "frame-src https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const day = 86400;
    const keep = [{ key: "Cache-Control", value: `public, max-age=${day}, stale-while-revalidate=${day * 30}` }];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        ],
      },
      // Visitors' browsers keep images for a day, so moving around and coming back is quick.
      ...["/assets/:path*", "/logos/:path*", "/icons/:path*", "/og/:path*"].map((source) => ({ source, headers: keep })),
      // The baked walls get a new name whenever they change, so browsers can keep them for good.
      { source: "/assets/wall/:file(sheet-.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Other websites can't show your project images straight from your site.
      { source: "/assets/projects/:path*", headers: [{ key: "Cross-Origin-Resource-Policy", value: "same-origin" }] },
    ];
  },
};

export default nextConfig;

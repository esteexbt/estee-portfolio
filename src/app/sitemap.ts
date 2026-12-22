import type { MetadataRoute } from "next";
import { sideKeys, sides } from "@/content/site";
import { getMedia } from "@/lib/media";
import { shown } from "@/lib/pool";
import { abs } from "@/lib/seo";

// Every page on the site, with its images, so Google finds them all. Updates itself from site.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: abs("/"), priority: 1 },
    ...sideKeys.map((k) => ({ url: abs(`/${k}`), priority: 0.9, images: [abs(sides[k].photo)] })),
    ...sideKeys.flatMap((k) =>
      shown(sides[k]).map((p) => {
        const m = getMedia(p.slug);
        return { url: abs(`/${k}/work/${p.slug}`), priority: 0.7, images: [m.cover, ...m.screens].filter((x) => !!x).map((x) => abs(x as string)) };
      }),
    ),
  ];
}

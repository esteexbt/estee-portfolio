import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { sides, type Project, type Side } from "@/content/site";
import { getMedia, youtubeEmbed } from "@/lib/media";

/* The site's main address. Every page tells Google this is the real one, so copies on other
   addresses don't compete with it. Change this one line when you get your own domain. */
export const SITE_URL = "https://esteexbt.vercel.app";

/* Paste the codes from Google Search Console and Bing Webmaster Tools here (just the code). */
export const VERIFY = { google: "", bing: "" };

export const PERSON = {
  name: "Chimbuzor Ogodo",
  alias: "Estee",
  role: "Brand, product and motion designer",
  alsoKnownAs: ["Estee", "esteexbt", "Estee xbt", "Ogodo Chimbuzor"],
};

export const SIDE_SEO = {
  estee: {
    title: "Estee (@esteexbt) | Web3 brand, product and motion designer",
    description: "Portfolio of Estee (esteexbt), also known as Chimbuzor Ogodo. Brand identity, product design and launch videos for crypto teams.",
  },
  chimbuzor: {
    title: "Chimbuzor Ogodo | Brand, product and motion designer",
    description: "Portfolio of Chimbuzor Ogodo, a freelance designer and builder. Brand identity, web apps, social media design and motion graphics for startups and businesses.",
  },
};

export const abs = (p: string) => new URL(p, SITE_URL).toString();

/** Title, description, main address and share card for one page. */
export function pageMeta({ title, description, path: p, image, alt }: { title: string; description: string; path: string; image: string; alt: string }): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt }];
  return {
    title,
    description,
    alternates: { canonical: p },
    openGraph: { type: "website", siteName: "Chimbuzor Ogodo (Estee)", locale: "en_US", title, description, url: p, images },
    twitter: { card: "summary_large_image", site: "@esteexbt", creator: "@esteexbt", title, description, images: [{ url: image, alt }] },
  };
}

/** The share picture for a project, or the side's own one if it has no cover copy. */
export function projectCard(side: Side, p: Project) {
  const f = `/assets/og/${p.slug}.jpg`;
  return fs.existsSync(path.join(process.cwd(), "public", f)) ? f : `/og/${side.key}.jpg`;
}

const personId = abs("/#person");

function person() {
  const same = new Set(Object.values(sides).flatMap((s) => s.socials.map((l) => l.href)));
  return {
    "@type": "Person",
    "@id": personId,
    name: PERSON.name,
    alternateName: PERSON.alsoKnownAs,
    url: abs("/"),
    image: abs(sides.chimbuzor.photo),
    jobTitle: PERSON.role,
    description: SIDE_SEO.chimbuzor.description,
    knowsAbout: ["Brand identity", "Logo design", "Product design", "UI design", "Web development", "Motion graphics", "Social media design", "Web3"],
    sameAs: [...same],
  };
}

const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });

export function homeData() {
  return graph(person(), {
    "@type": "WebSite",
    "@id": abs("/#website"),
    url: abs("/"),
    name: "Chimbuzor Ogodo (Estee)",
    alternateName: ["Chimbuzor Ogodo", "Estee", "esteexbt"],
    publisher: { "@id": personId },
  });
}

export function sideData(side: Side) {
  return graph(person(), {
    "@type": "ProfilePage",
    "@id": abs(`/${side.key}`),
    url: abs(`/${side.key}`),
    name: SIDE_SEO[side.key].title,
    mainEntity: { "@id": personId },
  });
}

export function projectData(side: Side, p: Project) {
  const m = getMedia(p.slug);
  const url = abs(`/${side.key}/work/${p.slug}`);
  return graph(
    person(),
    {
      "@type": "CreativeWork",
      "@id": url,
      url,
      name: p.name,
      headline: p.line,
      description: p.summary,
      ...(p.year ? { dateCreated: p.year } : {}),
      creator: { "@id": personId },
      genre: p.kind,
      image: [m.cover, ...m.screens].filter((x) => !!x).map((x) => abs(x as string)),
      ...(p.video ? { video: { "@type": "VideoObject", name: `${p.name} video`, description: p.summary, embedUrl: youtubeEmbed(p.video)?.split("?")[0], thumbnailUrl: m.cover && abs(m.cover) } } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: side.fullName, item: abs(`/${side.key}`) },
        { "@type": "ListItem", position: 2, name: p.name, item: url },
      ],
    },
  );
}

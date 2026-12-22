// Logos for the "Worked on" cards. Names match workedOn in site.ts. A card with no logo shows the
// name in text until the logo file comes in; drop the file in public/logos and add it here.
// slug opens that project's page on this site; bg is the logo's own background colour.
export type Logo = { src?: string; bg?: string; slug?: string; w?: number };

export const logos: Record<string, Logo> = {
  Gooplabb: { src: "/logos/gooplabb.png", slug: "gooplabb", w: 0.32 },
  Grevit: { src: "/logos/grevit.png", slug: "grevit", w: 0.62 },
  Kopium: { slug: "kopium" },
  Veillint: { slug: "veillint" },
  Aumo: { src: "/logos/aumo.png", bg: "#0a0a0a", slug: "aumo", w: 0.6 },
  "WAGMI Basement": { src: "/logos/wagmi.png", bg: "#0a0a0a", slug: "wagmi-basement", w: 0.34 },
  "Houdini Swap": { src: "/logos/houdini.png", slug: "houdini-swap-merch", w: 0.66 },
  "Rebirth Odyssey": { slug: "rebirth-odyssey" },
  "4im Digitals": { slug: "4im-digitals" },
  "Dris Digitals": { slug: "dris-digitals" },
  mycampustore: { src: "/logos/mycampustore.png", bg: "#17b365", slug: "mycampustore", w: 0.5 },
  "Light House": { src: "/logos/light-house.png", w: 0.62, slug: "light-house" },
  "Real Range Autos": { slug: "real-range-autos" },
  Mulex: { src: "/logos/mulex.png", w: 0.6, slug: "mulex" },
  JobKard: { slug: "jobkard" },
  "The Finance Cycle Network": { src: "/logos/tfcn.png", bg: "#ffffff", slug: "finance-cycle-network", w: 0.36 },
  "FUTO Tech Community": { src: "/logos/futo-tech.png", slug: "futo-tech-community", w: 0.64 },
};

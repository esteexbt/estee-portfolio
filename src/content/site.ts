/*
  ALL SITE CONTENT LIVES IN THIS FILE.

  How to update a project:
  1. Find it below by its name.
  2. Change the text, links or year.
  3. Drop its media into public/assets/projects/<slug>/ using these names:
       cover.jpg (or .png / .webp)   the card image
       loop.mp4                       a short muted clip that plays on hover
       screen-1.jpg, screen-2.jpg ... extra images on the project page
     The site picks them up by itself. No code changes needed.
  4. Anything marked "demo" is placeholder text. Replace it, then set demo: false.

  Videos: put a YouTube embed link (https://www.youtube.com/embed/VIDEO_ID) or a normal
  YouTube link in `video` or `reel.video`, and it plays in a pop-up player.
*/

export type SideKey = "estee" | "chimbuzor";
export type Kind = "Product" | "Brand" | "Motion" | "Graphics";

export type Project = {
  slug: string;
  name: string;
  kind: Kind[];
  line: string; // one short line for cards
  year?: string;
  summary: string; // what it is, in your words
  role: string; // what you did
  result?: string; // what came of it
  links?: { label: string; href: string }[];
  video?: string; // YouTube link
  featured?: boolean;
  orbit?: boolean; // shows in the hero ring
  status?: "Live" | "Winner" | "Shipped" | "In progress";
  tint: string; // fallback cover colour until you add a cover image
  demo?: boolean; // true while the text is placeholder
};

export type Side = {
  key: SideKey;
  name: string;
  fullName: string;
  label: string; // Web3 or Web2
  photo: string;
  photoAlt: string;
  /** The same person cut out on a clear background, for places where the photo sits on a colour
   *  (the first page, the reel card). Falls back to photo. */
  cutout?: string;
  /** Where the face sits in the photo, from 0 to 1: x is the middle of the head, y is the eye line.
   *  The hero centres the head on x and runs the band of work around y. Update these if you swap the photo.
   *  crop is where the hero cuts the photo (the chest line, 0 to 1 from the top). ring is the band's size, as a share of the photo's width. */
  photoFocus: { x: number; y: number; crop?: number; ring?: number };
  headline: [string, string]; // first line in sans, second line in serif italic
  intro: string;
  badge: string;
  available: [string, string];
  reel: { title: string; note: string; video?: string; demo?: boolean };
  videos?: { title: string; line: string; video: string; poster: string }[]; // the Video edits section
  about: string; // one short paragraph, revealed word by word on scroll
  contact: { label: string; href: string; primary?: boolean }[];
  socials: { label: string; href: string }[];
  email: string;
  since: string; // small line under the hero buttons
  audience: string; // who you work with, one line
  workedOn: string[]; // names shown in the "Worked on" row (text only, no logos)
  services: { kind: Kind; title: string; line: string }[];
  ways: { title: string; line: string; popular?: boolean }[];
  marquee: string[];
  projects: Project[];
};


export const sides: Record<SideKey, Side> = {
  estee: {
    key: "estee",
    name: "Estee",
    fullName: "Estee",
    label: "Web3",
    photo: "/assets/people/estee.webp",
    photoAlt: "Estee's duck avatar in a green hoodie and sunglasses",
    photoFocus: { x: 0.55, y: 0.36, crop: 0.99, ring: 0.5 },
    headline: ["Designs like a creative,", "ships like a cracked dev."],
    intro:
      "I'm Estee. I design and build for Web3, from the logo and the launch video to the app itself.",
    badge: "Design by Estee \u2726 Brand \u2726 Product \u2726 Motion \u2726 ",
    available: ["Open for Web3 work", "Freelance and full-time."],
    reel: {
      title: "Web3 showreel",
      video: "https://youtu.be/wInYoMPtfG8",
      note: "Add your Web3 reel's YouTube link in site.ts to play it here.",
      demo: true,
    },
    about:
      "I've been designing since 2021. These days I design the brand, build the product and cut the launch video myself, mostly for crypto teams and for my own builds like Gooplabb and Grevit.",
    contact: [
      { label: "DM me on X", href: "https://x.com/esteexbt", primary: true },
      { label: "Telegram", href: "https://t.me/esteexbt" },
    ],
    socials: [
      { label: "X", href: "https://x.com/esteexbt" },
      { label: "Telegram", href: "https://t.me/esteexbt" },
      { label: "Behance", href: "https://www.behance.net/esteexbt" },
      { label: "GitHub", href: "https://github.com/esteexbt" },
      { label: "YouTube", href: "https://youtube.com/@esteexbt" },
    ],
    email: "esteexbt@gmail.com",
    since: "Designing since 2021",
    audience: "Crypto teams, founders and my own builds.",
    workedOn: ["Gooplabb", "Grevit", "Kopium", "Veillint", "Aumo", "WAGMI Basement", "Houdini Swap", "Rebirth Odyssey"],
    services: [
      { kind: "Brand", title: "Brand", line: "Logos, guidelines and the look a token launch needs." },
      { kind: "Product", title: "Product", line: "Apps and sites designed and built end to end." },
      { kind: "Motion", title: "Motion", line: "Launch videos and loops for X and YouTube." },
    ],
    ways: [
      { title: "One project", line: "A logo, a site or a video, start to finish." },
      { title: "Monthly", line: "Design and motion on call for your team each month.", popular: true },
      { title: "Full launch", line: "Brand, product and launch video as one package." },
    ],
    marquee: ["Brand identity", "Product design", "Motion graphics", "Shipped onchain", "Design by Estee"],
    projects: [
      {
        slug: "gooplabb",
        video: "https://youtu.be/_j8pH9f525Y",
        name: "Gooplabb",
        kind: ["Product", "Brand"],
        line: "How a Solana token died",
        year: "2026",
        summary:
          "Gooplabb starts from dead Solana tokens and names the cause of death with evidence. It ties each warning on a live token to a real past collapse, and says \"inconclusive\" instead of guessing.",
        role: "Product idea, brand, UI design and build. Solo entry in the Long Tail hackathon (CoinGecko x Superteam).",
        links: [{ label: "gooplabb.com", href: "https://gooplabb.com" }, { label: "@gooplabb on X", href: "https://x.com/gooplabb" }],
        featured: true,
        orbit: true,
        status: "Live",
        tint: "#d7f59a",
      },
      {
        slug: "grevit",
        video: "https://youtu.be/wInYoMPtfG8",
        name: "Grevit",
        kind: ["Product", "Brand"],
        line: "Get paid as your views grow",
        year: "2026",
        summary:
          "Creators post their own videos for a host's campaign on YouTube and get paid as the views come in. The campaign money is locked up front, and payments run over the Fiber Network on Nervos CKB.",
        role: "Product, brand and full build. Solo entry in the Fiber Network hackathon.",
        links: [{ label: "grevitapp.com", href: "https://grevitapp.com" }],
        featured: true,
        orbit: true,
        status: "Live",
        tint: "#ffb0a8",
      },
      {
        slug: "kopium",
        name: "Kopium",
        kind: ["Product", "Brand"],
        line: "Launch a token with just a name",
        year: "2026",
        summary:
          "A launchpad for launching, trading and growing tokens. You type a coin name, AI sets up the rest, then helps market it after launch.",
        role: "Brand identity, UI design and build.",
        featured: true,
        orbit: true,
        tint: "#b9c8ff",
        demo: true,
      },
      {
        slug: "veillint",
        name: "Veillint",
        kind: ["Product", "Brand"],
        line: "Privacy preflight for Zcash apps",
        year: "2026",
        summary: "A privacy preflight tool for people building apps on Zcash.",
        role: "Product, brand identity and guideline.",
        // The site is paused on Vercel (22 Dec 2026). Once it is back, add: links: [{ label: "veillint.vercel.app", href: "https://veillint.vercel.app" }], status: "Live",
        featured: true,
        orbit: true,
        tint: "#e3dcff",
      },
      {
        slug: "aumo",
        name: "Aumo",
        kind: ["Brand"],
        line: "Identity for a treasury agent",
        summary: "Brand identity for Aumo, a Web3 treasury agent: logo, colour system, type and voice.",
        role: "Brand identity.",
        links: [{ label: "Behance case study", href: "https://www.behance.net/gallery/254183213/Aumo-brand-design" }],
        featured: true,
        orbit: true,
        tint: "#ffe2a3",
      },
      {
        slug: "wagmi-basement",
        name: "WAGMI Basement",
        kind: ["Brand"],
        line: "Brand for a Web3 education space",
        summary: "Full logo and branding for WAGMI Basement, the biggest Web3 community in Africa.",
        role: "Logo and brand identity.",
        links: [{ label: "Behance case study", href: "https://www.behance.net/gallery/247799001/WAGMI-Basement-Logo-Design-and-Branding" }],
        featured: true,
        orbit: true,
        tint: "#c6f1e4",
      },
      {
        slug: "rebirth-odyssey",
        name: "Rebirth Odyssey",
        kind: ["Graphics"],
        line: "Magazine and impact report",
        summary: "The magazine and impact report I designed as Head of Design at Rebirth Odyssey.",
        role: "Editorial and layout design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/251181547" }],
        featured: true,
        tint: "#d9d2ff",
      },
      {
        slug: "provyn",
        name: "PROVYN",
        kind: ["Brand"],
        line: "Brand for a Web3 knowledge layer",
        summary: "Brand identity for PROVYN, a knowledge layer for Web3 on Solana, Base and Sui.",
        role: "Logo and brand identity.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/251078079" }],
        featured: true,
        tint: "#e4e4e4",
      },
      {
        slug: "adrena",
        name: "Adrena",
        kind: ["Graphics"],
        line: "Thread covers for ZuestheCreator",
        year: "2026",
        summary: "Covers for ZuestheCreator's X content on Adrena, a perp exchange on Solana.",
        role: "Social post design.",
        featured: true,
        tint: "#e9c6ff",
      },
      {
        slug: "kizzy",
        name: "Kizzy",
        kind: ["Graphics"],
        line: "Thread covers for ZuestheCreator",
        year: "2026",
        summary: "Covers for ZuestheCreator's X content explaining Kizzy.",
        role: "Social post design.",
        tint: "#d7c9ff",
      },
      {
        slug: "quickbuy",
        name: "QuickBuy",
        kind: ["Graphics"],
        line: "Thread covers for ZuestheCreator",
        year: "2026",
        summary: "Covers for ZuestheCreator's X content on QuickBuy.",
        role: "Social post design.",
        tint: "#dcd0ff",
      },
      {
        slug: "privacy-series",
        name: "Privacy series",
        kind: ["Graphics"],
        line: "Post covers for Sir Khaycee",
        year: "2026",
        summary: "Covers for Sir Khaycee's X posts on onchain privacy and Houdini Swap.",
        role: "Social post design.",
        tint: "#cfe6ff",
      },
      {
        slug: "voice",
        name: "Voice and Altura",
        kind: ["Graphics"],
        line: "Post covers for Cyber Chidi",
        year: "2026",
        summary: "Covers for Cyber Chidi's X posts on Voice and Altura.",
        role: "Social post design.",
        tint: "#ffd3f3",
      },
      {
        slug: "web3-kingsmen",
        name: "Web3 Kingsmen",
        kind: ["Graphics"],
        line: "Community posts and reports",
        year: "2026",
        summary: "Giveaway and monthly update designs for the Web3 Kingsmen community.",
        role: "Social post design.",
        tint: "#ccd0ff",
      },
      {
        slug: "boros-posts",
        name: "Boros posts",
        kind: ["Graphics"],
        line: "X posts for a Web3 KOL",
        summary: "Post designs for a Web3 KOL, like the How to Win On Boros series.",
        role: "Social post design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/247800305" }],
        tint: "#d6e8ff",
      },
      {
        slug: "houdini-swap-merch",
        name: "Houdini Swap merch",
        kind: ["Graphics"],
        line: "Tees, caps, mugs and a jacket",
        featured: true,
        summary: "Merch for Houdini Swap: T-shirts, caps, a hoodie, mugs and a varsity jacket built around the logo.",
        role: "Merch design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/251181739/Merch-Design-for-Houdini-Swap" }],
        tint: "#e8e3d8",
      },
      {
        slug: "apepe-card",
        name: "APEPE card",
        kind: ["Graphics"],
        line: "Credit card design",
        summary: "A credit card design for APEPE, a popular Web3 meme project.",
        role: "Card design.",
        featured: true,
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/247799107/APEPE-Credit-Card-Design" }],
        tint: "#d9f0c8",
      },
    ],
  },
  chimbuzor: {
    key: "chimbuzor",
    name: "Chimbuzor",
    fullName: "Chimbuzor Ogodo",
    label: "Web2",
    photo: "/assets/people/chimbuzor-orange.webp",
    cutout: "/assets/people/chimbuzor.webp",
    photoAlt: "Portrait of Chimbuzor smiling",
    photoFocus: { x: 0.5, y: 0.3, crop: 0.96, ring: 0.5 },
    headline: ["Creative expert,", "and a cracked developer."],
    intro:
      "I'm Chimbuzor. I design brand identities, build products and make motion graphics for startups and businesses.",
    badge: "Chimbuzor Ogodo \u2726 Designer \u2726 Builder \u2726 ",
    available: ["Available for work", "Freelance and full-time roles."],
    reel: {
      title: "Showreel",
      video: "https://youtu.be/wInYoMPtfG8",
      note: "Add your reel's YouTube link in site.ts to play it here.",
      demo: true,
    },
    videos: [
      { title: "Life lately in less than 60 seconds", line: "One-minute recap", video: "https://youtu.be/CRiqIXBN1is", poster: "/assets/videos/life-lately.webp" },
      { title: "Day in the life of a Nigerian student who is a creative", line: "Mini vlog", video: "https://youtu.be/3mw-6SWMb6s", poster: "/assets/videos/day-in-a-life.webp" },
      { title: "Been a while", line: "Comeback teaser", video: "https://youtu.be/jGe8Axzpn7M", poster: "/assets/videos/been-a-while.webp" },
      { title: "I am now officially a video creator", line: "Channel intro", video: "https://youtu.be/CoarctcGgMA", poster: "/assets/videos/video-creator.webp" },
    ],
    about:
      "I've been designing since 2021. I led design at Rebirth Odyssey for a year, and I work with startups and businesses on brand identity, product design and motion graphics.",
    contact: [
      { label: "Email me", href: "mailto:stanleychimbuzor@gmail.com", primary: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/chimbuzorogodo" },
    ],
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/chimbuzorogodo" },
      { label: "Behance", href: "https://www.behance.net/esteexbt" },
      { label: "GitHub", href: "https://github.com/esteexbt" },
    ],
    email: "stanleychimbuzor@gmail.com",
    since: "Designing since 2021",
    audience: "Startups, businesses and personal brands.",
    workedOn: ["Rebirth Odyssey", "4im Digitals", "Dris Digitals", "mycampustore", "Light House", "Real Range Autos", "Mulex", "JobKard", "The Finance Cycle Network", "FUTO Tech Community"],
    services: [
      { kind: "Brand", title: "Brand", line: "Identities that hold up from the logo to the shop sign." },
      { kind: "Product", title: "Product", line: "Web apps designed and shipped, from first screen to live." },
      { kind: "Motion", title: "Motion", line: "Motion graphics for ads, launches and socials." },
    ],
    ways: [
      { title: "One project", line: "A logo, a site or a video, start to finish." },
      { title: "Monthly", line: "Design and motion on call for your team each month.", popular: true },
      { title: "Full launch", line: "Brand, product and launch video as one package." },
    ],
    marquee: ["Brand identity", "Product design", "Motion graphics", "Built and shipped", "Chimbuzor Ogodo"],
    projects: [
      {
        slug: "sealed",
        video: "https://youtu.be/mc9wJs3TSCE",
        name: "Sealed",
        kind: ["Product", "Brand"],
        line: "Paid before the files unlock",
        year: "2026",
        summary:
          "A freelancer app where the deliverables stay sealed until the client pays through PayPal.",
        role: "Product, brand and build. Solo entry in the PayPal AI Hackathon.",
        links: [{ label: "Live site", href: "https://sealedhq.onrender.com" }],
        featured: true,
        orbit: true,
        status: "Live",
        tint: "#ffe2a3",
      },
      {
        slug: "zeello",
        name: "Zeello",
        kind: ["Product"],
        line: "Know the device before you pay",
        year: "2026",
        summary: "Zeello scans a used phone or laptop in about a minute and tells you if it's real, if it works, and what to check before you pay. Nothing is uploaded, and there's no account.",
        role: "Product, brand and build. Zura Hack entry.",
        links: [{ label: "Live site", href: "https://zeello.vercel.app" }],
        featured: true,
        orbit: true,
        tint: "#c6f1e4",
      },
      {
        slug: "handoff",
        video: "https://youtu.be/_quUkyEsaW0",
        name: "Handoff",
        kind: ["Product"],
        line: "Checks what your coding agent built",
        year: "2026",
        summary: "Handoff opens your app in a real Chrome browser, checks that it works, and briefs your coding agent on exactly what to fix. Built on Kane CLI.",
        role: "Design and build. Solo entry in the Kane CLI hackathon.",
        links: [
          // Paused on Vercel (22 Dec 2026). Put back once it is up: { label: "Live site", href: "https://handoffcli.vercel.app" },
          { label: "GitHub", href: "https://github.com/esteexbt/handoff" },
        ],
        featured: true,
        orbit: true,
        tint: "#e3dcff",
      },
      {
        slug: "dris-digitals",
        name: "Dris Digitals",
        kind: ["Motion", "Graphics"],
        line: "Motion ad, 1:15",
        year: "2026",
        summary: "A motion graphics ad for Dris Digitals, covering eSIMs, VPNs, gift delivery and more, plus a 9:16 cut and campaign flyers for social.",
        role: "Script, motion design, edit and sound.",
        featured: true,
        orbit: true,
        tint: "#b9c8ff",
      },
      {
        slug: "mycampustore",
        name: "mycampustore",
        kind: ["Brand"],
        line: "Student marketplace brand",
        summary: "Full identity for a student peer-to-peer marketplace: logo system, social, rollup banners, merch and guidelines.",
        role: "Brand identity.",
        links: [{ label: "Behance case study", href: "https://www.behance.net/gallery/257092357/Mycampustore-Brand-design" }],
        featured: true,
        orbit: true,
        tint: "#bdebc4",
      },
      {
        slug: "light-house",
        name: "Light House",
        kind: ["Brand"],
        line: "A logo with a lighthouse story",
        summary: "A logo built on the story of the Eddystone Lighthouse, with a cut-out in the circle that reads as a sun or a moon.",
        role: "Logo, brand story and guideline.",
        featured: true,
        orbit: true,
        tint: "#d8e4ff",
      },
      {
        slug: "rebirth-odyssey",
        name: "Rebirth Odyssey",
        kind: ["Graphics"],
        line: "Magazine and impact report",
        summary: "The magazine and impact report I designed as Head of Design at Rebirth Odyssey.",
        role: "Editorial and layout design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/251181547" }],
        featured: true,
        tint: "#d9d2ff",
      },
      {
        slug: "jobkard",
        name: "JobKard",
        kind: ["Graphics"],
        line: "Social media ads for a job management app",
        year: "2026",
        summary: "Social media ads for JobKard, an app that helps service businesses keep track of customers, jobs and payments.",
        role: "Social media design. JobKard's logo and brand identity were already in place.",
        featured: true,
        tint: "#d9ccff",
      },
      {
        slug: "finance-cycle-network",
        name: "The Finance Cycle Network",
        kind: ["Brand", "Graphics"],
        line: "Event look, flyers and rollups",
        summary: "Logo, flyers, rollup banners and speaker cards for The Finance Cycle Network and its events.",
        role: "Event branding and graphics.",
        featured: true,
        tint: "#ffd2b3",
      },
      {
        slug: "4im-digitals",
        name: "4im Digitals",
        kind: ["Graphics"],
        line: "Social posts for a digital agency",
        year: "2026",
        summary: "Social media posts for 4im Digitals, covering websites, SEO, business registration and holidays.",
        role: "Social post design.",
        featured: true,
        tint: "#ffd2bd",
      },
      {
        slug: "devfest-enugu",
        name: "DevFest Enugu",
        kind: ["Graphics"],
        line: "Event posts for DevFest 2026",
        year: "2026",
        summary: "Call for speakers, call for volunteers and the Road to DevFest series for DevFest Enugu 2026.",
        role: "Event graphics.",
        tint: "#ffe9a8",
      },
      {
        slug: "virgo",
        name: "Virgocreativo",
        kind: ["Graphics"],
        line: "Social posts for a systems company",
        year: "2026",
        summary: "Social posts for Virgocreativo about inventory, procurement and business systems.",
        role: "Social post design.",
        tint: "#c7e2ff",
      },
      {
        slug: "its-teen-oclock",
        name: "It's Teen O'Clock",
        kind: ["Graphics"],
        line: "Book cover",
        year: "2026",
        summary: "Cover, spine and back for It's Teen O'Clock, a book by Uchechi Onyeama.",
        role: "Book cover design.",
        tint: "#e2d3bd",
      },
      {
        slug: "futo-tech-community",
        name: "FUTO Tech Community",
        kind: ["Brand"],
        line: "A logo built from a command prompt",
        year: "2026",
        summary: "Logo and full guidelines for FUTO's student tech community. The mark is a terminal window with a prompt that never closes.",
        role: "Logo and brand identity.",
        tint: "#e1ff9e",
      },
      {
        slug: "love-in-tech",
        name: "Love in Tech",
        kind: ["Brand"],
        line: "Event wordmark",
        year: "2026",
        summary: "A chunky custom wordmark for Love in Tech.",
        role: "Logo design.",
        tint: "#e3c8ff",
      },
      {
        slug: "benedict",
        name: "Benedict",
        kind: ["Brand"],
        line: "Personal brand for a software engineer",
        year: "2026",
        summary: "A small personal brand for Benedict, a software engineer: colours, type and a header banner.",
        role: "Personal branding.",
        tint: "#ffc9b0",
      },
      {
        slug: "flyers",
        name: "Flyers and posters",
        kind: ["Graphics"],
        line: "Podcasts, campuses and new months",
        summary: "One-off flyers and posters for podcasts, student groups and businesses.",
        role: "Flyer design.",
        tint: "#dcdcdc",
      },
      {
        slug: "world-cup",
        name: "World Cup designs",
        kind: ["Graphics"],
        line: "Match day posters",
        summary: "Match day posters and graphics for the World Cup.",
        role: "Poster design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/251078315" }],
        tint: "#f3f7a8",
      },
      {
        slug: "prime-wheels",
        name: "Prime Wheels",
        kind: ["Graphics"],
        line: "Social posts for a car rental",
        summary: "Social media posts for Prime Wheels, a car rental business.",
        role: "Social post design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/248697489" }],
        tint: "#ffd0d0",
      },
      {
        slug: "vision-site",
        name: "Vision",
        kind: ["Product"],
        line: "Landing page for smart glasses",
        summary: "A landing page concept for a smart glasses brand.",
        role: "Web design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/249322949" }],
        tint: "#dcdcdc",
      },
      {
        slug: "real-range-autos",
        name: "Real Range Autos",
        kind: ["Brand"],
        line: "Identity for an auto parts dealer",
        summary: "Logo and identity for an auto parts wholesaler and retailer, in deep green and gold.",
        role: "Logo and brand identity.",
        tint: "#e6dcb8",
      },
      {
        slug: "mulex",
        name: "Mulex",
        kind: ["Brand"],
        line: "Brand for a fraud detection pitch",
        summary: "Brand for Mulex, a cross-bank mule activity detection pitch at the Zenith Bank Hackathon.",
        role: "Logo and brand guideline.",
        tint: "#e9e4dc",
      },
      {
        slug: "voya",
        name: "Voya",
        kind: ["Product"],
        line: "Rail booking web design",
        summary: "Web design for a rail booking platform.",
        role: "UI design.",
        links: [{ label: "Behance", href: "https://www.behance.net/gallery/254183795/Voya-Web-design" }],
        tint: "#ffd2b8",
      },
    ],
  },
};

export const sideKeys: SideKey[] = ["estee", "chimbuzor"];
export const getSide = (k: string) => (k in sides ? sides[k as SideKey] : null);

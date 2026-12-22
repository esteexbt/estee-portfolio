# Estee / Chimbuzor

One portfolio, two doors. **Estee** is the Web3 side: brands, products and motion for crypto teams. **Chimbuzor** is the Web2 side: the same craft for startups and businesses. Both sides open on a hero where the work orbits the person who made it, then lead into the work, a short about, the showreel and a way to get in touch.

Design by Estee.

## Editing the content

Everything you'll change lives in one file: `src/content/site.ts`.

- **Text and links:** find the project by name and edit it. Lines marked `demo: true` are placeholder text; replace them and set `demo: false`.
- **Images and videos:** drop files into `public/assets/projects/<project-slug>/`:
  - `cover.jpg` (or .png / .webp) for the card image
  - `loop.mp4` for a short muted clip that plays on hover
  - `screen-1.jpg`, `screen-2.jpg` ... for extra images on the project page
  The site finds them by itself.
  Every image goes into one shared pool, so the hero walls and card rows don't repeat a picture until all of them have been shown. The walls stop repeating completely at about 90 images a side.
  A project with no cover stays hidden until you add one.
  Small copies of every image are made for you on each build (`scripts/images.mjs`), so you only add the full one.
- **Showreels and project videos:** paste a YouTube link into `reel.video` (each side) or a project's `video`.
- **Video edits:** add to the `videos` list on a side, with a thumbnail in `public/assets/videos/`.
- **New project:** copy an existing project block in `site.ts`, give it a new `slug`, and create a folder with the same name under `public/assets/projects/`.
- **Your photos:** `public/assets/people/estee.webp` and `chimbuzor.webp`. Use a cutout with a transparent background, cropped at the chest. If you swap one, update `photoFocus` for that side in `site.ts`: `x` is where the middle of the head sits across the photo (0 is the left edge, 1 the right), `y` is the eye line (0 is the top, 1 the bottom), `crop` is where the hero cuts the photo at the chest, and `ring` is how wide the band of work around the head is. The hero centres the head on `x` and runs the band around `y`, with a gap in front so the face stays clear.
- **Colours:** the two palettes are at the top of `src/app/globals.css`.

## What it's built with

Next.js, Tailwind CSS and Motion, with real components from the UI libraries Estee picked:

- **Magic UI:** Text Animate (headlines), Blur Fade (sections), Progressive Blur (top edge), Pixel Image (the duck on the home page)
- **Aceternity UI:** Focus Cards (selected work)
- **Cult UI:** Pixel Heading (Estee's headings), Browser Window (project pages)
- **Smooth UI:** Smooth Button (every button), Button Copy (copy email), Scroll Reveal Paragraph (about)
- **Spell UI:** Signature (contact)
- **8bitcn:** 8-bit badge (Estee's status tags)

They live in `src/components/ui/`. Sources and licences are in `THIRD_PARTY.md`.

## Pages

- `/` the split home page
- `/estee` and `/chimbuzor` the two sides
- `/estee/work/<slug>` and `/chimbuzor/work/<slug>` one page per project

## Search and sharing

Everything is in `src/lib/seo.ts`: the site's main address (`SITE_URL`), page titles, and the Google and Bing verification codes (`VERIFY`). Change `SITE_URL` when you get your own domain. The sitemap (`/sitemap.xml`) and each project's share picture update themselves. The share pictures for the home page and the two sides are in `public/og/`.

## Security

`next.config.ts` sets what the pages may load. If you add an outside service later, such as analytics or a form, allow it in the `csp` list first or the browser will block it.

## Running it

You need Node.js 20 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000. To check a production build, run `npm run build` and then `npm start`.

## Shipping it

Create a new repo on GitHub, then from this folder:

```
git init
git add .
git commit -m "First version of the portfolio"
git branch -M main
git remote add origin https://github.com/esteexbt/<repo-name>.git
git push -u origin main
```

Then import the repo on Vercel. No settings to change.

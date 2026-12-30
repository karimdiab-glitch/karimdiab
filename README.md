# karimdiab.com: Karim's Room

My personal website is a room. It's a low-poly student room at golden hour with the Pyramids of Giza
outside the window. Everything on the desk, walls and floor opens part of the site:

| Object | Opens | Deep link |
| --- | --- | --- |
| Map on the wall | Where I've lived: Cairo → Berlin → Boston | `/#map` |
| Football | Football in Berlin (click it 5 times quickly) | `/#football` |
| Books & globe | Development economics | `/#econ` |
| Hiking boots | Duke of Edinburgh's International Award | `/#dofe` |
| Tufts pennant | Tufts so far | `/#tufts` |
| Diary | Blog | `/#blog`, `/#blog/<slug>` |
| Laptop | Contact & CV | `/#contact` |
| Desk lamp | Day / night | |

A text-only version with the same content lives at **`/plain`**. It is also where browsers without WebGL are sent.

Built with Vite, React 19, TypeScript, three.js via @react-three/fiber and drei, GSAP (camera flights),
framer-motion (panels), Tailwind CSS 4 and MDX.

---

## Run it locally

Needs Node 20 or newer.

```bash
npm install
npm run dev          # http://localhost:5173  (the plain page: http://localhost:5173/plain)
npm run build        # typecheck + production build into dist/
npm run preview      # serve dist/ at http://localhost:4173
```

## Editing content

**All the words live in `/content`.** Components never contain copy, so you can change anything
on the site without touching code. Search the folder for `TODO` to find the placeholders still waiting
for real details.

| File | What it holds |
| --- | --- |
| `about.json` | Name, one-line bio, first-visit hint, SEO title/description |
| `objects.json` | For each object: tooltip label, kicker, panel title and intro. Also "back to the room" |
| `places.json` | Map stops (see below) |
| `football.json` | Clubs, school team, "what football gave me", the goal easter-egg text |
| `econ.json` | Why development economics, the microfinance research, programs, questions, reading list |
| `dofe.json` | Levels completed, hours per section, what I got out of it |
| `tufts.json` | The pennant: degree and the "so far" list (societies, clubs) |
| `contact.json` | Email, links, CV file, a short note |
| `ui.json` | Small interface strings: buttons, aria labels, loader text, laptop-screen text |
| `plain.json` | Strings used only on `/plain` |
| `posts/` | Blog posts (see below) |

### Writing a blog post

Add a file to `content/posts/`. The **file name is the URL**: `content/posts/first-winter.md`
becomes `/#blog/first-winter`.

```md
---
title: My first Boston winter
date: 2027-01-20
tags: [Boston, life]
cover: boston-snow.jpg   # optional: a file in content/photos/
draft: true              # optional: visible in `npm run dev`, hidden on the live site
---

Normal Markdown here: **bold**, [links](https://example.com), lists, > quotes, tables.
```

- Use `.md` for plain Markdown. Use `.mdx` if you want React components or `{/* comments */}` inside a post.
- Posts sort newest first by `date`. Tags become filter chips in the diary.
- `notes-from-cairo-loan-offices.mdx` is a half-written scaffold marked `draft: true`. Finish it and delete the `draft` line to publish it.

### Photos

Images go in `content/photos/`, as JPG or WebP, about 1600 px on the long edge and under 300 KB. Then refer to them by file name: as a post's `cover`, or as a place's `photo` in `places.json`. The 8 placeholder `.svg` drawings in there can be deleted once nothing points at them.

### Places on the map

Each entry in `places.json`:

```json
{
  "id": "berlin",
  "name": "Berlin", "country": "Germany", "years": "2014–2026",
  "story": "A short paragraph.",
  "photo": "berlin-spree.jpg",
  "tookAway": "One sentence.",
  "map": { "x": 0.6, "y": 0.3 }
}
```

- `photo` is a file in `content/photos/`, or `null` for an empty photo slot.
- `map.x`/`map.y` are 0–1 positions on the map (0,0 = top-left). The route is drawn in file order, so to add a city, insert it where it belongs in the journey.

### CV

The CV is `public/cv.pdf`. To update it, replace that file with a new PDF of the same name.

---

## How it works

```
content/                 all copy (JSON, Markdown/MDX, photos)
plain.html, src/plain/   /plain: every section as semantic HTML, no three.js (≈80 KB gzipped JS)
src/main.tsx             entry: fonts, WebGL check (→ /plain), hash routing, sound
src/App.tsx              loader, 3D canvas, HUD, panels, first-visit hint, goal celebration
src/scene/
  layout.ts              room/window dimensions, overview camera, desert placement
  room/                  procedural room shell + furniture (no model files: everything is code)
  window/                the view: sky shader with moving sun and stars, parallax dunes,
                         pyramids, palms, birds, dust, heat-haze glass (rendered into a texture)
  objects/               the 8 clickable objects; registry.ts holds tooltip anchors + camera shots
  CameraRig.tsx          gentle pointer orbit, lens fit for tall screens, panel-aware framing
  FocusController.tsx    GSAP camera flights; opens the panel on arrival; Esc goes back
  Lighting / Effects     golden-hour sun, lamp, bloom, ACES tone mapping, hover outline
src/ui/                  HUD, loader, panel shell (side panel / bottom sheet / fullscreen)
src/ui/panels/           one lazy-loaded component per object
src/store/useRoom.ts     zustand state: night, focus, panel, post, hover, sound, reduced motion
src/lib/                 hash routing, procedural sound (WebAudio), MDX styles, helpers
```

- **Navigation:** click an object, use the dock at the bottom, or press **Tab** to move between objects (each is highlighted in the room) and **Enter** to open one. **Esc**, the back button, a click on empty space or the browser's back button returns to the room.
- **Deep links:** the URL hash follows whatever is open, so you can share `karimdiab.com/#blog/why-i-built-a-room`.
- **Reduced motion:** if the OS asks for it, camera flights become cuts, dust and particle effects are off, and panels appear without animation.
- **Mobile:** panels become draggable bottom sheets, tap targets are at least 44 px, and the lens widens on tall screens. Post-processing is desktop-only.
- **Sound** is generated in the browser (no audio files). It is off by default and toggled in the top-right; the choice is remembered.
- **Performance:** the 3D scene is one lazy chunk (~460 KB gzipped). Panels load on hover. The render loop pauses while a fullscreen panel covers the room. The whole `dist/` is about 3 MB.

Dev-only helpers (stripped from production):
- **N** toggles day/night
- `/?cam=window` frames the window
- `window.__room`, `__camera`, `__THREE`, `__gsap` in the console

---

## Deploying to Vercel with karimdiab.com

1. Push this folder to a GitHub repository.
2. On vercel.com: **Add New → Project**, import the repo. Vercel reads `vercel.json`: framework Vite, build `npm run build`, output `dist`. `cleanUrls` makes `/plain` serve `plain.html`, and hashed assets get a one-year cache.
3. Deploy. You get a `*.vercel.app` URL to check.
4. In the project, **Settings → Domains**, add `karimdiab.com` and `www.karimdiab.com` (set www to redirect to the apex).
5. At your domain registrar, add the DNS records Vercel shows you. Usually that's an `A` record for `@` → `76.76.21.21` and a `CNAME` for `www` → `cname.vercel-dns.com`. HTTPS is issued automatically once DNS resolves.

Every push to `main` redeploys. Pull requests get preview URLs.

### Social preview image

`public/og.jpg` (1200×630) is a screenshot of the room. After changing the room, regenerate it:

```bash
npm i -D playwright && npx playwright install chromium
npm run build && npm run preview   # in one terminal
node scripts/og-image.cjs          # in another
```

---

## Checks done before handover

- `npm run build`: clean typecheck and build.
- Lighthouse on `/plain` (mobile, simulated throttling): Performance 97, Accessibility 100, Best Practices 100, SEO 100.
- Every object opened on desktop (1440×900) and phone (390×844), with mouse, touch, keyboard, deep links and browser back. Also tested with reduced motion. No console errors.
- Not done: the optional in-browser `/write` editor from the brief. Posts are written as files instead (see above).
- Known harmless warning in dev: `THREE.Clock: This module has been deprecated`. It comes from inside @react-three/fiber and will disappear when that library updates.

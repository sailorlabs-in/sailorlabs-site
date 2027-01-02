# SailorLabs site: guide for AI agents

One long page about SailorLabs' products, drawn as a dive, and a smaller page about how each project is made. **It is one sea.** A single three.js
canvas in the root layout stays behind every page. On the long one, scrolling moves the camera from the surface to the seabed and back up at night.
A project's page is another place in the same water, where scrolling takes a 3D model of that project apart. Links move the camera, never reload. Next.js (App Router), React, TypeScript, three.js.

Read this first. Then read the one that fits the job:

- [docs/architecture.md](docs/architecture.md): how the page and the 3D scene work together, frame by frame.
- [docs/recipes.md](docs/recipes.md): every file to touch for common changes, such as adding a product, a project's page, a section, an animal or a setting.

[README.md](README.md) covers setup, the contact form and opening the site from a phone.

## Commands

```
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm test            # vitest, about a second, no browser needed
npm run build
```

Run `typecheck`, `test` and `build` before you call a change done. There is no linter or formatter: match the code around you.

## Where things are

| Path | What |
| :-- | :-- |
| `src/lib/products.ts`, `offers.ts`, `questions.ts`, `message.ts` | All the words about products. Change copy here, not in components |
| `src/lib/studies.ts` | The words and the parts of each project's own page |
| `src/components/Shell.tsx` | What stays while pages change: the canvas, header, depth line, music and settings. In the root layout |
| `src/components/Site.tsx` | The long page: section order |
| `src/components/Study.tsx`, `src/app/projects/[id]` | A project's own page |
| `src/components/Lost.tsx` | The not-found page |
| `src/components/sea.tsx` | `usePage`, which says what page is in front, and `Go`, the link for every address on this site |
| `src/lib/pilot.ts` | The only bridge between the pages and the scene. Starts the scene, reads the scroll, follows links. No React |
| `src/lib/dive-page.ts`, `study-page.ts` | What each kind of page tells the pilot: where its sections, pictures and words are |
| `src/lib/settings.ts` | Saved choices, shared by both kinds of page |
| `src/components/Settings.tsx` | The one menu for Music, Motion, Scroll jump and Blueprint |
| `src/lib/ticks.ts` | One tick of the wheel, one section |
| `src/sea/stops.ts` | The camera's and the submarine's place at each section, and which animals live there |
| `src/sea/open-water.ts` | Where the dolphins leap and the whale dives |
| `src/sea/scene.ts` | The conductor: one renderer, one camera, the frame loop, trips, the submarine's seat |
| `src/sea/moment.ts` | What every part of the scene shares each frame: the time, the screen and the common uniforms |
| `src/sea/surface.ts`, `held.ts`, `specks.ts` | The sea's surface and its boats; the sheets, models and flask the page keeps room for; drifting specks and bubbles |
| `src/sea/places.ts`, `trip.ts` | Where each page is in the sea, and how the camera gets from one to another |
| `src/sea/models.ts`, `tour.ts`, `parts.ts` | The projects taken apart, where the camera goes on their pages, and the pieces they're built from |
| `src/sea/quality.ts` | How many pixels to draw on a slow machine |
| `scripts` | Checks in a real browser, with no packages. See below |
| `src/sea/*` | Pure geometry, shaders and motion. No React here |
| `src/app/globals.css` | All the styles, with the colours at the top |
| `src/app/api/contact/route.ts` | The only server code: sends the contact form |
| `planning & architecture` | The original brief and early prototypes. **The site uses nothing from it, and parts of it are out of date.** Don't copy facts or code from it |

## Rules

**Truth.** Every claim on the page can be checked against the product itself. Don't invent features, numbers, prices, users or
quotes. Check answers in `questions.ts` and everything in `studies.ts` against each project's README and licence. SailorScaler was removed on purpose: don't bring it back.

**Words.** Elegant and professional, in the quiet voice of a well-written novel, yet short and clear. No contractions in the prose.
Buttons, settings and errors stay plain. Sentence case. No small label above a heading, no all-caps, no arrows on the ends of links,
no em dashes, no "A · B · C" strings. Say what a thing does. Code comments are plain and short, and say why, not what.

**The page works without the scene.** Every word and link is real HTML. Keep it usable with:

- Motion off, or reduced motion asked for: the camera jumps between stops and nothing moves by itself. `still` carries this.
- No WebGL: `html[data-sea='off']`, and the page shows its own pictures.
- No JavaScript: use `@media (scripting: none)`.
- Keyboard only, and a 320 px wide screen.

**One menu.** Anything a visitor turns on or off goes in Settings. Don't add switches elsewhere.

**No downloads for the scene.** Animals, plants, skins and music are made in code. The only pictures are product screenshots and brand
files. Don't add models, textures, recordings, fonts from a CDN or outside scripts. The content security policy in
`next.config.ts` blocks most of them anyway.

**No new dependency** without asking.

**Secrets** live in `.env.local`, which git ignores. Never commit it, and never log a visitor's message.

**Git.** Small commits, each one thing, with `feat:`, `fix:`, `docs:` or `chore:` in front. No `Co-Authored-By` line.
Commit or push only when asked.

## Traps

- **Section order is written down in several places.** `STOPS` in `stops.ts` and `DepthLine.tsx`, the sections in `Site.tsx`, and the
  indexes near the top of `createSea` in `scene.ts` must agree. See the recipe before adding or moving one.
- **Words must stay readable over moving things.** Animals dim beside the words (`uHush` and `hush()`). After changing anything that
  swims, look at every section on a wide screen and a phone. Aim for a contrast of 4.5, or 3 for headings.
- **Scratch vectors.** `scene.ts` reuses objects such as `spot` and `shown` to avoid making garbage every frame. A helper that writes
  to one its caller is still using breaks things silently. That once broke click bubbles.
- **Arms, plants and the city sit on `seabed(x, z)`**, not on `BED`. `BED` is only the average depth.
- **Nothing may pass through anything.** Animals go through `createShy`, `keepApart` and `keepOut`, which steer them round each other and round what
  `obstacles()` in `scene.ts` lists. The paper round a sheet bends round `uBoat`. New solid things go in `obstacles()`. `crowd.test.ts` checks it.
- **Dolphins and the whale keep to open water**, and never look as if they were at an island. `open-water.test.ts` checks it on every shape of screen.
- **The submarine has no face.** Portholes only, no eyes and no mouth. The owner chose this look from a picture. Its front is a small, round dome of sky blue
  glass, closed at the tip. Don't make it long, pointed or the colour of cream.
- **The pilot's `mount` runs once for the whole visit.** Settings reach it through `choose`. Nothing that changes may go in that effect's list in
  `Shell.tsx`, or the whole scene is rebuilt.
- **Links inside the site are `Go`, never `<a>`.** A plain link reloads the page, and the sea and the music with it. `scripts/walk.ts` checks.
- **The layout is the same before the scene is up as after.** Only `html[data-sea='off']` and no scripts pack it closer. Otherwise a refresh loses
  the visitor's place.
- **`shaders.ts`, `life-shaders.ts`, `skins.ts`, `shore.ts`, `flask.ts`, `charms.ts` and `models.ts` have GLSL inside strings.** TypeScript can't check them. A mistake only shows in the
  browser console, so open the page after editing one.
- **Next.js here is newer than most training data.** Its docs are in `node_modules/next/dist/docs`. Check there before using an API from memory.
  three.js is the same: check `node_modules/three/src`.

## Checking your work in a browser

Tests cover the maths, not the picture. With a production build running (`npx next start -p 3210`):

```
node scripts/walk.ts [390x844]        # every link, back and forward: same canvas, no reload, scroll kept
node scripts/modes.ts [still,nogl]    # Motion off, no WebGL, no scripts, keyboard, 320 px, lost graphics card
node scripts/stops.ts <folder> 1440x900 . projects/relayflow    # a picture of every stop, and console errors
node scripts/sheet.ts <out.jpg> <columns> <width> <pictures>    # many pictures on one sheet
```

For anything you can see, look at the pictures, and then try the site yourself:

1. Scroll from top to bottom and back, one tick at a time. Each section settles with its words clear.
2. Click open water: bubbles. Click the submarine, the octopus and the seal: they react. Move the pointer through the fish: they glide away, no jumps.
3. In Settings, turn off Motion, then Scroll jump. Turn on Blueprint.
4. Repeat at about 390 × 844.
5. Open a project's page, such as `/projects/vibemessage`. Scroll through it, drag the model, and click one of its parts.
6. The console has no errors.

To skip the loader while testing, set `sessionStorage['sailorlabs:seen'] = '1'` before the page loads. `html[data-sea='on']` means the
scene is running.

If what you changed makes this file or `docs/` wrong, fix them in the same change.

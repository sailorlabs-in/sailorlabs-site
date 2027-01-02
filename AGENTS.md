# SailorLabs site: guide for AI agents

One long page about SailorLabs' products, drawn as a dive, and a smaller page about how each project is made. **It is one sea.** A single three.js
canvas in the root layout stays behind every page. On the long one, scrolling moves the camera from the surface to the seabed and back up at night.
A project's page is another place in the same water, where scrolling takes a 3D model of that project apart. An address that leads nowhere is a
bare patch of sand with a sunken paper boat. Links move the camera, never reload. Next.js (App Router), React, TypeScript, three.js.

Read this first. Then read the one that fits the job:

- [docs/architecture.md](docs/architecture.md): how the page and the 3D scene work together, frame by frame.
- [docs/recipes.md](docs/recipes.md): every file to touch for common changes, such as adding a product, a project's page, a section, an animal or a setting.
- [PROGRESS.md](PROGRESS.md): the rebuild on the branch `deeper-sea`. What is done, what was measured and what is left.

[README.md](README.md) covers setup, the contact form and opening the site from a phone.

## Commands

```
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm test            # vitest, a few seconds, no browser needed
npm run build
```

Run `typecheck`, `test` and `build` before you call a change done. There is no linter or formatter: match the code around you.

## Where things are

The page, in `src/app`, `src/components` and `src/lib`:

| Path | What |
| :-- | :-- |
| `src/lib/products.ts`, `offers.ts`, `questions.ts`, `message.ts` | All the words about products. Change copy here, not in components |
| `src/lib/studies.ts` | The words and the parts of each project's own page |
| `src/components/Shell.tsx` | What stays while pages change: the canvas, header, depth line, music and settings. In the root layout |
| `src/components/Site.tsx` | The long page: section order |
| `src/components/Study.tsx`, `src/app/projects/[id]` | A project's own page |
| `src/components/Lost.tsx` | The not-found page |
| `src/components/Letter.tsx` | The contact form |
| `src/components/sea.tsx`, `Out.tsx` | `usePage`, which says what page is in front, `Go`, the link for every address on this site, and `Out`, the link to any other |
| `src/components/Settings.tsx` | The one menu for Music, Motion, Scroll jump and Blueprint |
| `src/lib/pilot.ts` | The only bridge between the pages and the scene. Starts the scene, reads the scroll, follows links. No React |
| `src/lib/dive-page.ts`, `study-page.ts` | What each kind of page tells the pilot: where its sections, pictures and words are |
| `src/lib/settings.ts`, `visit.ts` | Saved choices, and how far down each page was left |
| `src/lib/ticks.ts` | One tick of the wheel, one section |
| `src/lib/music.ts`, `surroundings.ts` | The music, and the sounds of the sea. Both are made in code and played live |
| `src/app/globals.css` | All the styles, with the colours at the top |
| `src/app/api/contact/route.ts` | The only server code: sends the contact form |

The sea, in `src/sea`. Pure geometry, shaders and motion, with no React:

| Path | What |
| :-- | :-- |
| `scene.ts` | The conductor: one renderer, one camera, the frame loop, trips, the submarine's seat |
| `moment.ts` | What every part of the scene shares each frame: the time, the screen and the common uniforms |
| `kit.ts` | Water, light, paint and the quiet round the words. Every shader is built on it |
| `finish.ts`, `quality.ts` | The finishing pass for strong cards, and how much detail and how many pixels a machine gets |
| `stops.ts`, `journey.ts` | The camera's and the submarine's place at each section, which animals live there, and how the scroll becomes a route |
| `places.ts`, `trip.ts` | Where each page is in the sea, and how the camera gets from one to another |
| `surface.ts`, `waves.ts`, `shaders.ts` | The sea's surface, its boats and wakes, and the plankton that lights up at night |
| `clouds.ts`, `glass.ts` | The morning's clouds, painted once. The glass you look through: the waterline, bubbles and water running off |
| `shore.ts`, `seal.ts`, `open-water.ts` | The coast, the seal on its rock, and where the dolphins leap and the whale's tail goes down |
| `mooring.ts`, `folding.ts` | Where the boats lie at night, and the sent letter that folds itself into one more |
| `species.ts`, `creatures.ts`, `coats.ts`, `skins.ts` | Each kind of animal: what it is called, its body, its colours and its skin |
| `life.ts`, `life-shaders.ts`, `shy.ts` | The schools, how they swim, and how they keep out of everybody's way |
| `whale.ts` | The round the whale swims while you're on the way up |
| `rig.ts`, `submarine.ts`, `octopus.ts` | Bones, skin and clips, and two of the three characters that have them. The third is the seal |
| `clay.ts`, `grown.ts`, `grower.ts`, `garden.ts`, `sand.ts` | What grows: the modelling tools, the shape of each kind, the worker that makes them, where they are planted, and the sand |
| `city.ts` | The city on the seabed |
| `held.ts`, `paper.ts`, `charms.ts`, `flask.ts`, `scroll.ts` | What the page keeps room for: the sheets, the small models, and the message in its flask |
| `models.ts`, `tour.ts`, `parts.ts` | The projects taken apart, where the camera goes on their pages, and the pieces they are built from |
| `sunk.ts`, `specks.ts` | The paper boat at a lost address. Drifting specks, and bubbles from a click |

`scripts` has checks in a real browser, with no packages. See below.

`planning & architecture` holds the original brief and early prototypes. **The site uses nothing from it, and parts of it are out of date.** Don't copy facts
or code from it. The one exception is `AI prompts/deeper_sea/prompt.md`, the brief for the rebuild.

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

**No downloads for the scene.** Animals, plants, skins, music and sounds are made in code. The only pictures are product screenshots and brand
files. Don't add models, textures, recordings, fonts from a CDN or outside scripts. The content security policy in
`next.config.ts` blocks most of them anyway.

**No new dependency** without asking.

**Secrets** live in `.env.local`, which git ignores. Never commit it, and never log a visitor's message.

**Git.** Small commits, each one thing, with `feat:`, `fix:`, `docs:` or `chore:` in front. No `Co-Authored-By` line.
Commit or push only when asked.

## How it looks

**One hand drew all of it.** Hold every new thing to this:

- **Living things, rock, sand and water are observed**, like the plates in an old book of natural history, painted in gouache. Real species, clear
  silhouettes, colour that varies, brushwork you can see up close. Never plastic, never photographic.
- **What SailorLabs makes is folded paper:** the boats, the sheets, the small things that come out of them. Fibres, creases, a little light through it, and
  edges that darken when wet.
- **The submarine is painted metal**, with worn paint, rivets and wet highlights.
- **The city is the one place with neon**, because it belongs to Cyber City Light. Seen from elsewhere it is only a glow in the murk.
- **One real ocean, the Indo-Pacific.** Every animal and coral has a name and lives there, at about that depth.
- The same light, water and finish fall on all of them. That is what makes them one picture.

**Depth is the story, and light tells it.** Water takes the colours away one at a time: red first, then orange, yellow and green.

| Depth | Water and light |
| :-- | :-- |
| Surface | A clear morning. Several blues and greens, a warm sun with a real glow, clouds with form |
| 5 to 14 m | Bright turquoise. Strong shafts, and a net of light moving over everything, animals included |
| 14 to 27 m | Blue. The shafts thin out, reds have gone brown, distance closes in |
| 27 to 42 m | Near-black blue and violet. Living light, drifting snow, the city's glow from below |
| Seabed | Dark, until the submarine's lamp passes. Real colour exists only where the lamp falls |
| Coming up | Moonlight from above, moon jellies |
| Night | Still water, lit boats, and plankton that glows where anything moves the water |

**Composition.** Every stop has something near, something in the middle and something far, and one thing to look at first. Calm water lies behind the words, and
detail gathers on the other side. Each product has its own arrangement, light and animals, never a mirrored template.

**Avoid** glass cards, gradient text, glowing outlines, lens flares, and bloom over everything.

## Traps

The page and the scene:

- **Section order is written down in several places.** `STOPS` in `stops.ts`, `DepthLine.tsx` and at the end of `pilot.ts`, and the sections in `Site.tsx`, must agree.
  `scene.ts` and `life.ts` look their stops up by name, and a few sums there count on which stop comes next. See the recipe before adding or moving one.
- **The pilot's `mount` runs once for the whole visit.** Settings reach it through `choose`. Nothing that changes may go in that effect's list in
  `Shell.tsx`, or the whole scene is rebuilt.
- **Links inside the site are `Go`, and links to any other are `Out`.** A plain `<a>` reloads the page or leaves it, and the sea and the music with it. `scripts/walk.ts` checks.
- **The layout is the same before the scene is up as after.** Only `html[data-sea='off']` and no scripts pack it closer. Otherwise a refresh loses
  the visitor's place.
- **Scratch vectors.** `scene.ts` reuses objects such as `spot` and `shown` to avoid making garbage every frame. A helper that writes
  to one its caller is still using breaks things silently. That once broke click bubbles.

What is in the water:

- **Words must stay readable over moving things.** `hush()` in `scene.ts` finds the box the words are in, and `calmOn()` in `kit.ts` lays quiet water over it. After
  changing anything that swims or glows, look at every section on a wide screen and a phone. Aim for a contrast of 4.5, or 3 for large headings.
- **Nothing covers a screenshot, a word or a control.** Each product keeps an empty `.room` on the page where the submarine parks.
- **Nothing may pass through anything.** Animals go through `createShy`, `keepApart` and `keepOut`, which steer them round each other and round what
  `obstacles()` in `scene.ts` lists. The paper round a sheet bends round `uBoat`. New solid things go in `obstacles()`. `crowd.test.ts` checks it.
- **Arms, plants and the city sit on `seabed(x, z)`**, not on `BED`. `BED` is only the average depth.
- **Dolphins and the whale's tail keep to open water**, and never look as if they were at an island. `open-water.test.ts` checks it on every shape of screen.
- **The submarine has no face.** Portholes only, no eyes and no mouth. The owner chose this look from a picture. Its front is a small, round dome of sky blue
  glass, closed at the tip. Don't make it long, pointed or the colour of cream.
- **A tube in `clay.ts` closes with a cap that stands up by 0.8 of its last radius.** End a wide one narrow, or the cap comes out through whatever it stands under. That
  once put a dark cone through every table coral.

Shaders:

- **GLSL lives inside strings, so TypeScript can't check it.** A mistake only shows in the browser console. Open the page after editing any file in `src/sea` that has a
  shader: `charms`, `city`, `clouds`, `coats`, `finish`, `flask`, `garden`, `glass`, `kit`, `life-shaders`, `models`, `rig`, `shaders`, `shore`, `skins`, `submarine` and `waves`.
- **Light comes from one place.** Put `LIGHT` from `kit.ts` at the top of a fragment shader, or `COMMON` for corners. Work out the colour with `lit()` and end with `sea()`, which adds the
  water, the calm and the blueprint. What the page keeps room for uses `held()` and ends with `planned()`, because it hangs right in front of you and keeps its colours. Colours are linear
  until `#include <colorspace_fragment>`.
- **Names in the kit are taken.** `SUNK` is a constant there, for one. A define with the same name breaks every shader that has both.
- **Keep slopes (`dFdx`, `dFdy`, `fwidth`) and `texture2D` out of any `if`.** On Windows every pixel would then run both sides of it. `textureLod` and `texelFetch` may stand in a
  branch. `light.test.ts` finds slopes on the same line as an `if`, and nothing else, so mind the rest yourself.
- **`PLAIN` is defined on built-in graphics and phones.** It takes fewer strokes, and there the scene is painted straight to the screen without the finishing pass. Look at both, with `?detail=plain` and
  `?detail=rich`.
- **Alpha has a job.** An alpha of 1 lets the finishing pass touch a pixel. Screenshots write `uBare` instead, which is 0 while the pass runs, so their colours stay true.
- **Share materials.** Nearly all of the loading time is shaders being compiled. Everything that grows has one material, and every fish one program. Measure the loading after adding one.

The tools:

- **Next.js here is newer than most training data.** Its docs are in `node_modules/next/dist/docs`. Check there before using an API from memory.
  three.js is the same: check `node_modules/three/src`.

## Checking your work in a browser

Tests cover the maths, not the picture. With a production build running (`npx next start -p 3210`, or set `SITE` to another address):

```
node scripts/walk.ts [390x844]        # every link, back and forward: same canvas, no reload, scroll kept
node scripts/modes.ts [still,nogl]    # Motion off, no WebGL, no scripts, 320 px, keyboard, the form, lost graphics card
node scripts/contrast.ts 1440x900 . projects/blogforge    # every line of words against what is really behind it
node scripts/last.ts [trips,clear]    # memory over 24 trips, and the submarine clear of pictures and words
node scripts/stops.ts <folder> 1440x900 . projects/relayflow    # a picture of every stop, and console errors
node scripts/glide.ts <folder> 1440x900 0 1 8                   # pictures on the way from one stop to the next
node scripts/sheet.ts <out.jpg> <columns> <width> <pictures>    # many pictures on one sheet
node scripts/speed.ts 1440x900 .                                # loading and frame rates, with nothing else running
node scripts/weigh.ts 1440x900 .#questions                      # what each part of a picture costs
```

They drive the Chrome or Edge that is already installed. `GPU=low` uses the built-in graphics, and `DETAIL=plain` or `rich` asks for that much detail where a script takes it.

For anything you can see, look at the pictures, and then try the site yourself:

1. Scroll from top to bottom and back, one tick at a time. Each section settles with its words clear.
2. Click open water: bubbles. Click the submarine, the octopus and the seal: they react. Move the pointer through the fish: they glide away, no jumps.
   By the reef the lamp follows the pointer, and at night the water lights up along its way.
3. In Settings, turn off Motion, then Scroll jump. Turn on Blueprint.
4. Repeat at about 390 × 844.
5. Open a project's page, such as `/projects/vibemessage`. Scroll through it, drag the model, and click one of its parts.
6. The console has no errors.

To skip the loader while testing, set `sessionStorage['sailorlabs:seen'] = '1'` before the page loads. `html[data-sea='on']` means the
scene is running. `window.__sea` has helpers for the checks, such as `skip(seconds)`, `report()` and `stats()`.

If what you changed makes this file or `docs/` wrong, fix them in the same change.

# SailorLabs site

Next.js, TypeScript and three.js. Every page is static, apart from the one route that sends contact messages.

Working on it with an AI assistant? [AGENTS.md](AGENTS.md) tells it what it needs to know. Most assistants read that file by themselves.

```
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
npm run build && npm start
```

`npm test` covers the sums. Checks in a real browser are in `scripts`, and need nothing but Chrome or Edge. With the built site running (`npx next start -p 3210`), `node scripts/walk.ts` follows
every link, `node scripts/modes.ts` tries every fallback, and `node scripts/speed.ts 1440x900 .` measures loading and frame rates. [AGENTS.md](AGENTS.md) lists the rest.

| Where | What |
| :-- | :-- |
| `src/lib/products.ts` | The products, side projects and links. Change the words here |
| `src/lib/studies.ts` | The words and parts of each project's own page, `/projects/…` |
| `src/lib/contact.ts` | The contact address |
| `src/images` | Screenshots printed on the paper sheets |
| `src/components` | The page: words, links and layout |
| `src/components/Settings.tsx` | The menu for Music, Motion, Scroll jump and Blueprint |
| `src/components/Shell.tsx` | What stays on every page: the one canvas, the header, the depth line, the music and the settings |
| `src/lib/pilot.ts` | Joins the pages to the scene: the scroll, the links and the trips between pages |
| `src/sea/scene.ts` | The 3D world: the camera, the submarine's place and the frame loop |
| `src/sea/kit.ts` | Water, light and paint, shared by everything that's drawn. `finish.ts` adds the last touches on strong graphics cards |
| `src/sea/models.ts` | The projects taken apart on their own pages. `parts.ts` has the pieces, `tour.ts` the camera |
| `src/sea/surface.ts` | The sea's surface and the boats on it. `folding.ts` folds a sent letter into another |
| `src/sea/shaders.ts` | How water, sky and paper are drawn |
| `src/sea/paper.ts` | Folded things: the boat, the sheets, what comes out of them |
| `src/sea/charms.ts` | The small models beside "What we make" |
| `src/sea/shore.ts` | What stands round the open sea: islands, rocks, sails, and a whale at night |
| `src/sea/stops.ts` | Where the camera holds still at each section, and which animals live there. Add a section here and give it animals |
| `src/sea/life.ts` | The animals. `species.ts` lists them, `creatures.ts` has their bodies, `coats.ts` their colours, `skins.ts` their scales, shells and hides |
| `src/sea/garden.ts` | The reef and the kelp. `grown.ts` has the rule each kind grows by |
| `src/sea/shy.ts` | How animals keep away from the pointer and from each other, and steer round everything solid |
| `src/lib/ticks.ts` | One tick of the wheel, one section. Off when Motion or Scroll jump is off |
| `src/sea/rig.ts` | Bones, skin and clips for the three characters: `submarine.ts`, `octopus.ts` and `seal.ts` |
| `src/sea/flask.ts` | The message: a letter in a flask that finds its reader. `scroll.ts` has its sums |
| `src/sea/city.ts` | The city on the seabed, lit in the picked Cyber City theme |
| `src/lib/offers.ts` | The words in "What we make" |
| `src/lib/questions.ts` | "Good questions". Check answers against the project's README and licence before changing them |
| `src/lib/message.ts` | The steps in "A message’s journey". There has to be one more than `BEATS` in `scroll.ts` |
| `src/lib/music.ts` | The music. It's written in code and played live, so there is no recording and nothing to license. `surroundings.ts` adds waves, gulls and the whale in the same way |
| `src/components/Loader.tsx` | The loader. `src/lib/loading.ts` holds its steps |
| `src/components/DepthLine.tsx` | The rope, the lead and the sonar |
| `src/app/api/contact` | Sends the contact form |
| `src/app/globals.css` | Styles, with the colours at the top |
| `planning & architecture` | The brief, AI prompts, workflow docs, brand files and early prototypes. The site uses nothing from it |

The pages and the scene meet in `src/lib/pilot.ts`. Each `data-stop` section is a place the camera
parks, each `.slot` is where a product's sheet hangs, and each `.room` is kept empty for the submarine.

## Opening it from another device

Run `npm run dev` and open `http://<this computer's IP>:3000` on a phone on the same network. `next.config.ts` lets in this
computer's own addresses when the dev server starts, so restart it after changing networks.

## Contact form

Copy `.env.example` to `.env.local` and fill in any SMTP account. Until then the form tells people it can't send
and offers to open their own mail app with the message filled in. It allows 5 messages per visitor every ten
minutes, counted in memory, so several running copies of the site each keep their own count. Visitors are told apart by
`x-real-ip` or `x-forwarded-for`, so run it behind a proxy that sets one of those.

## Changing things

[docs/recipes.md](docs/recipes.md) has the steps for adding a product, a project's page, a section, an animal or a setting.
[docs/architecture.md](docs/architecture.md) explains how the page and the scene work together.

`public/sea-day*.webp` are stills of the opening scene, shown until WebGL starts or when it can't.
With reduced motion on, or the Motion switch off, the camera jumps from stop to stop and nothing moves by itself.
A computer with a graphics card of its own gets a richer sea than one without. `?detail=rich` or `?detail=plain` in the address shows either.

The loader waits for real work: the 3D code, the shaders, the reef, the pictures, and one hidden drawing of every stop. It lets
people in after 14 seconds whatever happens, or as soon as they start using the keyboard.

## Planning folder

The prototypes in `planning & architecture/Assets` need pnpm on Windows, because npm can't start them from a folder with `&` in its
name. For the Step5 prototype, run `pnpm install` in `planning & architecture/Assets/Step5`, then `npm run dev` in
`planning & architecture`.

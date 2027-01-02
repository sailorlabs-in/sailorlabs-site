# Recipes

Every file to touch for common changes. Run `npm run typecheck`, `npm test` and `npm run build` after each one, then look at it in a browser. [AGENTS.md](../AGENTS.md) has the
scripts that help with that, and the rules for how things look.

## Change some words

| Words | File |
| :-- | :-- |
| Products and side projects | `src/lib/products.ts` |
| A project's own page | `src/lib/studies.ts`. Read the project's code, README or licence first |
| "What we make" | `src/lib/offers.ts` |
| "Good questions" | `src/lib/questions.ts`. Check the project's README and licence first |
| "A message’s journey" steps | `src/lib/message.ts`. There must be one more step than `BEATS` in `src/sea/scroll.ts` |
| Contact address | `src/lib/contact.ts` |
| Headline, side projects intro, contact intro, footer | `src/components/Site.tsx` |
| The not-found page | `src/components/Lost.tsx` |
| Page title and description | `src/app/layout.tsx` |

## Add a product

1. Put a screenshot in `src/images`, as WebP.
2. Add it to `PRODUCTS` in `src/lib/products.ts`. `token` is the paper shape that circles its sheet, one of `TOKENS` in `src/sea/paper.ts`.
3. Link to it from an offer in `src/lib/offers.ts`. A test fails if a product is missing there.
4. In `src/sea/stops.ts`, add its `id` to `STOPS`, a pose in `posesFor`, a seat in `SEATS`, and at least one school in `HOMES`. Schools go on the side without the words,
   and sides swap from one product to the next, so products after it change sides too.
   The names in `DepthLine.tsx` and the list in `pilot.ts` follow from `PRODUCTS`.
5. Put that school in the water in `src/sea/life.ts` (see "Add an animal").
6. Give it an arrangement of its own in `src/app/globals.css`, next to the other products: where the words, the `.slot` and the empty `.room` for the submarine go.
7. Raise `MAX_BOATS` in `src/sea/shaders.ts`. It's one per product and one for the contact form.
8. `berthAt()` in `src/sea/mooring.ts` has five berths, and `BOAT_PAPERS` in `src/sea/surface.ts` five colours. Add one to each.
9. Update the tests that name a side in "who lives where" in `src/sea/sea.test.ts`.
10. Write its own page (see below). A test fails until it has one.

## Write a project's own page

1. Add an entry to `STUDIES` in `src/lib/studies.ts`, under the project's `id`. The route, the site map and the links follow by themselves.
2. Give it up to eight `parts`. `kind` picks a model from `PARTS` in `src/sea/parts.ts`, and `at` says where it stands. Every part needs a pipe, and every pair in `along` needs
   one between them. Stack parts at least 1.6 apart, so there's room for their names.
3. Write `strengths` and `limits` with the same honesty. Only say what the project's own code, README or licence shows.
4. A product's screenshot goes on its first `window`. Side projects have a drawn page instead.
5. `company` picks who swims past behind the model. Its choices are in `COMPANY` in `src/sea/models.ts`.
6. A product's model waits behind its own sheet. Smaller works stand on the sand, and `PATCHES` in `src/sea/places.ts` has four clearings. For a fifth, add one.

For a new model, add it to `PARTS`, about 1.6 wide and high, facing you. `src/lib/studies.test.ts` checks that parts keep apart, that nothing is missing, and that the model
stays off the words on every shape of screen.

## Add a section

1. Write a component with `<section id="…" className="stop …" data-stop aria-labelledby="…">`, a `.copy` block and a real `<h2>`. Put its words in `src/lib`.
2. Put it in `src/components/Site.tsx`.
3. Add its `id` at the same place in `STOPS` in `src/sea/stops.ts`, in the list at the end of `src/lib/pilot.ts`, and in the test that lists them.
4. Add its pose to `posesFor`, its animals to `HOMES` and the submarine's resting place to `SEATS`, in the same file.
5. Add it to `STOPS` in `src/components/DepthLine.tsx`, with the name shown on the rope.
6. `src/sea/scene.ts` finds its stops by name, but some sums count on what comes next. Look at them if the new one goes between `projects` and `contact`: `DUSK` has night fall right after
   `questions`, `aimed()` has a round of the lamp for `projects` and one for `questions`, and the whale is about from `questions` to two stops after it (`DEPTHS` in `whale.ts`).
7. If people should find it from the top, add it to the menu in `src/components/Header.tsx`. Check that the header still fits from 320 px up.

Scroll jump, the loader's rehearsal, the calm behind the words and the camera pick it up by themselves.

## Add an animal

1. Choose a real species that lives in the Indo-Pacific at that depth, and look at how it's coloured and how it moves.
2. Build a body in `src/sea/creatures.ts` that returns loose triangles, nose towards +x and back towards +y. Or use one that's there.
3. Paint its coat in `src/sea/coats.ts`: a number in `COAT` and its colours in the shader. Measure no slopes there.
4. Add it to `SPECIES` in `src/sea/species.ts`. `name` is what the sonar shows, `move` is `FISH`, `FLAP` or `WHALE`, and `gaze` is where its eye is.
   Set `hide` to a skin from `skins.ts` unless it has scales.
5. Add its home to `HOMES` in `src/sea/stops.ts`: `{ by: 'relayflow', seen: [right, up, away] }`, in metres.
6. Add an `animals({ of: … })` entry in `src/sea/life.ts`, next to the others at that depth. Wrap its count in `many()`, so phones draw fewer.

The tests check that each body is whole, that its home is in the picture and off the words, and that it never goes through anything. If the last one
fails, give the school more room in `spread`, a home further from the others, or fewer animals.

## Add something that grows

1. Write its rule in `src/sea/grown.ts` with the tools in `clay.ts`. It stands on y = 0, is about a metre big and takes a `seed` and `fine`. Use `dice(seed)` for chance, never `Math.random()`, so it comes out
   the same each time. Each corner says how far it sways, how much light comes through it and what it's made of.
2. Add it to `MOULDS`, with two or three seeds if there will be many. The test in `garden.test.ts` checks its size and its foot.
3. Plant it in `planting()` in `src/sea/garden.ts`: with `sit()` on a head of reef, or with `settle()` on the sand.

It shares the garden's one material. If it needs a skin of its own, add to `STUFF` in `clay.ts` and to the shader in `garden.ts`.

## Add a setting

1. Add its state to `src/components/Shell.tsx`. To remember it, use `chosen()` and `choose()` from `src/lib/settings.ts` with a `sailorlabs:` key.
2. Add it to the `settings` list passed to `Header`, and its `id` to `Setting` in `src/components/Settings.tsx`.
3. If the scene needs it, add it to `Choices` in `src/lib/pilot.ts` and deal with it in `choose()` there, and where the scene starts in `boot()`.
   Don't add it to the list of the effect that calls `mount`.
4. If it does nothing without WebGL or on a touch screen, hide it there, next to the others at the end of the Settings block in `globals.css`.

## Change the submarine, the octopus or the seal

`src/sea/submarine.ts`, `src/sea/octopus.ts` and `src/sea/seal.ts` build the body, give it bones with `rig()`, and list their clips. The mixer writes a pose first. Anything set by
code, such as the propeller, goes after it, or the clip overwrites it. Where the submarine rests at each stop is in `SEATS` in `stops.ts`. Keep its path one unbroken curve, and
move it only through `settle()`: a target that jumps looks like a car braking hard.

## Change the small models in "What we make"

Each is a list of pieces in `CHARMS` in `src/sea/charms.ts`, cut from flat shapes with softened edges. Its `id` in `src/lib/offers.ts` picks one. They're drawn
about 100 pixels wide, so keep them bold.

## Change the colours

The page's are at the top of `src/app/globals.css`. The water's are `WATER` and `MOONLIT` in `src/sea/scene.ts`, by depth, and the sky's are `PALETTES` in `src/sea/surface.ts`. How light falls on everything is in `src/sea/kit.ts`. If you change the opening view, take new stills for
`public/sea-day.webp`, `public/sea-day-tall.webp` and `src/app/opengraph-image.jpg`, which show before the scene starts and in link previews.

## Change the music or the sounds

`src/lib/music.ts` writes and plays the music live. `SCALE` and `PHRASE` set the notes and the length of a phrase. The tests check that it keeps to its scale and leaves
silence. `src/lib/surroundings.ts` makes the sounds of the sea, and `step()` there turns each up and down by what `heard()` in `src/sea/scene.ts` says. Keep them quieter than the music.

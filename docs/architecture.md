# How the site works

For AI agents and people changing the code. [AGENTS.md](../AGENTS.md) has the rules, [recipes.md](recipes.md) has the steps for common changes.

## The two halves

```
Site.tsx            state: still, music, jump, blueprint, theme
 ├─ Header ─ Settings
 ├─ Stage.tsx ───── bridge ─────> createSea()  src/sea/scene.ts
 ├─ <main>          sections with data-stop         ├─ life.ts       animals and plants
 ├─ DepthLine.tsx   rope and sonar                  ├─ submarine.ts  octopus.ts  seal.ts   (rig.ts)
 └─ Loader.tsx      progress                        ├─ shore.ts      islands, rocks, sails, whale
                                                    ├─ flask.ts      the message (scroll.ts)
                                                    ├─ city.ts       charms.ts  mooring.ts
                                                    ├─ open-water.ts where dolphins leap and the whale dives
                                                    └─ shaders.ts    waves.ts   paper.ts
```

**The page owns the words, the links and the layout. The scene owns the picture.** The scene never touches the DOM, apart from its canvas.
Each frame it calls `view()`, which `Stage.tsx` fills by measuring the page: how far along the route we are, and where on screen each
empty `.slot`, `.charm` and `.desk` box is. The scene then hangs a product sheet, a small model or the message over that box.
So layout stays in CSS, and the 3D follows it.

`createSea` returns the functions the page may call: `steer`, `release`, `setStill`, `blueprint`, `dress`, `reprint`, `answer`, `send`, `readings`,
`dispose` and a few for the loader. `three` is only imported inside `Stage.tsx`'s `boot()`, so the first page load doesn't wait for it.

## Stops and the route

There are 11 stops, in page order:

`top, provide, blogforge, ejsviewer, vibemessage, relayflow, cybercitylight, projects, questions, message, contact`

`routeAt()` in `journey.ts` turns the scroll position into a number. 2 means parked at the third stop, 2.5 is halfway to the fourth.
`poseAt()` turns that into a camera pose, between the poses in `posesFor()` in `stops.ts`. `approach()` says how far one stop is from arriving:
1 is a screen below, 0 is here, -1 is a screen past. The page uses it as the CSS variables `--coming` and `--going`.

Heights are in metres and the water's surface is about y = 0. The deepest stop is at -42 and the seabed is around -46.8. `questions` looks at
the seabed, `message` is on the way back up at -17, and `contact` is above the water at night.

The words keep to the left. Beside every second product, `ejsviewer` and `relayflow`, they're on the right. Animals live on the other side.
On a portrait screen the words are at the bottom and the animals live higher up and further off.

## Attributes on `<html>`

CSS and components read these, so changing one changes both.

| Attribute | Values | Set by |
| :-- | :-- | :-- |
| `data-sea` | none while loading, then `on` or `off` | `Stage.tsx` |
| `data-place` | `day`, `under`, `night` | the scene, through `onPlace` |
| `data-still` | `true` when Motion is off | `settings.ts` |
| `data-blueprint` | present when it's on | `Site.tsx`, 1.8 s late so the words change with the sweep |
| `data-open` | present once the loader opens | `Loader.tsx` |

## Settings

`Site.tsx` holds each one and passes a list to `Settings.tsx`, which draws a menu with the browser's own `popover`. Choices are kept in
`localStorage` as `sailorlabs:still`, `sailorlabs:music` and `sailorlabs:jump`. Blueprint starts off on every visit.

- **Music** is on unless it was turned off before. Browsers block sound until the first click, tap or key, so it starts then.
  The switch shows what can really be heard.
- **Motion** follows the system's reduced motion setting until the visitor chooses.
- **Scroll jump** needs Motion and the scene. Without them it does nothing, so it's shown as unavailable or hidden. Touch screens never see it.

## Scrolling

`scrollByTicks()` in `ticks.ts` catches the wheel, Page Up, Page Down and Space, and glides to the next `Spot`. `spots()` in `Stage.tsx` lists them.
A section taller than the screen gets more than one. The message stop has `plays`, so its story runs by itself after you arrive.
Inside a spot nothing on screen changes, so `edgeOf()` starts the trip from its edge. Without that, every trip begins with a pause and then rushes.
`createPushes()` tells a new push from the long tail a trackpad sends. Touch, the scrollbar and the arrow keys scroll as usual.

## One frame

`draw()` in `scene.ts`, in order: move the camera (`travel`), hang the sheets, float the charms, hold the message (`holdMessage`), place the submarine (`escort`),
step the octopus and the city, dim what's beside the words (`hush`), sail the boats, show the coast, move the animals (`life.show`, then `life.flee`), draw the
reflections of the boats and the coast, render. The submarine, the sheets and the message have to come before the animals, because they steer round them.
While the view holds still, the reflections are drawn every other frame.

`still` passes `dt = 0`, and the loop only draws when something changes.

## Animals

- `creatures.ts` builds each body from triangles. Animals face +x with their back towards +y.
- `life.ts` puts them in the sea. One kind is one instanced mesh, and the shader in `life-shaders.ts` makes it swim.
- `HOMES` in `stops.ts` says which stop each school belongs to, in metres to the right, up and away from the camera there. Move the stop
  and its animals follow.
- `skins.ts` draws scales, shell plates, hide and coral, worked out in the shader. `HIDE` lists the kinds.
- `shy.ts` moves them off their path. Pushes go through springs, so they glide. `keepApart` gives any two that come close a little more room,
  and `keepOut` takes everybody round the submarine, the octopus, the message and the charms, and behind the sheets. `obstacles()` in `scene.ts`
  lists those each frame. `crowd.test.ts` plays every stop and fails if anybody touches anybody.
- `settle()` in `life.ts` gives the water each school needs. The city lowers its towers there, and kelp is planted elsewhere.
- The submarine keeps to a place on screen, not in the sea. `seatAt()` gives that place for any point on the route, and springs in `submarine.ts` smooth it.
- The octopus is coloured by `mottled()` in `skins.ts`, in layers: patches, veins, specks and pores. They come from `clouds()`, a block of smooth noise made at
  the start that also holds its own slope. Measuring the slope between pixels instead, as `embossed()` does, shows as small squares up close.
  `lying()` in `octopus.ts` says how each arm rests, and `octopus.test.ts` checks that they stay on the sand and out of each other.
- `rig.ts` gives the submarine, the octopus and the seal bones, skin and animation clips, played by three's `AnimationMixer`.

## The surface

- `shore.ts` builds what stands round the open sea: islands, rocks, hills and sails by day, and a whale's tail by night. Each part says what it's made of
  (`KIND`), and the shader draws sand, grass, stone, bark or leaves to match. Rock close to the camera gets a finer texture, read from a block of noise made at the start.
- `seal.ts` is the seal on the rock. Its clips are `rest` and `call`. It calls now and then, or when it's clicked.
- `open-water.ts` says where the dolphins leap and the whale dives. Every turn is somewhere new, picked while they're under water. Both keep to deep water, and
  anything in line with an island stays below its shore on screen, so there's always sea in between. `words()` in `Stage.tsx` tells it what the page covers,
  so they also keep clear of the greeting and the letter. The islands stand where `coastAt()` puts them.
- `mooring.ts` says where the boats and the submarine lie at night, and how much room each takes. A test checks that nobody's berth touches another's.

## The city

`city.ts` wears the first theme. Another one picked on the page shows only while the section about themes is in view: `draw()` in `scene.ts` changes the city back on
the way out, and puts the visitor's choice on again when they return.

## The message

`flask.ts` tells it in one go, from 0 to 1: a letter rolls up, drops into a flask and is corked, everybody's float lights up, and sparks carry it to the one who
was away. `scroll.ts` has the sums: how paper rolls, and which beat of the story the reader has reached.

## A project's own page

`/projects/[id]` is made at build time for every entry in `PRODUCTS` and `PROJECTS`. The words come from `studies.ts`, and `Study.tsx` lays them out as
ordinary HTML, so the page is whole without the scene. It has a scene of its own, `createStudy()` in `study.ts`, far lighter than the dive. They share the water, the
plants, the fish and the shaders, and never run together.

- Each `data-beat` element is one stretch of the page. The `beats` list in `Study.tsx` names them in the same order: the closed model, the whole of it, one
  for each part, one for each step of its story, and the review.
- `measure()` finds where each stretch holds still, and `routeAt()` gives the place between them, as on the dive. `lookAt()` in `tour.ts` turns that into a camera, and
  into how far the model has opened.
- The model stands beside the words, or above them on a tall screen. The picture is moved across the lens with `setViewOffset`, so nothing leans. `hushed()` sinks
  whatever still ends up behind the words.
- Pipes join the parts named in `pipes`. During a step, a light goes along its `along`.
- Names over the parts are HTML, placed each frame through `onLabels` and hidden from screen readers, since the same names are headings below.
- Dragging turns the model. `pick()` says which part is under the pointer, and a click scrolls to its words.
- `data-sea`, `data-still` and `data-place` mean what they mean on the dive. Motion and Blueprint are its only settings.

## Keeping it fast

The scene measures its frame rate. Below 42 it draws fewer pixels, down to 0.9 per CSS pixel, and above 57 it goes back up. Above and under
water are judged separately, and each stop starts afresh. `warm()` compiles every shader and draws each stop once behind the loader, so nothing
stutters on the way down. Something that's hidden at first must still be drawn there, or it will stutter when it appears.

The loader waits for that work, for 14 seconds at most.

## The contact form

`Letter.tsx` checks the fields with `checkLetter()` from `lib/letter.ts`, and the route checks them again with the same function. The route also takes requests from
this site only, limits each visitor to 5 messages in ten minutes, and hides a trap field for robots. Without SMTP settings it answers 503, and the
form offers the visitor's own mail app.

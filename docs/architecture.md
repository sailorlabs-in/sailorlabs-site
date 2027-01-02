# How the site works

For AI agents and people changing the code. [AGENTS.md](../AGENTS.md) has the rules, [recipes.md](recipes.md) has the steps for common changes.

## The two halves

```
layout.tsx
 └─ Shell.tsx         state: still, music, jump, blueprint
     ├─ Loader.tsx    progress                      createSea()  src/sea/scene.ts
     ├─ <canvas>                                     ├─ kit.ts  moment.ts  quality.ts  finish.ts
     ├─ Header ─ Settings                            ├─ surface.ts   sea, sky, boats  (clouds.ts  folding.ts  mooring.ts)
     ├─ the page in front                            ├─ shore.ts     islands, rocks, sails, the whale's tail  (seal.ts)
     │   ├─ Site.tsx    sections with data-stop      ├─ life.ts      animals, sand, kelp, the reef  (garden.ts)
     │   ├─ Study.tsx   stretches with data-beat     ├─ submarine.ts  octopus.ts  city.ts
     │   └─ Lost.tsx                                 ├─ held.ts      sheets, charms, the message  (flask.ts)
     └─ DepthLine.tsx rope and sonar                 ├─ models.ts    the projects taken apart  (tour.ts  parts.ts)
                                                     └─ sunk.ts  specks.ts  glass.ts
           pages ──── pilot.ts ────> the scene
```

**The page owns the words, the links and the layout. The scene owns the picture.** The scene never touches the DOM, apart from its canvas.
Each frame it asks the page in front for what it needs: `dive()` on the long page, `study()` on a project's page. The long page answers by measuring itself: how far along the route we are,
where the words are, and where on screen each empty `.slot`, `.charm`, `.desk` and `.room` box is. The scene then hangs a product sheet, a small model or the
message over that box, and parks the submarine in the last. So layout stays in CSS, and the 3D follows it.

## The pilot

`src/lib/pilot.ts` joins the two. There is one for the whole visit, and it knows nothing of React.

- `mount` starts the scene and everything that listens. `Shell.tsx` calls it once. `three` is only imported inside its `boot()`, so the first page load doesn't wait for it.
- Each page calls `usePage`, which hands the pilot a `Page`: see `createDivePage` in `dive-page.ts` and `createStudyPage` in `study-page.ts`. It says where things are (`measure`), what to do on a scroll
  (`move`), where a tick can go (`spots`), and how far along the dive it is (`along`).
- `Go` is the link for every address on this site. It asks `depart` first. The camera leaves at once, the old words after it, and 175 ms later the address changes. `enter` runs when the new page is there,
  before anything is painted. It puts the scroll where it belongs, sends the camera on if it isn't on its way yet, and moves the focus to the main heading.
- `visit.ts` remembers how far down each page was, by its step in the browser's history. Back, forward and a refresh return there. Going back to the section the dive was left at returns to
  exactly that place.
- With Motion off or without the scene, `depart` steps aside for an ordinary change of page, still without a reload.
- `data-flight` on `<html>` is `out` while old words leave and `in` until half of the trip is done. The new words come in then, and the wheel works again.

React runs effects twice in development, and a second link can be followed during a trip. Both are dealt with in `enter` and `depart`.

## Places and trips

`places.ts` says where each page is in the sea. A product's model waits 34 m past its sheet, in open water. The smaller works stand on cleared patches of sand on either side of the reef. An
address that leads nowhere is a bare patch far from everything, with the boat from `sunk.ts`.

`trip.ts` carries the camera from one to another in 1.2 to 2.5 seconds. Whatever speed it had is carried along and dies away, so a change of mind is a turn and not a jolt. A long way near the
bottom goes over the roofs of the city. `fly()` sets off and `put()` is there at once. On a trip the submarine goes ahead, sheets fold away or come in (`spaces()` in `scene.ts`), and
the model being left sinks back into the water. The dive's own animals shrink away on a project's page, which has its own company.

## Stops and the route

There are 11 stops, in page order:

`top, provide, blogforge, ejsviewer, vibemessage, relayflow, cybercitylight, projects, questions, message, contact`

`routeAt()` in `journey.ts` turns the scroll position into a number. 2 means parked at the third stop, 2.5 is halfway to the fourth.
`poseAt()` turns that into a camera pose, between the poses in `posesFor()` in `stops.ts`. `approach()` says how far one stop is from arriving:
1 is a screen below, 0 is here, -1 is a screen past. The page uses it as the CSS variables `--coming` and `--going`.

Heights are in metres and the water's surface is about y = 0. The deepest stop is at -42 and the seabed is around -46.8. `questions` looks at
the seabed, `message` is on the way back up at -17, and `contact` is above the water at night. Day turns to night just after `questions`, at `DUSK` in `scene.ts`.

The words keep to the left. Beside every second product, `ejsviewer` and `relayflow`, they're on the right. Animals live on the other side.
Each product has an arrangement of its own in `globals.css`. On a portrait screen the words are at the bottom and the animals live higher up and further off.

## Attributes on `<html>`

CSS and components read these, so changing one changes both.

| Attribute | Values | Set by |
| :-- | :-- | :-- |
| `data-sea` | none while loading, then `on` or `off` | `pilot.ts` |
| `data-place` | `day`, `under`, `night` | the scene, through the pilot's `onWater` |
| `data-flight` | `out` or `in` during a trip, otherwise none | `pilot.ts` |
| `data-still` | `true` when Motion is off | `settings.ts` |
| `data-blueprint` | present when it's on | `Shell.tsx`, 1.8 s late so the words change with the sweep |
| `data-open` | present once the loader opens | `Loader.tsx` |

## Settings

`Shell.tsx` holds each one and passes a list to `Settings.tsx`, which draws a menu with the browser's own `popover`. Choices are kept in
`localStorage` as `sailorlabs:still`, `sailorlabs:music` and `sailorlabs:jump`. Blueprint starts off on every visit. The scene hears of them through the pilot's `choose`.

- **Music** is on unless it was turned off before. Browsers block sound until the first click, tap or key, so it starts then.
  The switch shows what can really be heard. It turns the sounds of the sea on and off as well.
- **Motion** follows the system's reduced motion setting until the visitor chooses.
- **Scroll jump** needs Motion and the scene. Without them it does nothing, so it's shown as unavailable or hidden. Touch screens never see it.

## Scrolling

`scrollByTicks()` in `ticks.ts` catches the wheel, Page Up, Page Down and Space, and glides to the next `Spot`. The page in front lists them in `spots()`.
A section taller than the screen gets more than one. The message stop has `plays`, so its story runs by itself after you arrive. `slow` gives a trip more time: 2.9 s through the surface, and 4.2 s for the
climb from the seabed past the whale.

A link to another section doesn't scroll there. Every section in between would rush past. `cross()` in `pilot.ts` has the words leave, sends the camera off with `sea.fly`, moves the page
on once while nobody can read it, and lets the new words in halfway. In the scene that is a trip from the dive to the dive: `old` is what the page showed when it set off, and its sheets fold away
while the new ones come in. Air streams past the glass meanwhile. A trip from day to night goes down and comes up again (`under` in `trip.ts`), because the sky changes while you're deep.
With Motion off or no scene the page simply goes there.
Inside a spot nothing on screen changes, so `edgeOf()` starts the trip from its edge. Without that, every trip begins with a pause and then rushes.
`createPushes()` tells a new push from the long tail a trackpad sends. Touch, the scrollbar and the arrow keys scroll as usual.

## Light and water

`kit.ts` is the one place for water, light, paint and quiet. `LIGHT` goes at the top of a fragment shader, and `COMMON` at the top of one for corners.

- `lit()` gives the colour of a surface: the sun, the light from around it, the net of light from the waves, the submarine's lamp and the message's spark. `daylight()` is what the water has left of the sun at that
  depth. Red goes first, so the lamp is the only light with red in it on the seabed.
- `sea()` comes last. It adds the water or haze between the eye and the place, the calm round the words, and the blueprint.
- `held()` is `lit()` for what the page keeps room for. That hangs right in front of you, so it keeps its colours at any depth and skips most of the water.
- `gouache()` lays colour on in strokes and pools. `waterAt()` is open water in any direction. `sunk()` lets something sink back into it.
- `light()` in `scene.ts` sets the colours of the water by depth, from `WATER` and `MOONLIT`, and the glow of the city.

**Calm round the words.** `hush()` in `scene.ts` takes the box the words fill and puts it in `uQuiet`. `calmOn()` works out how far inside it a pixel is, with a ragged edge that only wanders outwards. Everything fades
into the same quiet water there, so no animal turns into a flat shape of its own.

**The finishing pass.** On strong cards `finish.ts` paints the sea into a picture first, then adds shade between near things, light standing in the water, a little glow, and the grain of paper. It has levels from 3 to 0, and parts ease in
and out. An alpha of 1 says that a pixel may be touched. Screenshots write `uBare`, which is 0 while the pass runs, and keep their colours.

## Two levels of detail

`qualityFor()` in `quality.ts` reads the name of the graphics chip. `rich` is for a card that is known to be strong. Everything else, and every phone, gets `plain`. `?detail=rich` or `?detail=plain` asks for one.

Plain has coarser shapes and fewer of them, fewer strokes of paint through `#define PLAIN` in the shaders, and no finishing pass.

## One frame

`draw()` in `scene.ts`, in order: move the camera (`travel`), colour the water and step the glass (`light`), hang the sheets, charms and message (`held.step`), place the submarine and aim its lamp (`escort`),
drift the specks, step the octopus and the city, calm the water behind the words (`hush`), show the coast, sail the boats, move the animals (`life.show`, `life.pass` for the whale, then `life.flee`), show the sunken boat and the models, draw the
reflections of the boats and the coast, render. The submarine, the sheets and the message have to come before the animals, because they steer round them.
While the view holds still, the reflections are drawn every other frame.

`still` passes `dt = 0`, and the loop only draws when something changes.

## Animals

- `species.ts` lists everybody: a name for the sonar, a body, a way of moving, a coat, an eye and a skin.
- `creatures.ts` builds each body from triangles. Animals face +x with their back towards +y.
- `coats.ts` has the colours of each real kind, painted in the shader. A number picks one, so every fish shares one program. `skins.ts` draws scales, shell plates, hide and the octopus. `HIDE` lists them.
- `life.ts` puts them in the sea. One school is one instanced mesh, and the shader in `life-shaders.ts` makes it swim.
- `HOMES` in `stops.ts` says which stop each school belongs to, in metres to the right, up and away from the camera there. Move the stop
  and its animals follow. Clownfish and cleaner wrasse have no stop: they live at one spot on the reef.
- The whale keeps you company from the climb out of `questions` until you reach the surface. `whale.ts` moves it by the clock and never by the scroll: it passes close by, rises with you, and swims its round
  behind the message. It goes only when nobody could see it go, and `whale.test.ts` checks that. At night its tail shows over the water (`shore.ts`), beginning just after you arrive.
- `shy.ts` moves them off their path. Pushes go through springs, so they glide. `keepApart` gives any two that come close a little more room,
  and `keepOut` takes everybody round the submarine, the octopus, the message and the charms, and behind the sheets. `obstacles()` in `scene.ts`
  lists those each frame. `crowd.test.ts` plays every stop and fails if anybody touches anybody.
- `settle()` in `life.ts` gives the water each school needs. The city lowers its towers there, and kelp is planted elsewhere.
- The submarine keeps to a place on screen, not in the sea. `seatAt()` gives that place for any point on the route, and springs in `submarine.ts` smooth it. Beside a product it fills the `.room` on the page.
  On a phone there is no room for it, so it only passes by on the way.
- The octopus is coloured by `mottled()` in `skins.ts`, in layers: patches, veins, specks and pores. They come from `clouds()`, a block of smooth noise made at
  the start that also holds its own slope. Measuring the slope between pixels instead, as `embossed()` does, shows as small squares up close.
  `lying()` in `octopus.ts` says how each arm rests, and `octopus.test.ts` checks that they stay on the sand and out of each other.
- `rig.ts` gives the submarine, the octopus and the seal bones, skin and animation clips, played by three's `AnimationMixer`.

## The reef and the lamp

- `grown.ts` has a rule for each kind of coral, sponge, clam, worm, star and weed. `clay.ts` has the tools they are modelled with. `MOULDS` gives most kinds several seeds.
- `grower.ts` runs them in a worker, so the page never stumbles. Without workers, `garden.ts` does it in small steps.
- `garden.ts` plants them: `plantReef()` by the questions and `plantPatch()` round a smaller work. All of it has one material. What looks big from a stop gets the finer shape.
- Each corner carries how far it sways, how much light comes through it, how shy it is and what it's made of. One `current()` in the kit moves everything.
- `createShade()` draws the shade under everything that stands on the sand. Without it, things look pasted on.
- `aimed()` in `scene.ts` points the lamp. By the reef it goes from one thing to the next, and follows the pointer for as long as that moves. It also runs along the whale's side.

## The surface

- `surface.ts` has the sea, the sky, the boats, their wakes and what the water mirrors. `waves.ts` defines the swell once, for the shader and for the boats.
- `clouds.ts` paints the clouds into a picture while the page loads. A frame only looks them up.
- `glass.ts` is the glass you look through on the way under and back up: the line of the water climbing it, bubbles that clear, and water that runs off.
- `shore.ts` builds what stands round the open sea: islands, rocks, hills and sails by day, and a whale's tail by night. Each part says what it's made of
  (`KIND`), and the shader draws sand, grass, stone, bark or leaves to match. Rock close to the camera gets a finer texture, read from a block of noise made at the start.
- `seal.ts` is the seal on the rock. Its clips are `rest` and `call`. It calls now and then, or when it's clicked.
- `open-water.ts` says where the dolphins leap and the whale's tail goes down. Every turn is somewhere new, picked while they're under water. Both keep to deep water, and
  anything in line with an island stays below its shore on screen, so there's always sea in between. `covers()` in `dive-page.ts` tells it what the page covers,
  so they also keep clear of the greeting and the letter. The islands stand where `coastAt()` puts them.
- `mooring.ts` says where the boats, the submarine and a sent letter lie at night, and how much room each takes. A test checks that nobody's berth touches another's.
- At night, `stir()` in `surface.ts` remembers the last places the water was moved, by the pointer or a boat, and the plankton glows there.

## The city

`city.ts` wears the first theme. Another one picked on the page shows only while the section about themes is in view: `draw()` in `scene.ts` changes the city back on
the way out, and puts the visitor's choice on again when they return. From anywhere else it is only a glow, `uCityShine`.

## The message

`flask.ts` tells it in one go, from 0 to 1: a letter rolls up, drops into a flask and is corked, everybody's float lights up, and sparks carry it to the one who
was away. `scroll.ts` has the sums: how paper rolls, and which beat of the story the reader has reached. The glass bends what has been painted so far, which `soFar()` fetches halfway through the frame. The light that carries the message is
`uSpark`, and it falls on whatever it passes.

## A letter that is sent

When the server says that it was sent, `Letter.tsx` gives `onSent` the form's place on the page. `send()` in `surface.ts` answers whether the sea takes it from there. `folding.ts` starts over the form, folds the sheet into a boat in
3.8 seconds and sets it on the water, and then it sails to its berth among the others. With Motion off or without the scene, the boat is simply there or not shown, and the page says that the message
is on its way. If sending fails, nothing folds and every word stays in the form.

## A project's own page

`/projects/[id]` is made at build time for every entry in `PRODUCTS` and `PROJECTS`. The words come from `studies.ts`, and `Study.tsx` lays them out as
ordinary HTML, so the page is whole without the scene. Its model is built by `models.ts`, in the same sea as the dive. It is made when a link to it is pointed at or followed, and one is made behind the loader to get the shaders ready.

- Each `data-beat` element is one stretch of the page. `beatsOf()` in `studies.ts` names them in the same order: the closed model, the whole of it, one
  for each part, one for each step of its story, and the review.
- `measure()` in `study-page.ts` finds where each stretch holds still, and `routeAt()` gives the place between them, as on the dive. `lookAt()` in `tour.ts` turns that into a camera, and
  into how far the model has opened.
- The model stands beside the words, or above them on a tall screen. The picture is moved across the lens with `setViewOffset`, so nothing leans.
- Pipes join the parts named in `pipes`. During a step, a light goes along its `along`.
- Names over the parts are HTML, placed each frame through `onLabels` and hidden from screen readers, since the same names are headings below.
- Dragging turns the model. `pick()` says which part is under the pointer, and a click scrolls to its words.
- `company` in `studies.ts` picks the one kind of animal that swims past behind it.

## Sound

`music.ts` writes and plays the music live. `surroundings.ts` makes the sea's own sounds: waves and gulls at the surface, and below it the weight of the water, bubbles, the submarine, the crackle of the reef and the whale. Ten times a
second `Shell.tsx` passes on what `heard()` in `scene.ts` says: how high the camera is, whether it's night, how hard the submarine works and how near it and the whale are. Nothing restarts when
the page changes.

## Keeping it fast

The scene measures its frame rate. Below 50 the finishing pass drops a level, if there is one. Below 42 after that it draws fewer pixels, down to 0.9 per CSS pixel, and above 57 it goes back up. Above and under
water are judged separately, and each stop starts afresh.

`warm()` compiles one of each material, waits for the reef to grow and the pictures to arrive, and draws each stop and one model once behind the loader, so nothing
stutters on the way down. Something that's hidden at first must still be drawn there, or it will stutter when it appears. It leaves `performance` marks that start with `sea:`, which `scripts/speed.ts` reads.

The loader waits for that work, for 14 seconds at most.

Things near the camera are painted first, so what they hide costs nothing. `renderOrder` says so for the reef and the sand.

## Losing the graphics card

The browser can take the card away. `onLost` turns `data-sea` to `off`, so the page shows its own pictures. When the card is back, the clouds are painted again, since the card forgot them, and the loop goes on from the same place.

## The contact form

`Letter.tsx` checks the fields with `checkLetter()` from `lib/letter.ts`, and the route checks them again with the same function. The route also takes requests from
this site only, limits each visitor to 5 messages in ten minutes, and hides a trap field for robots. Without SMTP settings it answers 503, and the
form offers the visitor's own mail app.

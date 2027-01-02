# Rebuild the SailorLabs sea to a higher standard

Take the SailorLabs site from good to remarkable. It already works: one three.js sea behind a long page, a submarine, animals, a city on the
seabed. Keep the idea, the words and everything that already holds. Replace how it looks, how much is in it, and how its pages join.

**Over-engineer it on purpose.** I want a world with real depth and detail that holds up when somebody stops and looks closely. Spend the effort
on the picture and on what makes it feel alive, not on more settings, more sections or more abstraction.

**The one thing to get right: it is one sea.** From the surface to the seabed to every project's own page, there is one canvas, one light and one
continuous journey. No reload, blank frame, second loader or cut in the music.

## 1. Folders

- **The site:** `C:\Users\Umang Sailor\Desktop\Projects\sailorlabs-website`. This is where you work.
- **The reference:** `D:\JavaScript\trynew`. My portfolio, a rainforest built with the same stack. **Read only: change nothing in it, and don't
  stop its server on port 3000.** It is the bar for craft. Learn its engineering, never its looks. Nobody should see a forest in the sea.

If you can't open the reference, tell me, then build from the descriptions here.

## 2. Start from the right code

Check all of this yourself first, because it may have moved on since 2 January 2027:

- Local `main` was 6 commits behind `origin`. `origin/main` has the new octopus and the open-water animals.
- `origin/project-pages` is one commit further. It adds a page for each project at `/projects/[id]`, with a 3D model that comes apart as you
  scroll. Its type check, its 81 tests and its build passed. **Start from that branch, not from `main`.**
- `src/lib/products.ts` had an uncommitted change of mine, which adds Keyboard Tester. Don't lose it. On the new branch every project needs an `id`
  and a study in `src/lib/studies.ts`. Write that one from the project's own repository, at the link in the change.

Make a new branch, `deeper-sea`, and carry my change over to it. Never push, deploy, or merge to `main`.

Then read, in this order:

1. In the site: `AGENTS.md`, `docs/architecture.md`, `docs/recipes.md`, and all of `src/sea/scene.ts`, `shaders.ts`, `stops.ts`, `study.ts` and
   `src/components/Stage.tsx`. Ignore the rest of `planning & architecture`. It is out of date.
2. In the reference: `AGENTS.md` (its Traps were learned the hard way), `PROGRESS.md`, then the files in section 5.
3. Run both sites. Take a screenshot of every stop of the sea, and of the forest's Home, About, Work and Contact, at 1440 x 900. Put them side by
   side and write down what the forest does that the sea doesn't. Keep the pictures as your "before".

## 3. What is wrong today

Seen at 1440 x 900 on the build of `main` from 31 December, except where it says otherwise. Check each on your starting branch and fix what is still there.

**The picture**

- **No shared style.** Lichen on the rocks is nearly photographic, the submarine is a glossy toy, the paper boat is flat white, the city is neon
  lines, and the corals are smooth plastic. Each is fine alone. Together they look like five sites. This matters more than any missing detail.
- **One blue.** From 5 m to 42 m the water is nearly the same flat royal blue, so sinking doesn't feel like sinking.
- **Nothing touches anything.** There are no shadows and no shade where things meet, so corals, rocks and the octopus seem pasted on the sand.
- **Animals beside the words turn into flat purple shapes**, and a turtle swims right behind a heading in "What we make".
- **The city's windows break into noise** at a distance, and the city fights with the words in several sections.
- **The sun is a plain white disc** that sits behind the Settings button, and the clouds are long smears.
- The palms, corals and sponges are the same few shapes again and again.

**Layout**

- On Contact, the boat names "BlogForge" and "Vibe Message" are printed over each other.
- The submarine parks on top of the BlogForge, RelayFlow and Cyber City Light screenshots, and folded paper drifts over them too. A screenshot is what
  a visitor came to see, so nothing may cover it.
- The sonar's label and the depth line can't be read when paper or a fish is behind them.
- Every product section has the same layout, mirrored.
- The copyright year is typed in by hand.

**Engineering**

- Detail only depends on screen size. An RTX 3060 gets the same scene as a laptop: 180,000 to 315,000 triangles, in 15 to 23 draw calls. The forest
  draws 1.6 to 2.4 million on that card at the same 144 frames a second.
- Each project page builds its own renderer and scene, and its links are plain `<a>` tags. So the whole page reloads, the sea is thrown
  away, and the music stops. Project pages have no Music setting at all.
- Nothing brings the scene back after a lost WebGL context.
- No check in the project opens a browser. `scene.ts` is over 1,200 lines and does nearly everything.

## 4. How it should look

**One hand drew all of it.** Write these rules into `AGENTS.md`, and hold every object to them:

- **Living things, rock, sand and water are observed**, like the plates in an old book of natural history, painted in gouache. Real species, clear
  silhouettes, colour that varies, visible brushwork up close. Never plastic, never photographic.
- **What SailorLabs makes is folded paper:** the boats, the sheets, the small things that come out of them. Real paper: fibres, creases, slight
  show-through against the light, edges that soften when wet.
- **The submarine is painted metal**, with worn paint, rivets, and wet highlights. My rules for it in `AGENTS.md` still stand: portholes only, no face,
  a small round dome of sky blue glass.
- **The city is the one place with neon**, because it belongs to Cyber City Light. Seen from elsewhere it is only a glow in the murk.
- The same light, water and finish fall on all of them. That is what makes them one picture.

**Depth is the story, and light tells it.** Water takes the colours away one at a time, red first, then orange, yellow and green. Build that into the
one function that every shader ends with:

| Depth | Water and light |
| :-- | :-- |
| Surface | Clear morning. Sea and sky in several blues and greens, a warm sun with a real glow, clouds with form |
| 5 to 14 m | Bright turquoise. Strong shafts, and caustics moving over everything, animals included |
| 14 to 27 m | Blue. Shafts thin out, reds have gone brown, distance closes in |
| 27 to 42 m | Near-black blue and violet. Living light, drifting snow, the city's glow from below |
| Seabed | Dark, until the submarine's lamp passes. **Real colour exists only where the lamp falls**, so a grey reef turns out to be scarlet and gold |
| Coming up | Moonlight from above, moon jellies |
| Night | Still water, lit boats, glowing plankton where anything moves the water |

**Composition.** Every stop has something near, something in the middle and something far, and one thing to look at first. Leave calm water
behind the words, and let detail gather on the other side. Each product gets its own composition, light and animals, not a mirrored template.

**Keep** the logo, the blues of the brand, both typefaces, the words, the paper, the submarine, the depth line, the sonar and Blueprint.
**Avoid** glass cards, gradient text, glowing outlines, lens flares and bloom over everything.

## 5. Techniques to take from the reference

Read how each is done, then write the sea's own version. You may copy code where nothing in it belongs to a forest.

| In `D:\JavaScript\trynew` | What it gives the sea |
| :-- | :-- |
| `src/forest/kit.ts` | One place for light, distance and colour, which every shader ends with |
| `src/forest/finish.ts` | A finishing pass: depth picture, shade between near things, light in the water, a little glow, paint. In levels that switch off one at a time |
| `src/forest/quality.ts` | `plain` for built-in graphics and phones, `rich` for a real card, with `?detail=` to ask for either |
| `src/forest/scene.ts`, `see()` | Painting near things first, which saved a great deal |
| `src/forest/scene.ts`, context lost and restored | Coming back after the graphics card lets go |
| `src/forest/sculptor.ts`, `sculptures.ts` | Modelling detailed bodies in a worker, so the page never freezes |
| `src/forest/timber`, `plants`, `plumage.ts` | Many varied plants from a few moulds, pictures painted in code, and coats laid feather by feather. Do the same with coral, kelp, scales and skin |
| `src/lib/pilot.ts`, `src/forest/flight.ts`, `src/components/Shell.tsx`, `forest.tsx` | One canvas in the root layout, flights between pages, and the `Go` link |
| `src/lib/sprout.ts`, `opening.ts` | An opening that grows with real loading steps and can be skipped |
| `scripts` | Browser checks with no extra packages: links, frame rates, contrast, fallbacks, lost context, memory |

Two lessons it paid for:

- **On Windows, a slope (`dFdx`, `fwidth`) or a texture lookup inside an `if` in a shader makes every pixel run both sides.** Keep them outside.
- **More detail made its first load much slower**, nearly all of it compiling shaders: from under 1.6 s to between 2.9 and 4.5 s. Share materials, so that
  there are few programs to compile, and measure the loading time after every step.

## 6. What to build

**One sea for every page.** Put the canvas, header, settings, music, depth line and submarine in the root layout. The dive stays one long page. Each
project page becomes a place in the same sea, near that product's stop, instead of a scene of its own.

- Following "How it is made" sends the submarine ahead. The camera goes after it, past the product's sheet, to where the model waits, and the model
  opens. Going back returns to the same sheet and the same scroll position.
- A trip takes 1.2 to 2.5 seconds, and the words can be read before it is over.
- Test: a second link clicked during a trip, back and forward, an address opened directly, a refresh, and React running effects twice in development.
- After each change of page, move focus to its main heading.

**Five moments that deserve the most care:**

1. **The first screen.** Somebody should stop scrolling. A real swell with foam where it meets rock, a paper boat that sits in the water and
   darkens where it is wet, a seal with a coat and wet eyes, islands that look visited by weather, birds near and far.
2. **Going under.** The waterline climbs the glass, sound closes in, bubbles clear, and looking up shows the sky squeezed into a bright round window.
   Coming up, water runs off the glass.
3. **The lamp on the reef.** The seabed is grey-blue and quiet until the beam crosses it and the colour comes back. The pointer can steer the lamp.
4. **The message in its flask.** The glass bends what is behind it. The letter is real paper. The light that carries it lights the animals it passes.
5. **The night.** When a message is really sent, the paper folds itself into a boat in front of the visitor and sails out to join the others,
   leaving a glowing wake. If sending fails, this does not play.

**Life.** Fewer kinds, each done properly, beat many poor ones. Every animal needs anatomy, a coat that suits it, an eye with a highlight, and its own way
of moving: a turtle rows, a manta flies, mackerel turn as one. Schools split round the submarine and close again. The whale is the biggest
thing on the site, so let it pass slowly, close, once, and take its time. Small things fill the gaps: shrimp, cleaner fish, worms that pull back
into their tubes. Keep to one real ocean, the Indo-Pacific, replace what doesn't live there, and tell me what you replaced.

**It answers.** Animals glide from the pointer and never jump. The octopus changes colour to match what it sits on. Plankton lights up
along the pointer's path at night. The things that can be clicked today still can be.

**The seabed.** Sand with ripples, coral that grows by rules and no two alike, soft coral and sea fans that sway together in the current, kelp with
light through it, and wrecked or lost things only if they're plain objects that claim nothing about SailorLabs.

**Sound.** Keep the live music. Add water, gulls at the surface, a low hum by the submarine, far whale song below. It follows depth and never restarts.

**The page itself.** Give the HTML the same care as the scene: spacing, type sizes, hover and focus states, the product details, the form and its
errors, and the not-found page, which should be a place in the sea too.

## 7. What must hold

- **Facts.** Every claim comes from what is already in `src/lib`, or from that project's own code, README or licence. Never invent a feature, number,
  user or quote. Keep my wording unless a sentence is wrong or no longer fits, and list every change to it at the end.
- **No new runtime package** without asking. No downloaded models, textures, recordings or fonts. Everything in the scene is made in code.
- **Every page works** with Motion off, without WebGL, without JavaScript, by keyboard alone, and at 320 px. Words, links and the form are real HTML.
- **Contrast** is at least 4.5:1, or 3:1 for large headings, measured on screenshots against what really passes behind the words.
- **Nothing passes through anything**, and nothing covers a screenshot, a word or a control. Write tests for both, at every stop, wide and tall.
- **Secrets** stay in `.env.local`. Never log a visitor's message. Keep the contact route's checks as strict as they are, and the security headers too.
- **Speed.** Measured on 2 January 2027 at 1440 x 900, density 1, on a 144 Hz screen:

| Stop | RTX 3060 | Built-in UHD 770 |
| :-- | :-- | :-- |
| First screen | 145 | 72 |
| RelayFlow | 145 | 145 |
| Questions, on the seabed | 145 | 72 |
| Message | 145 | 145 |
| Contact | 145 | 72 |

  `plain` must stay at 60 or more on built-in graphics at every stop, and phones at 30 or more. `rich` may spend up to about 2 million triangles and still has
  to hold 120 on the RTX 3060. The sea was up 2 to 3.4 s after opening, with the loader skipped. Keep `rich` under 4 s and `plain` under 3 s. Memory levels
  off after 20 trips between pages. `GPU=low` in the reference's `browser.ts` draws with the built-in chip.

## 8. How to work

Get each step right before the next:

1. **Ground.** The branch, my change, the "before" pictures, and browser checks in `scripts`, adapted from the reference. Fix the layout faults in section 3.
2. **One sea.** The scene in the root layout, project pages as places, trips between them. Split `scene.ts` into parts while you're there. Nothing
   should look different yet.
3. **Light.** The shared function for water, light and depth, the finishing pass, and the two levels of detail. The old models will already look far
   better. This step decides the style, so stay until the whole dive reads as one picture.
4. **One finished stop.** The reef under the lamp, complete: ground, coral, animals, lamp, words. It sets the standard for the rest.
5. **The first screen and going under.**
6. **Every other stop**, one at a time, then the project pages.
7. **Sound, the message, the night.**
8. **Speed, phones, fallbacks, and the docs.**

After each step:

- Run the type check, the tests and the build.
- Open the site in a real browser. Take every stop you touched at 1440 x 900 and 390 x 844, and frames from the middle of each trip.
- **Look at the pictures, next to "before" and next to the forest, and be hard on them.** Does the silhouette read at a glance? Does it look painted
  or plastic? Is there one thing to look at first? Would somebody take a screenshot of it? If not, do it again before moving on.
- Read the browser console. Shaders are strings, so nothing else checks them.
- Measure frame rates with nothing else running, on both chips.
- Commit in small steps, with `feat:`, `fix:`, `docs:` or `chore:` in front, and no `Co-Authored-By` line.

Keep a `PROGRESS.md` with this brief in short, what is done, what you measured, and what is left. Update it at every step, so that
"continue the progress" is enough to carry on in a new session.

Make ordinary design decisions yourself, and carry on between steps without waiting for me. Stop only for a fact you can't check, a new package, or something
that can't be undone. If you run short, cut in this order: small animals, extra sounds, the octopus changing colour. Never cut
readability, the fallbacks, the speed of `plain`, or the five moments.

## 9. Done means

- The type check, the tests and the production build pass.
- A browser check follows every link, goes back and forward, and proves that it is the same canvas throughout and that the page never reloaded.
- Every address opens by itself and after a refresh. Every stop settles with its words clear, going down and coming up, at both sizes.
- Every fallback in section 7 was tried on every kind of page, and the console shows no errors.
- Every fault in section 3 is fixed, or you say why not.
- `AGENTS.md`, `docs` and `README.md` match the code.

Finish with a short report: how to run it, before and after pictures of each stop, the frame rates and loading times you measured and on which chip, what you
left out, every change to my words, and these questions for me:

- The RelayFlow screenshot looks like a real group chat. Is that fine to publish, or should I send a cleaner one?
- Anything else you couldn't check.

# Build my portfolio: several pages in one living rainforest

Build my personal portfolio as a site of several pages that all stand in the same rainforest. One three.js canvas sits behind every
page and never stops. Each page is a place in that forest. Following a link doesn't load a new scene: the camera flies through the trees
from one place to the next while the words change. My work, my story and my contact form are real HTML on top of it.

**The one thing to get right: the forest is continuous.** From the first page to the last there is no reload, no blank frame, no
second loader, no cut in the music, and no animal that vanishes because the address changed.

I already have a one-page site built with an ocean instead of a forest. Use it as your reference for engineering and quality. The
portfolio must feel like its sibling in craft, and share nothing with it in looks.

## 1. About me (I fill this in)

- Name:
- What I do, in one line:
- Who the site is for (recruiters, clients, other developers):
- The one thing a visitor should do before leaving:
- My current portfolio (URL or folder), to take facts and words from:
- Bio, in a few sentences:
- Skills, grouped the way I would say them:
- Main projects, 3 to 5. For each: name, link, source link, the problem, what I built, my part in it, what was hard, what it was built
  with, screenshots:
- Smaller projects:
- Experience and education, with years:
- Email for the contact form, GitHub, LinkedIn, CV file:
- Forest: Amazon (the default), or another real one, such as the Western Ghats of India:

Paths:

- Reference site: `d:\Workspace\POCS\local-site` (read only, change nothing in it)
- New project: `[folder for the new site]`

If my name, main projects or contact email are missing here and in my current portfolio, ask me for them all in one message before you
build. If anything else is missing, leave that part out and tell me at the end. Never invent a job, number, client, quote, date or skill.

## 2. Read the reference first

Read `AGENTS.md`, `docs/architecture.md` and `docs/recipes.md`, then `src/components/Site.tsx`, `src/components/Stage.tsx`,
`src/sea/stops.ts`, `src/sea/journey.ts` and `src/lib/ticks.ts`. Run the site and scroll it from top to bottom. Ignore its
`planning & architecture` folder, which is out of date.

Keep these ideas, because they are why it works:

- **The page owns words, links and layout. The scene owns the picture.** One component joins them. Each frame it measures empty boxes
  in the HTML and the scene hangs 3D objects over them, so layout stays in CSS and the 3D follows.
- **Each section is a stop with a fixed camera pose.** Scroll position becomes one number, where 2 is parked at the third stop and 2.5
  is halfway to the fourth. The camera, the guide and the animals all read that number.
- **One push of the wheel moves one section.** Touch, the scrollbar and the arrow keys scroll normally.
- **Everything in the scene is made in code.** No models, textures, recordings or outside scripts.
- **The loader reports real work**, compiles shaders and draws stops while hidden, so nothing stutters later.

You may copy and adapt the parts that have no ocean in them: `journey.ts`, `ticks.ts`, `shy.ts`, `frame-meter.ts`, `loading.ts`,
`letter.ts`, `limit.ts`, the Settings menu, the contact route and the security headers. `rig.ts` is useful too, but it leans on the
ocean's shaders, so it needs more work. Don't bring over the blue palette, the folded paper look, the fonts, the copy, the SailorLabs
name or logo, or its contact address. Replace the `sailorlabs:` storage keys.

**The reference has one page, and you are building several.** Its `Stage.tsx` finds every section once, when it mounts, and its scene
knows one fixed list of stops. Both must change. Section 4 says how.

If you can't open that folder, tell me, then build from the descriptions here.

## 3. The pages and their places

A real rainforest is arranged by height, and so is this site. Light is bright above the canopy, and only a little of it reaches the ground.
**Going down means less light, closer detail and quieter sound.** All the places belong to one world with one set of coordinates, around
a tall open shaft where a giant tree once fell.

| Page | Place | What the visitor sees | What they read |
| :-- | :-- | :-- | :-- |
| `/` | Above the canopy, 52 m, dawn | A lake of mist with a few giant trees breaking through it, macaws crossing far away. Scrolling sinks to the edge of the crowns | My name, what I do, a short introduction, a few selected projects, ways onward |
| `/about` | Inside the canopy, 38 m to 30 m | The crown of one great tree. Seed pods hang from a branch, one for each group of skills, and open when pointed at | Who I am, what I do, how I work |
| `/work` | The understorey, 24 m to 3 m | Great rolled leaves, one for each main project, each lower and darker than the last. Ferns, roots and mushrooms at the bottom | Every main project in brief, then the smaller ones |
| `/work/[project]` | Close beside that project's own leaf | The leaf fills the view and uncurls. Each project's corner has its own plant, light and animal | The full story of the project, and the next one |
| `/experience` | The forest floor, 1.5 m | The cut end of the fallen giant, filling half the view. Its rings are my years | Experience, education and my CV |
| `/contact` | Above the canopy again, 50 m, night | The opening view under stars, with fireflies over the trees | Contact form and links |
| Not found | Lost in thick mist | The guide waiting beside a way home | A plain message and links |

Each page has between one and six stops of its own. Scrolling moves the camera within a place. Links move it between places.
Each page must be worth opening by itself, from a search result or a shared link, without seeing the others.

Four moments deserve the most care:

1. **The flight between pages.** Described in section 4. It is the signature of the site.
2. **The leaf that uncurls.** It is rolled tight, like a new banana leaf, and opens as its project arrives. Once open, the screenshot lies
   flat, sharp and undistorted. Veins and torn edges belong to the leaf around it, never on top of the picture. Opening a project from
   `/work` flies in towards the very leaf that was clicked, and going back draws away from the same leaf.
3. **The rings.** One ring for each year, taken from my real dates. As the visitor scrolls, light travels from the centre outwards and
   each job wakes up at its own ring. Draw rings as wood grows them: uneven, slightly off centre, some years wider.
4. **The ending.** On `/contact`, one night-blooming flower glows over the canopy for each project, with its name beside it. Flowers of
   the projects visited are fully open, and the rest are still in bud. When a message is really sent, one firefly leaves the form, climbs and
   becomes a star. If sending fails, this does not play.

**The forest remembers the visit.** Leaves already opened stay open and the open flowers stay open, for this browser session only.

**The guide is a hummingbird, and it ties the pages together.** It keeps a place on screen beside the content and hovers. When a link is
followed it darts off first and the camera goes after it. It never covers words. On a phone it is seen only during flights. At `/contact`
it has settled on a branch to sleep, and a firefly leads the way out.

**The animals belong to one real forest.** For the Amazon: scarlet macaws, toucans, blue morpho butterflies, a three-toed sloth, red-eyed
tree frogs, leafcutter ants, and one jaguar resting on a low branch. If I chose another forest, pick its own species and plants. Never mix
continents. Give each species a home at one or two places, on the side away from the words. A few well-made animals beat many poor ones.

**It answers the visitor.** Butterflies and birds glide away from the pointer and drift back, and never jump. Clicking leaves shakes them
and drops water. Clicking the sloth gets a reply, very slowly. Clicking the jaguar makes it raise its head and look at you.

**A liana down the side is the map.** It hangs and swings like a real vine, and marks every page at its height, with the stops of the
current page as smaller knots. It works as navigation, and a mark travels along it during a flight.

## 4. Making it continuous

**How a flight looks**

- The old words leave quickly, the guide sets off, and the camera follows one smooth curve through the forest to the new place. Leaves
  brush past the edges of the view, and mist and light change along the way. The new words arrive as the camera slows.
- Take 1.2 to 2.5 seconds, depending on distance. Nobody should have to wait for it. The new page is readable before the camera is fully still.
- Long flights pass through the open shaft, so they never go through trunks. Near neighbours use a direct path.
- The hour belongs to the place. Flying to `/contact` passes from day through dusk into night, and flying back brings morning.
- At the end of each page there is a real link to the next place, in the order Home, About, Work, Experience, Contact. With Scroll jump
  on, a new and deliberate push after the last stop has settled follows that link too, and a push up from the first stop goes back. The tail
  of a trackpad swipe must never do it. Touch and the keyboard use the link.

**How it works**

- Put the stage, header, liana, music, settings and guide in the **one root layout**. Next.js keeps a shared layout alive between pages.
  Don't create a second root layout: moving between root layouts causes a full page load. The not-found page lives inside the same one.
- Use `next/link` for every internal link. Every page is its own static route with real HTML, its own title, description and preview picture.
- The scene is created once per visit. It knows all the places from one file, and the page only tells it which place and which stops are
  current. Changing page must never rebuild the scene or the renderer, or compile the same shaders again.
- On each change of route, the stage lets go of the old page's sections, measures the new ones and watches their size. Keep this apart
  from the effect that creates the scene.
- **The camera has two drivers.** At rest, scroll drives it. In flight, a flight does. On a click, note the exact pose and speed the
  camera has on screen, then blend from there to the new page's pose at its scroll position, and hand back control without a jolt.
- Load each place's screenshots and rarer plants when needed. Warm the current place behind the first loader, then the others while
  the browser is idle, and a place at once when its link is hovered or focused. If it still isn't ready, mist covers the arrival. Never
  freeze and never show a second loader.

**Cases that usually break. Handle and test each one:**

- Clicking a second link in mid-flight: turn smoothly towards the new place from wherever the camera is.
- Back and forward: fly back, and return to the scroll position the visitor left.
- Opening any address directly, or refreshing it: start at that place, with no flight from Home.
- The router changing the scroll position when the route changes: the camera must not jump for even one frame. Turn smooth scrolling in
  CSS off for that change.
- Next.js can keep recently visited pages hidden in the DOM when `cacheComponents` is on. Look for sections only inside the current page,
  and never with a search of the whole document.
- View transitions take a picture of the page, which would freeze the canvas. Use them for words at most, never for the canvas.
- A lost WebGL context or a hidden tab: recover, or fall back to still pictures, without losing the page.
- Development mode in React runs effects twice: still only one scene, one music player and one set of listeners.

**For people who can't see the flight:** after each change, move focus to the new page's main heading and make sure the new title is
announced. With Motion off, the scene changes place at once, with a short fade.

## 5. How it should look

Most jungle sites are dark green on black with a wooden sign. Do something more observed.

- **Mist is the main tool.** Distance fades into pale, slightly warm mist in clear steps, like layers of gouache. Mist separates the
  trees, hides where the world ends, and gives words a calm place to sit. Settle behind the text and let detail gather on the other side.
- **Colour.** Greens vary in hue as well as brightness: yellow-green where light shines through a leaf, blue-green in shade, brown and
  violet near the ground. Save strong colour for living things, such as heliconia red, morpho blue and toucan orange, and for the one
  main button. Dawn is pale and warm. The ground is dim but never black. Night is deep blue-green with warm points of light.
- **Leaves.** Model real kinds with clear silhouettes: monstera, palm, heliconia, fern, bromeliad, fig. Light passing through them from
  behind does more than any texture.
- **Movement.** Wind arrives as gusts that cross the scene, so neighbouring leaves move one after another. Large things move slowly.
- **Type.** Two self-hosted typefaces, different from the reference: a display face with some warmth and character, and a very readable
  text face. No novelty jungle, tribal or bamboo lettering.
- **Interface.** Quiet and precise, and the same on every page. No wood planks, vine borders, leaf bullets, glass cards, gradient text or
  glowing outlines.
- **Layout.** Pages are composed for their content, not poured into one template. A project's story has room for long reading, with the
  scene calm beside it.
- **Words.** First person, short, plain and confident. Say what I built and what it does. Sentence case, no buzzwords and no jungle puns
  in the headings. Navigation uses ordinary names: Home, About, Work, Experience, Contact.

## 6. Settings

One menu, built with the browser's own `popover`. Choices hold across pages, and are remembered between visits except where noted:

- **Music:** soft, written in code and played live with Web Audio, along with insects, distant birds and leaves. It changes with height:
  open and airy above, close and low at the ground, crickets at night. It glides from one to the other during a flight and never restarts.
  Browsers block sound until the first click or key, so start then.
- **Motion:** starts from the system's reduced motion setting.
- **Scroll jump:** one push, one section. Hidden on touch screens.
- **Field notes:** redraws the whole forest as a naturalist's ink drawing on cream paper, with species names beside the animals in view.
  It stays on from page to page, and starts off at each visit.

## 7. Things that must hold

**Every page works without the scene.** Every word, link and form is real HTML and stays usable with:

- Motion off: the camera jumps between stops and places, and nothing moves by itself.
- No WebGL, or a scene that fails to start: show a still picture of that page's place, and the normal screenshots.
- No JavaScript: ordinary links to ordinary pages.
- Keyboard only, with visible focus and a skip link.
- A 320 px wide screen.

**Words stay readable over moving things.** Aim for a contrast of 4.5 to 1, or 3 to 1 for large headings, measured against the brightest thing
that can pass behind them. Dim or thin out whatever is beside the text.

**It stays fast, flights included.** A forest is harder to draw than a sea, mostly because leaves overlap and the same pixel gets painted
many times. So:

- Cut leaves as real geometry instead of large transparent cards, and draw solid things front to back.
- Draw each kind of plant as one instanced mesh, with wind in the vertex shader and simpler versions further away.
- Draw only the current place, its surroundings and the path of the flight. Let mist hide the rest.
- Make dappled light and light shafts from noise and a few soft shapes, without shadow maps or ray marching.
- Measure the frame rate and lower the pixel count when it falls. Phones get fewer plants and animals.
- Aim for 60 frames a second on an ordinary laptop with built-in graphics, and at least 30 on a mid-range phone.
- Load three.js after the page, so the words never wait for it. Memory must level off when someone visits every page several times.

**Nothing passes through anything.** Animals steer round each other, the guide, trunks and open leaves. The camera never goes through a
trunk or a leaf, at a stop or in flight. Test this in code for every stop and for flights between every pair of places.

**The contact form is safe.** Check fields in the browser and again on the server, limit how often one visitor can send, add a hidden trap
field for robots, keep secrets in `.env.local`, and never log a message. Without mail settings, offer the visitor's own mail app.

**It can be found and shared.** Each page has its own title, description and preview picture taken from its real place. Add a sitemap of
every page, and structured data for a person.

## 8. Stack

Next.js with the App Router, React, TypeScript, three.js, plain CSS and Vitest, at current stable versions. These may be newer than what you
remember, so check the docs inside `node_modules` before using an API. Add no other runtime dependency, apart from `nodemailer` and the
fonts, without asking me.

Keep my words and facts in `src/content`, apart from components, so I can change them without touching code. Keep the scene in
`src/forest`, with no React in it. Put places, camera poses, flight paths, animal homes and the guide's seats in one file. Build project pages
and their places from my list of projects, so adding one means adding its content and pictures, not editing five files.

## 9. How to work

Build in this order and get each step right before the next:

1. **Content and pages.** Every page with its words, layout and links, complete and good-looking with no scene at all.
2. **One thin slice.** Three pages in the forest: Home, one project and Contact. The camera at rest and in flight between them, mist,
   light, one tree kind, and the leaf that uncurls. Include back, forward, refresh and a changed mind in mid-flight. This decides whether
   the idea works, so stay here until a flight feels effortless.
3. **The whole forest.** The other pages, the plants by layer, the rings and the liana.
4. **Life.** The hummingbird first, then the other animals, then what they do when clicked.
5. **Sound, Settings and Field notes.**
6. **Speed, phones and the fallbacks.**

After each step, run the site in a real browser, take screenshots of every finished stop at 1440 x 900 and 390 x 844, and several frames
from the middle of each flight, and look at them critically. Ask whether the silhouettes read at a glance, whether the words are clear, and
whether it could be mistaken for a template. Fix what you find before moving on. Test flights in a production build as well, because links are only
prefetched there. Shaders inside strings are not type-checked, so read the browser console after changing one.

Carry on between steps without waiting for me. Make ordinary design decisions yourself. Stop only if you need a fact about me, a new
dependency, or something that can't be undone. Commit locally in small steps if the new folder is a git repository. Don't push or deploy.

If time or quality runs short, cut in this order: Field notes, the jaguar, the ants, the music's finer details. Don't cut readability,
the fallbacks, the flight between pages or the other three moments in section 3.

## 10. Done means

- Typecheck, tests and the production build all pass.
- A browser test visits every page through its links, then goes back and forward, and proves that the canvas element and the scene are
  the same ones throughout, and that the page never fully reloaded.
- Recorded frames of those flights show no blank frame, no jump and no second loader.
- Every address opens correctly by itself, and after a refresh.
- Scrolling down and back up each page, one push at a time, settles on every stop with its words clear, on both screen sizes.
- It works with Motion off, WebGL off, JavaScript off and the keyboard alone, and you have tried each one on every page.
- The browser console shows no errors.
- Every fact on the site comes from section 1 or my current portfolio.
- A `README.md` covers setup and the contact form, and an `AGENTS.md` covers structure, rules and traps for the next agent.

Finish with a short report: how to run it, what you checked and what you saw, the frame rates you measured at rest and in flight and on
what machine, what you left out, and which facts you still need from me.

# Progress: a deeper sea

What this is: the rebuild asked for on 2 January 2027, on the branch `deeper-sea`. The full brief is in
`planning & architecture/AI prompts/deeper_sea/prompt.md`. Read that first. To carry on, take the first thing under "Left".

## The brief, in short

- It is one sea: one canvas, one light and one journey, from the surface to every project's own page. No reload, no second loader, no cut in the music.
- One hand drew all of it. Nature is observed and painted in gouache, what SailorLabs makes is folded paper, the submarine is painted metal, and the city alone has neon.
- Depth is the story. Water takes red away first, then orange, yellow and green. On the seabed there is real colour only where the lamp falls.
- Five moments matter most: the first screen, going under, the lamp on the reef, the message in its flask, and the night.
- Never push, deploy or merge to `main`. No new package. No downloads for the scene. The reference, `D:\JavaScript\trynew`, is read only, and its server on port 3000 stays up.
- `plain` keeps 60 on built-in graphics at every stop, `rich` 120 on the RTX 3060. `rich` is up within 4 s, `plain` within 3 s.

## Done

1. **Ground.** Keyboard Tester has its page. The pictures from before the work are in `.pictures/before`, and the forest's in `.pictures/forest` (git ignores both).
   Each product has an arrangement of its own, with a real empty space (`.room`) where the submarine parks. Papers pass behind the sheets. Boat names push each other apart.
   The instruments have a backing, and the year looks after itself.

2. **One sea.** The canvas, header, settings, music, depth line and submarine are in the root layout (`Shell.tsx`), and `src/lib/pilot.ts` joins pages to the scene. Each product's
   model waits 34 m past its sheet; smaller works stand on the sand. A trip takes 1.6 to 2.3 s, and its words are in at about 1.05 s. `scene.ts` is split into moment, surface,
   held, specks, models, places, trip and quality. A lost graphics card comes back. `study.ts` and `Stage.tsx` are gone.

## What the forest does that the sea did not

- Distance by tone: near things dark and sharp, far ones pale and soft, in five or six planes. The sea had one blue from front to back.
- A narrow palette with one accent. The sea spent orange, magenta, cyan and purple everywhere at once.
- Broken edges, and variation inside every surface. The sea's corals, boat and submarine were smooth and even.
- Quiet behind the words comes from the light. The sea dimmed one animal at a time, which turned them into flat purple shapes.
- Nothing touches a screenshot.

## Left

3. Light. 4. The reef under the lamp. 5. The first screen and going under. 6. Every other stop, then the project pages. 7. Sound, the message, the night. 8. Speed, phones, fallbacks, docs.

Small things noticed on the way: jellyfish of the dive swim in front of the model on a phone (`/projects/vibemessage`), and through the camera on trips. The model vanishes
behind its sheet at the end of a trip home, where the water should hide it. `docs/architecture.md` and `docs/recipes.md` still describe the old `Stage.tsx`.

## How to check

`npm run typecheck`, `npm test`, `npm run build`, then `npx next start -p 3210` and, from `scripts`:

- `node scripts/stops.ts <folder> 1440x900 .` takes a picture of every stop (`.` is the dive, `projects/vibemessage` a project's page).
- `node scripts/walk.ts [390x844]` follows every link and proves that it is one sea. 45 seconds.
- `node scripts/modes.ts` tries every fallback. 20 seconds.
- `node scripts/sheet.ts <out.jpg> <columns> <width> <pictures>` lays them side by side.

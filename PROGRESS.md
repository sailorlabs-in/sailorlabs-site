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

3. **Light.** Every shader ends with `sea()` in `src/sea/kit.ts`: one light, one water that takes red first, one brush (`gouache`). `finish.ts` adds shade between near things, light
   standing in the water, a little glow and paper grain, on strong cards only. `quality.ts` chooses `plain` or `rich` (`?detail=` asks for one). The water keeps calm round the words.

4. **The reef under the lamp.** Coral, kelp, anemones and the rest grow by rules in a worker (`clay.ts`, `grown.ts`, `grower.ts`), thirty shapes at two levels of detail, and
   `garden.ts` plants them with one material. What stands on the sand shades it. The submarine hangs over the reef, and its lamp goes from one thing to the next, or follows the
   pointer. The octopus is the colour of its sand and flushes red when looked at. Clownfish live in an anemone.

5. **The first screen and going under.** Clouds are painted once into a picture as the page loads (`clouds.ts`) and only looked up after that. The sea has green patches, shallows and foam
   round land, the paper boat is wet up to an uneven line, and the trade wind has leant every palm the same way. `glass.ts` is the glass you look through: the waterline climbing it, the
   bubbles that clear, and the water that runs off on the way up. Just below the surface you look back at the round window of sky. A tick through the surface takes 2.9 s.

6. **Every other stop, then the project pages.** Each school is a real species with a coat of its own (`species.ts`, `coats.ts`). The whale passes once, close by, on the climb from the seabed,
   which takes 4.2 s by wheel. On a project's page the dive's animals are gone and one kind keeps the model company. A model that is left behind sinks into the water. Words lie on calm water whose edge only
   wanders outwards. An address that leads nowhere shows a paper boat on the sand (`sunk.ts`).

7. **Sound, the message, the night.** `surroundings.ts` makes waves, gulls, bubbles, the submarine, the reef and the whale, which follow you down and never restart. The flask is real glass that bends what is
   behind it, the letter curls, and its light falls on what it passes. A letter that is really sent folds itself into a boat over the form (`folding.ts`), lands and sails to the others with a glowing wake.
   One that fails stays in the form. Boats have lanterns, and plankton lights up where the pointer or a boat moves the water. Cleaner wrasse and shrimp live on the reef.

### Measured after step 6, at 1440 x 900

| | RTX 3060, `rich` | UHD 770, `plain` |
| :-- | :-- | :-- |
| Sea is up, first visit / again | 2.7 s / 1.3 s | 2.67 s / 1.2 s |
| Every stop | 120 fps (the screen's limit), 2.3 to 3.0 ms a frame, up to 1.47M triangles, 46 programs | 60 fps or more |
| First screen | | 12.3 ms |
| What we make | | 9.1 ms |
| BlogForge, Vibe Message, Cyber City Light | | 7.7, 4.5, 7.8 ms |
| Smaller works, Questions | | 12.1, 12.1 ms |
| Message, Contact | | 7.5, 13.1 ms |

`walk.ts` passed 57 of 57 at both sizes, and `modes.ts` 28 of 28.

### Measured during step 7

- UHD 770, `plain`, 1440 x 900: the message takes 8.8 ms with the new flask. At the size of a phone the first screen takes 5.4 ms, the message 3.9 and Contact 5.5.
- Loading took 4.1 to 4.9 s on both chips, but other programs were busy and even untouched steps were slower. It has to be measured again when the computer is quiet.
- Contact on the UHD 770 has not been measured since the lanterns and the plankton.
- The sounds, played into a file: the music sits at about -24 dB, everything else is quieter, and nothing clips.

### Measured after step 5, at 1440 x 900

| | RTX 3060, `rich` | UHD 770, `plain` |
| :-- | :-- | :-- |
| Sea is up, first visit / again | 2.6 to 3.9 s / 1.3 s | 2.6 to 2.9 s / 1.2 s |
| First screen | 120 fps, 3.0 ms | 60, 12.1 ms |
| Contact | 120 fps, 2.9 ms | 60, 13.1 ms |

### Measured after step 4, at 1440 x 900

| | RTX 3060, `rich` | UHD 770, `plain` |
| :-- | :-- | :-- |
| Sea is up, first visit / again | 2.2 s / 1.3 s | 2.7 s / 1.3 s |
| Smaller works | 120 fps (the screen's limit), 2.8 ms a frame, 1.5M triangles | 60, 12.1 ms, 425k |
| Questions | 120 fps, 3.0 ms, 1.5M | 60, 11.4 ms, 426k |

### Animals and plants replaced

- The crabs and orange starfish of no known kind are gone. Blue sea stars (Linckia), which live all over the Indo-Pacific, took their place.
- Coral with no name became staghorn, table, brain and leaf coral, sea fans, soft coral, feather stars, giant clams and Christmas tree worms, all from the Indo-Pacific.
- The harbour seal is a Hawaiian monk seal. Harbour seals live in cold northern seas.
- The kelp is now giant kelp, which in that ocean grows only in the cool south, off Australia and New Zealand. It would not stand beside a warm reef. It stays because the brief asks for it.
- The clownfish of the open water are blue and gold fusiliers. Clownfish never leave their anemone, so they live in one on the reef now.
- The damselfish are Indo-Pacific sergeants, and the mixed "reef fish" are anthias.
- The angelfish are schooling bannerfish and bigeye trevally.
- The neon lanternfish are real ones, silver, with small lights of their own.
- The turtle is a green turtle, the ray a reef manta, the shark a grey reef shark, the whale a humpback, and the dolphins are spinners.
- New: bluestreak cleaner wrasse and scarlet cleaner shrimp.

## What the forest does that the sea did not

- Distance by tone: near things dark and sharp, far ones pale and soft, in five or six planes. The sea had one blue from front to back.
- A narrow palette with one accent. The sea spent orange, magenta, cyan and purple everywhere at once.
- Broken edges, and variation inside every surface. The sea's corals, boat and submarine were smooth and even.
- Quiet behind the words comes from the light. The sea dimmed one animal at a time, which turned them into flat purple shapes.
- Nothing touches a screenshot.

## Asked for on 2 January 2027

All done:

- The whale disappeared after about two seconds, because the scroll moved it. Now it swims by the clock (`whale.ts`): it passes close by, rises with you, keeps its round behind the message and goes only when nobody could see it go. At Contact its tail begins a dive just after you arrive.
- Links to other sites open in a new tab on a computer, and in the same one on a phone (`Out.tsx`).
- Choosing a section in the header is a trip of 1.2 to 2.5 s with a rush of air, and no longer a fast scroll (`cross()` in `pilot.ts`).
- The water was too blue, and animals in it were only shadows. It is greener and clearer, takes red away more slowly, and gives animals a little light of their own. Nothing shows behind words any more.

## Left

8. **Speed, phones, fallbacks, docs.**
   - Measure speed and loading on both chips with nothing else running. Bring `rich` back under 4 s and `plain` under 3 s if they really went over.
   - Contrast is measured by `contrast.ts`. The dive and four other pages pass at both sizes. Run it on the other projects' pages too.
   - Done: memory levels off at 14 MB over 24 trips, and the submarine is clear of every picture and word at four sizes (`last.ts`). `walk.ts` passes in development, where React runs effects twice.
   - Measured with the clearer water: 145 fps at every stop on the RTX 3060, 72 or more on the UHD 770 (13.7 ms at Contact). First loads took 2.7 to 4.4 s on the RTX 3060 and 3.2 to 4.8 s on the UHD 770, and again 1.2 to 1.8 s. The same build varied that much while a browser on the site was open, so measure it once more with that closed. `plain` should be under 3 s.
   - The page's own care: spacing, type sizes, hover and focus, the product details, the form and its errors.
   - The guides were brought in line with the code on 2 January 2027. Keep them so.
   - The report: how to run it, pictures from before and after, what was measured, what was left out, every change to the words, the animals that were replaced, and the question about the RelayFlow screenshot.

Small things noticed on the way:

- At Questions on a phone the picture is dark. At Contact on a phone the form hides the boats.

## How to check

`npm run typecheck`, `npm test`, `npm run build`, then `npx next start -p 3210` and, from `scripts`:

- `node scripts/stops.ts <folder> 1440x900 .` takes a picture of every stop (`.` is the dive, `projects/vibemessage` a project's page).
- `node scripts/walk.ts [390x844]` follows every link and proves that it is one sea. 45 seconds.
- `node scripts/modes.ts` tries every fallback, and the form: what is missing, a letter that fails and one that is sent. 20 seconds.
- `node scripts/speed.ts 1440x900 .` measures loading and frame rates, and `node scripts/weigh.ts 1440x900 .#questions` what each part of a picture costs. `GPU=low` uses the built-in chip.
- `node scripts/glide.ts <folder> 1440x900 0 1 8` takes eight pictures on the way from the first stop to the second.
- `node scripts/sheet.ts <out.jpg> <columns> <width> <pictures>` lays them side by side.

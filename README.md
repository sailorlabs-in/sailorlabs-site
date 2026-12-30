# SailorLabs site

Next.js, TypeScript and three.js. Every page is static, apart from the one route that sends contact messages.

```
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
npm run build && npm start
```

| Where | What |
| :-- | :-- |
| `src/lib/products.ts` | The products, side projects and links. Change the words here |
| `src/lib/contact.ts` | The contact address |
| `src/images` | Screenshots printed on the paper sheets |
| `src/components` | The page: words, links and layout |
| `src/sea/scene.ts` | The 3D world: camera stops, colours, boats, sheets, fish |
| `src/sea/shaders.ts` | How water, sky and paper are drawn |
| `src/sea/paper.ts` | Folded things: the boat, the sheets, what comes out of them |
| `src/sea/life.ts` | Which animals and plants live where. `creatures.ts` has their bodies |
| `src/sea/city.ts` | The city on the seabed, lit in the picked Cyber City theme |
| `src/lib/offers.ts` | The words in "What we provide" |
| `src/lib/music.ts` | The music. It's written in code and played live, so there is no recording and nothing to license |
| `src/components/Loader.tsx` | The loader. `src/lib/loading.ts` holds its steps |
| `src/components/DepthLine.tsx` | The rope, the lead and the sonar |
| `src/app/api/contact` | Sends the contact form |
| `src/app/globals.css` | Styles, with the colours at the top |
| `planning & architecture` | The brief, AI prompts, workflow docs, brand files and early prototypes. The site uses nothing from it |

The page and the scene meet in `src/components/Stage.tsx`. Each `data-stop` section is a place the camera
parks, and each `.slot` is where a product's sheet hangs.

## Opening it from another device

Run `npm run dev` and open `http://<this computer's IP>:3000` on a phone on the same network. `next.config.ts` lets in this
computer's own addresses when the dev server starts, so restart it after changing networks.

## Contact form

Copy `.env.example` to `.env.local` and fill in any SMTP account. Until then the form tells people it can't send
and offers to open their own mail app with the message filled in. It allows 5 messages per visitor every ten
minutes, counted in memory, so several running copies of the site each keep their own count. Visitors are told apart by
`x-real-ip` or `x-forwarded-for`, so run it behind a proxy that sets one of those.

## Adding a product

1. Put a screenshot in `src/images` and add an entry to `PRODUCTS`. Its `token` is the paper shape that circles the sheet.
2. Add a camera pose for it to `poses` in `src/sea/scene.ts`, in the same order as the page.
3. Raise `MAX_BOATS` in `src/sea/shaders.ts` (one per product, and one more for the contact form), and give the boat a place in `place()`.

`public/sea-day*.webp` are stills of the opening scene, shown until WebGL starts or when it can't.
With reduced motion on, or the Motion switch off, the camera jumps from stop to stop and nothing moves by itself.

The loader waits for real work: the 3D code, the shaders, the pictures, and one hidden drawing of every stop. It lets
people in after 14 seconds whatever happens, when they press Skip, or when they start using the keyboard.

## Planning folder

The prototypes in `planning & architecture/Assets` need pnpm on Windows, because npm can't start them from a folder with `&` in its
name. For the Step5 prototype, run `pnpm install` in `planning & architecture/Assets/Step5`, then `npm run dev` in
`planning & architecture`.

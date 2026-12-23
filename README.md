# smiduweorc.github.io

The Smiduweorc org site. A vivarium you can poke at, bait to find a project
with, and one worm in a can.

Live at <https://smiduweorc.github.io/>.

React, TypeScript, Vite and Tailwind v4. The deploy workflow builds with Node 24.

## How it is put together

| Path | What it is |
| --- | --- |
| `src/specimens.ts` | Every project on the site, one entry per org repo. |
| `src/vivarium/Vivarium.tsx` | The glass case. One rAF loop walks the critters and makes them dodge the pointer. |
| `src/vivarium/Scenery.tsx` | The tree, plants, cave and levels. Stand-in drawings, to be replaced. |
| `src/vivarium/artwork.tsx` | Maps a specimen to its drawing. |
| `src/BaitTrail.tsx` | The collection: a search box, the animals that come for what is typed, and the list. |
| `src/bait.ts` | Which project matches which words, and the suggested ones. |
| `src/Talking.tsx`, `src/talks.ts` | How machines talk: five problems, each shown with and without the animal that helps. |
| `src/Burrow.tsx` | The ledges below the tank, the words on them and who walks there. |
| `src/Roots.tsx` | The one root down the whole page, and the ants on it. |
| `src/FieldGuide.tsx` | A page per animal, blank until it has been caught where it lives. |
| `src/FoodWeb.tsx` | How the projects relate, in a wide and an upright layout, and its jigsaw, which is left out on touch. |
| `src/BeetleNav.tsx` | The bar along the bottom. |
| `src/SpecimenCard.tsx` | The field-guide card that opens when you click a specimen. |
| `src/bagworm/` | The mascot. Ported from grml's lab. His frames are in `public/mascot/`. |
| `src/Simple.tsx`, `src/view.ts` | The plain list at `/simple/`, and which of the two views a visitor chose. |
| `src/route.ts` | The address of each specimen's own page. |
| `src/seo.ts` | Titles, descriptions, structured data and the sitemap. |
| `scripts/prerender.ts` | Writes every page's HTML at build time. |
| `src/theme.ts` | The palettes. Nearly everything else is styled against eight CSS variables, so a theme is a list of colours. |

### Adding a project

Add an entry to `SPECIMENS` in `src/specimens.ts`. It shows up in the right
part of the list automatically, and its tags, tagline, language, habitat and
diet are what the search matches. `plain` says what it does to somebody who has
never written a program: the card opens with it, and `/simple/` shows only that.
The install command comes from the npm or pkg.go.dev link. Words people use for
the job that the entry does not go in `ALSO` in `src/bait.ts`.

Its `level` says how deep in the vivarium it lives. One on the `tank` level
needs an entry in `TANK_DEPTH` in `Vivarium.tsx`, keyed by its `id`, or it
shares a floor line in the middle with whatever is already there. One on a
lower level has to be put on a ledge in `App.tsx`, and needs a size and a pace
in `WALKERS` in `Burrow.tsx` or it lies still.

If the repo has its own drawing at `assets/logo.png` or `assets/logo.jpeg`,
add it to `SOURCES` in `scripts/build-artwork.py`, run
`python3 scripts/build-artwork.py` (needs Pillow), and add an `ARTWORK` entry
with the ratio it prints. Otherwise point `art` at one of the drawn-here
fallbacks (`cocoon`, `grub`). A drawing with its head on the left goes in
`FACES_LEFT` in `artwork.tsx`, and one drawn from above in `FROM_ABOVE`.

The tank's crumb tray offers each animal's `crumb`, and `fed` explains the meal.
Leave `crumb` out and that animal is never fed. The dung beetle and the stick insect are skipped.
What an animal does besides walk (guard its door, shed, copy itself) is set on
its entry in `HABITS` in `Vivarium.tsx`.

### Pages

The build renders the front page, the plain list at `/simple/` and one page per
specimen, at `/field-guide/<id>/`, into plain HTML, so the site reads without JavaScript
and each project has an address a search engine can index. Opening a card
moves the address bar to that page and closing it moves back.

Project docs are published at `/<repo>/` on this same domain, and GitHub
Pages serves those ahead of anything the site keeps at the same path. Keep
the site's own top-level folders to names no repo would take. The build
fails if one matches a repo linked from `src/specimens.ts`.

`public/preview.png` is the image link previews show: a 1200x630 capture of
the tank. Retake it when the tank changes enough to matter.

### Artwork

Most repos ship a hand-drawn side-on study at `assets/logo.png` (a couple at
`.jpeg`): white line art on near-black. `scripts/build-artwork.py` fetches
those and turns luminance into the alpha channel, so the site can paint them with
`background-color: currentColor` and have them sit at the right contrast on
every palette. One file per animal, not one per animal per theme.

The output in `public/collection/` is committed, so building the site never
needs Python or the network. Three are cropped, and `SOURCES` says why in each case: Bagworm's is
cut above the can, because the photographed can flattens into a grey slab when
it becomes a mask while the worm above it does not, and Repletes' is cut below
the rule the ant hangs from, because luminance cannot tell the scenery and the
starfield behind it from the animal. Argia's is cut above the lower of the two
lines it perches on, for the same reason.

fishhook-ant and burying-beetle go in whole. fishhook-ant is side-on with
the hooked spines on its back drawn large, and its eye masks as a dim spot.
burying-beetle is a three-quarter view, nearly square, with its eyes as two
rings and the bands on its wing cases kept as outlines rather than fill.

## Deploying

`.github/workflows/deploy.yml` builds and publishes on every push to `main`.
Set Settings > Pages > Source to GitHub Actions once and it takes over.

The build is plain static files, so Pages needs nothing else from us.
`public/.nojekyll` is there in case the Pages source is
ever switched back to branch deploys, which would otherwise run Jekyll over the
output.

The repo has to be named `smiduweorc.github.io`. Under any other name Pages
serves the site from `/<repo>/`, and since `base` is `"/"` the HTML still
loads while every script, stylesheet and image 404s: a blank page. If it ever
does move to a project repo, set `base` in `vite.config.ts` to `"/<repo>/"` to
match.

## Accessibility notes

Worth keeping true if you change things:

- Everything reachable by clicking a critter is also reachable by keyboard, and
  the whole collection is in the list below the tank.
- The vivarium's rAF loop does not start under `prefers-reduced-motion`. The
  critters get placed and left alone.
- The animals on the bait trail are decoration. The list under it has the same
  links, in the tab order, and is complete without JavaScript.
- Themes exist because grml has colour vision deficiency. If you add one, check
  it rather than eyeballing it.

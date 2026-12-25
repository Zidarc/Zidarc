# Handoff log

Newest entry on top.

## 2026-12-25 · dev · Billo's bars
- **Done:** three crayon bars under her walk (`levels` and `bars` in `scripts/billo.js`): fed, happy, and today's visits towards a party. They colour themselves in once, when the page opens.
- **Checks:** run on GitHub, not on the laptop. Push a branch and `check.yml` runs the tests and takes pictures of the page: `gh run watch`, then `gh run download -n page`.
- **Next:** dev, for whatever Ali's test of the buttons turns up.

## 2026-12-24 · dev · less lag
- **Done:** the moving pictures were repainting 60 times a second. Now everything changes on a shared 0.07 s beat, scenery is pixel images and text lines are single shapes. On an Intel UHD 620 the page's graphics load went from 100-118% to 12-19%.
- **Decisions:** 14 changes a second for what travels (the camera, the crayon, the runner), 7 for the rest. Smoother costs more, because every change repaints the whole picture.
- **Next:** dev, for whatever Ali's test of the buttons turns up.

## 2026-12-24 · design, dev · the crayon page
- **Done:** branch `pink-crayon`: the page drawn with the portfolio's crayon engine, Billo's pixel walk kept and extended to fourteen places, crayon visitors and stickers, new tests, README and DESIGN.md. The building is gone here but still on `billos-building`.
- **Live:** merged into `main` on 2026-12-24 with Billo's meters set to 80.
- **Open:** Ali is testing the buttons on the live page. The GitHub About text is updated.
- **Note:** the `snake` workflow is removed, so the `output` branch is no longer used.
- **Next:** dev, for whatever the test turns up.

## 2026-12-24 · plan, design, dev, audit · the profile became Billo's building
- **Done:** new theme, phone, day and reduced-motion versions, clickable projects, wins and buttons, new stickers, a cutaway of Billo's flat with kittens, slower hunger, `npm test`, DESIGN.md.
- **Decisions:** see PLAN.md. README floors are generated between the `building` markers; edit text in the scripts.
- **Dropped:** never merged, replaced by the crayon page. The old merge notes: the bot commits to `main` every few hours, so on conflict keep the branch's files, keep `cat/state.json` from `main` but set `fullness` and `happiness` to 80 (Ali asked for a reset), then run a build. The `snake` workflow must run once after the merge, or the windows floor has no image. The GitHub About text still describes the terminal cards.
- **Next:** dev, for the merge.

# Design: Billo's building

The profile is one Karachi apartment block at pixel scale. Ali's name stands on the roof with Billo next to it, every section is a floor, and the page ends at the chai stall on the street. It grew out of Billo's own world (rooftops, water tanks, the walk she already had), so the cat and the page finally live in the same place.

## Rules

- **Everything belongs to the building.** A new section is a new floor with a real object in it: a meter for a number, a jar for a share, a note for an event. No floating cards, no badges, no window chrome.
- **One pixel size.** 1 cell = 3px. Lettering uses the `SIGN` sizes, which land the pixel font on whole pixels. Button icons are the one exception, at 2 cells.
- **Shade with dithering,** never with gradients or blur: `dither()` in `decor.js` uses one fixed grid, so shaded areas always line up.
- **Karachi, not a generic city.** Arched windows with coloured glass, balconies with washing, AC units, truck art on the big signs, bougainvillea up the drainpipe, Quaid's mausoleum and Habib Bank Plaza on the skyline.
- **Kittens are cute, and drawn by hand.** Sprites in `kittens.js`: a big 22-cell head, big low eyes, pink ears and cheeks, a small body. One coat per kitten, outlined in a darker shade of its own fur. No plain black blobs, and nothing beside Billo's name.
- **ASCII is only for things that really are typed:** the computer's `^.^` face in the study, and the kitties in the README text.
- **Billo's flat is a cutaway.** Two rooms, each its own colour, side by side (stacked on a phone). Every object earns its place by being Karachi or being something a cat would do. Lamps are lit at night, and the window shows the same time of day as the rest of the block.
- **Two times of day.** Dark theme is night, light theme is day. Interiors, paper and painted boards keep their colours in both.
- **Two layouts.** Desktop is 840px wide, phones 360px. Phone floors are laid out again, not shrunk; body text is never below 14px in either.
- **Text sits on something solid**, at 4.5:1 contrast or better. Check new colours against `wall` in both themes.
- **Icons are drawn** in `ICONS`. No emoji in the artwork (they're fine in the bot's replies).
- **Motion is ambient and small:** Billo, steam, bulbs, the rickshaw. Nothing hides content while it plays, and every moving floor has a `-still` copy for people who prefer less motion.
- **Every join between floors has an edge:** a slab or a groove. On scaled screens a hairline of page shows through between images, and the edge hides it.
- **Letters are outlines,** never `<text>` with a font name. README images can't load fonts.

## Tokens (`scripts/building.js`)

| Token | Night | Day | Used for |
|---|---|---|---|
| `wall` | `#1f322f` | `#cddcc0` | the block itself |
| `slab` | `#51625c` | `#e9e4d6` | floors between sections, window sills |
| `text` | `#f7ecd4` | `#1d2b24` | body text and headings |
| `soft` | `#b9cbb8` | `#40564a` | secondary text |
| `gold` | `#ffc857` | `#7d4a00` | labels, dates, tech lists |

Painted boards (`PAINT`): `red`, `teal`, `gold`, `plum`, `green`, each with a background, a rim, a shade and a lettering colour.

**Type:** Jersey 10 for signs and headings, Atkinson Hyperlegible Next for everything you read. Atkinson was made for low-vision readers, which suits a profile with Ishara on it. Its slashed zero is replaced with a plain one, because dates looked odd.

## Adding a floor

1. Write a `draw(c)` function and pass it to `floor(name, title, draw)`. Draw pixels on `c.cv` in cells and place text in px between `c.L` and `c.R`. Handle `c.phone`; use `c.t` for colours.
2. Write the `title` as the alt text: say what the floor tells you, not what it looks like.
3. Add it to `FLOORS` in `scripts/readme.js`, and call it from `scripts/build.js`.
4. Run `npm test`, then look at it in day, night and phone versions.

## Voice

Plain, first person, a little dry. Real numbers and real names only.

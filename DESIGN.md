# Design

One sheet of paper, drawn on in crayon by the person whose profile it is. In the middle of it a real little world is going on: Billo's walk.

## Rules

- **It has to look made by hand.** No cards, charts, tables, badges or glowing panels on the page. If something needs a number, it goes in a sentence.
- **Billo's three bars are the exception:** how fed she is, how happy, and how close today is to a party. They're boxes coloured in with a crayon, under her walk and above the buttons that change them.
- **One thing to look at per section.** If a section already has a drawing, it doesn't get a second one. Nothing is laid over Billo's walk.
- **Crayon and pixels meet, they don't sit side by side.** The walk has no frame. Its edges are rubbed into the paper (`rub()` in `paper.js`), its night sky starts in the colour of the paper, and the sun and moon in it are crayon.
- **What's drawn, moves a little.** Cats blink, sway and breathe; each project's drawing does a small version of what the project does. Slow and small, and never the text you're reading.
- **Buttons look like buttons.**
- **Cats are for the top three visitors.** Everyone else is a name on a list.
- **Plum, not pink everywhere.** The paper is dark plum (`#12030b`) or cream (`#fffaf3`). Pink is for the name, links, buttons and Billo. The other crayons are gold, lilac and cream. The places on the walk keep their own colours.
- **There are two Billos and they are the same cat:** black, gold eyes, small pink nose. The crayon one has a pink outline.
- **Written the way Ali talks.** Short, lower case, first person. Headings in crayon, everything else in Patrick Hand.
- **Nothing beside Billo's name in her heading.**

## How it's put together

- Text is drawn as outlines, because README images can't load fonts.
- A stretch of page is drawn on one sheet and cut into images, so each project and button can be its own link and a cat can sit across a cut.
- Everything exists four times: dark and light paper, desktop (846px) and phone (390px, with its own layout). Moving pictures also have a still copy for people who ask for less motion.
- **Cheap to show.** A browser repaints a whole picture whenever anything in it changes, so everything that moves changes on one shared beat (`scripts/beat.js`), Billo's scenery becomes small pixel images (`scripts/pixels.js`), and a line of text is a single shape. Write normal CSS animations; they're put on the beat when the picture is saved, and `npm test` fails if one isn't.
- Same seed, same drawing. If nothing changed, the file doesn't change either.
- The alt text of a picture is the words in it.

## Adding a place to the walk

Write a function in `scripts/scene/places.js` that takes a random generator and how far she walks, and returns layers with how fast each one scrolls (1 is the ground, smaller is further away). She always walks on row 56 of 80. Add something for her to say in `stage.js`. `npm test` draws every place by day and by night.

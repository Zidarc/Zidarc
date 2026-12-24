# Design

One sheet of paper, drawn on in crayon by the person whose profile it is. In the middle of it a real little world is going on: Billo's walk.

## Rules

- **It has to look made by hand.** No cards, bars, charts, tables, badges or glowing panels on the page. If something needs a number, it goes in a sentence.
- **Crayon and pixels meet, they don't sit side by side.** The walk has no frame. Its edges are rubbed into the paper (`rub()` in `paper.js`), its night sky starts in the colour of the paper, the sun and moon in it are crayon, and crayon kittens, a bowl and a string of lights overlap it.
- **Plum, not pink everywhere.** The paper is dark plum (`#12030b`) or cream (`#fffaf3`). Pink is for the name, links and Billo. The other crayons are gold, lilac and cream. The places on the walk keep their own colours.
- **There are two Billos and they are the same cat:** black, gold eyes, small pink nose. The crayon one has a pink outline.
- **Written the way Ali talks.** Short, lower case, first person. Headings in crayon, everything else in Patrick Hand.
- **Nothing beside Billo's name in her heading.**

## How it's put together

- Text is drawn as outlines, because README images can't load fonts.
- A stretch of page is drawn on one sheet and cut into images, so each project and button can be its own link and a cat can sit across a cut.
- Everything exists four times: dark and light paper, desktop (846px) and phone (390px, with its own layout). Moving pictures also have a still copy for people who ask for less motion.
- Same seed, same drawing. If nothing changed, the file doesn't change either.
- The alt text of a picture is the words in it.

## Adding a place to the walk

Write a function in `scripts/scene/places.js` that takes a random generator and how far she walks, and returns layers with how fast each one scrolls (1 is the ground, smaller is further away). She always walks on row 56 of 80. Add something for her to say in `stage.js`. `npm test` draws every place by day and by night.

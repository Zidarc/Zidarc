# Plan

**Problem:** the profile was nine near-identical red terminal windows. It was unreadable on phones (text about 5px high), the project cards weren't clickable, and Billo, the best part, was a side feature.
**For:** people who land on the profile: recruiters and hackathon teams first, friends visiting Billo second.

## Decisions
| Date | Decision | Why |
|---|---|---|
| 2026-12-25 | Billo's bars are back: fed, happy and today's visits towards a party, as boxes coloured in by hand | Ali missed them. The sentence about ten fish is gone, since the bar says it. The other charts stay out |
| 2026-12-25 | The tests and pictures of the page are made on GitHub (`check.yml`) | Ali's laptop runs several sessions at once; browsers and full test runs can freeze it |
| 2026-12-24 | Took out the watching kittens, photos, lights, bowl, badge marks and extra sentences; plain buttons; cats only for the top three visitors | Ali: too much going on, people shouldn't be overwhelmed |
| 2026-12-24 | Crayon drawings move (`c.move` in `paper.js`, `K.live` in `kitties.js`) | Ali: the page felt static |
| 2026-12-24 | **Crayon page instead of the building** | Ali: the building looked like AI and the graphs too. The crayon cats look human and match the portfolio |
| 2026-12-24 | Keep the pixel walk, and add seven places to it | Ali wants the original walk with its changing scenes to stay |
| 2026-12-24 | Rub the walk's edges into the paper instead of framing it | Two styles in one page need a transition, not a border |
| 2026-12-24 | The walk keeps its own colours | A first version tinted everything pink; Ali liked the plum but not the pink |
| 2026-12-24 | No stats charts or contribution snake (and no meters, until 2026-12-25) | One sentence says the same thing; the old versions are on the `billos-building` branch |
| 2026-12-24 | ~~Replace the terminal theme with one pixel-art apartment block~~ (dropped) | Billo's world was already the most original thing here; a terminal is what most developer profiles do |
| 2026-12-24 | Every floor is its own image | Each project, win and button can be its own link |
| 2026-12-24 | Separate phone layouts through `<picture>` | GitHub keeps `max-width` media queries; shrinking a desktop card can't work |
| 2026-12-24 | Letters as outlines instead of embedded fonts | Embedded fonts sometimes rendered blank in README images |
| 2026-12-24 | Billo gets a new walk daily (was every 3 hours) | Keeps repo growth to about 0.5 MB a day with four layouts |
| 2026-12-24 | Hunger runs three times slower (5 days from full to hungry) and restarts at 80/80 | Ali's call: she was hungry most of the time |
| 2026-12-24 | Richer pixel art: balconies, awnings, truck art, bougainvillea | Ali's call: more artistic, same building |
| 2026-12-24 | The mural is gone. That floor is now Billo's flat, a cutaway with hand-drawn kittens; ASCII only where something is really typed | Ali's call: two ASCII murals in a row looked bad, and it has to be cute |
| 2026-12-24 | No Urdu sign beside Billo's name | Ali's call: it looked odd |

Left out on purpose: contribution sparkline and load averages (the window grid already shows the year), any server or framework.

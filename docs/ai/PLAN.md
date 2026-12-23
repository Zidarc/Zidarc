# Plan

**Problem:** the profile was nine near-identical red terminal windows. It was unreadable on phones (text about 5px high), the project cards weren't clickable, and Billo, the best part, was a side feature.
**For:** people who land on the profile: recruiters and hackathon teams first, friends visiting Billo second.

## Decisions
| Date | Decision | Why |
|---|---|---|
| 2026-12-24 | Replace the terminal theme with one pixel-art apartment block | Billo's world was already the most original thing here; a terminal is what most developer profiles do |
| 2026-12-24 | Every floor is its own image | Each project, win and button can be its own link |
| 2026-12-24 | Separate phone layouts through `<picture>` | GitHub keeps `max-width` media queries; shrinking a desktop card can't work |
| 2026-12-24 | Letters as outlines instead of embedded fonts | Embedded fonts sometimes rendered blank in README images |
| 2026-12-24 | Billo gets a new walk daily (was every 3 hours) | Keeps repo growth to about 0.4 MB a day with four layouts |

Left out on purpose: contribution sparkline and load averages (the window grid already shows the year), any server or framework.

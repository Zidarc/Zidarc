# Audit

- **Date:** 2026-12-24 · **Scope:** whole repo · **Branch:** `billos-building`

Severity: 🔴 critical · 🟠 high · 🟡 medium · ⚪ low

| Done | ID | Sev | Where | Problem | Fix |
|---|---|---|---|---|---|
| [x] | A1 | 🟠 | all cards | Unreadable on phones: 900px cards shrunk to 340px | Phone layouts |
| [x] | A2 | 🟡 | `cat-core.js` `decay` | Rounding on every run: with refreshes under 20 minutes apart she never got hungry | Decay in whole steps (6 hours) |
| [x] | A3 | 🟡 | `snake.yml` | Third-party actions with write access followed a movable tag | Pinned to commits |
| [x] | A4 | 🟡 | `profile.yml`, `snake.yml` | Pushing any branch rebuilt or replaced live art | Limited to `main` |
| [x] | A5 | 🟡 | cards | Dim text at about 2.6:1 contrast; no reduced-motion version | All text 4.5:1 or better, `-still` files |
| [x] | A6 | ⚪ | `cat.js` | A visit took 5 s to draw once there were more layouts | Poses are cached, now about 1.2 s |
| [x] | A7 | ⚪ | project text | Said "Grok" (it's Groq) and described Ishara's old scope | Rewritten from the current repos |
| [x] | A9 | ⚪ | `building.js` | At 125% or 150% screen scaling, hairlines showed between floors | Can't be removed (the browser blends image edges), so a slab or groove hides every join |
| [ ] | A8 | ⚪ | `extras.js` `EID` | Eid dates are typed in until 2030 and depend on the moon | Check each year |

## Checked and fine
- No secrets in the files or the git history (searched for common key formats). `npm audit`: 0 vulnerabilities.
- Issue titles and usernames reach the shell only through environment variables, and usernames are checked before they become file names.
- GitHub's own Markdown renderer keeps every image source and link; no gaps between floors at desktop, tablet and phone widths.

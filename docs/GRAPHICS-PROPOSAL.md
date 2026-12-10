# Graphic elements: "drawn to scale"

**Status:** look approved for a trial by HexaData Marketing on 2026-12-11. **Not released, not exported by the package, and not part of the Brand Kit.** The Brand Kit does not cover graphic elements, so nothing here is official until the owner approves it.

The elements come from one idea: HexaData builds 19-inch rack hardware, and draws it to its real dimensions (EIA-310 / IEC 60297). Code: [`src/graphics/index.ts`](../src/graphics/index.ts). Tests: `test/graphics.test.ts`.

## The five elements

| Element    | Builder                  | Use                                                            |
| ---------- | ------------------------ | -------------------------------------------------------------- |
| Scale edge | `scaleEdge`              | A rack rail down one side. The mark that makes a layout ours   |
| Faceplates | `faceplate`, `rackStack` | 1U, 2U and 4U front panels, stacked on whole units             |
| Hole field | `holeField`              | A background that text can sit on, from the rail's hole rhythm |
| Marks      | `dimension`, `leader`    | Point at the one fact that matters                             |
| Readout    | `readout`                | Approved facts as name and value rows in JetBrains Mono        |

## Proposed values (new; not tokens yet)

| Value                     | Proposal                                          |
| ------------------------- | ------------------------------------------------- |
| Rack unit on social posts | 54 px; beside a drawing, `unitFor(drawing width)` |
| Lines                     | detail 1.5 px, outlines 2.5 px, accent marks 3 px |
| Text on a 1080 px canvas  | at least 30 px; margin 88 px                      |
| Hole field mark           | 8 px (dark), 3 px (light) at a 54 px unit         |

No new colours: every colour is a palette value reached through a semantic role.

## Rules

- Never beside, behind or over the logo inside its clear space; the logo itself is never redrawn or animated.
- One background per layout. No gradients, opacity, glows or emoji.
- On the dark ground the hole field is midnight on obsidian; on light, sparse grey. It is made for those two grounds only, not for photographs.
- The drawings are generic. Never present one as a particular product, and mark it illustrative where that could be assumed. No base-platform names or model numbers.
- A dimension label must name what its line spans. Figures about HexaData come from approved claims.

## Open before release

1. A hardware engineer checks the faceplates.
2. **Licence.** These files currently fall under the repository default (Apache-2.0) in `REUSE.toml`. The owner decides whether the designs are Brand Assets (`BRAND-LICENSE.md` and `REUSE.toml`) before anything is pushed.
3. The four-week trial on live posts confirms or changes the set.
4. Then: package export, stylesheet, hosted channel, catalogue, Brand Kit page and a visual version.

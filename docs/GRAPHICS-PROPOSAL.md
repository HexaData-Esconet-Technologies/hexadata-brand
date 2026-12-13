# Graphic elements: "drawn to scale"

**Status:** look approved for a trial by HexaData Marketing on 2026-12-11. **Not released, not exported by the package, and not part of the Brand Kit.** The Brand Kit does not cover graphic elements, so nothing here is official until the owner approves it.

The elements come from one idea: HexaData builds 19-inch rack hardware, and draws it to its real dimensions (EIA-310 / IEC 60297). Code: [`src/graphics/index.ts`](../src/graphics/index.ts). Tests: `test/graphics.test.ts`.

## The elements

| Element       | Builder                  | Use                                                                         |
| ------------- | ------------------------ | --------------------------------------------------------------------------- |
| Scale edge    | `scaleEdge`              | A rack rail down one side. The mark that makes a layout ours                |
| Faceplates    | `faceplate`, `rackStack` | 1U, 2U and 4U front panels, stacked on whole units                          |
| Hole field    | `holeField`              | A background that text can sit on, from the rail's hole rhythm              |
| Marks         | `dimension`, `leader`    | Point at the one fact that matters                                          |
| Readout       | `readout`                | Approved facts as name and value rows in JetBrains Mono                     |
| Unit marks    | `unitMarks`              | The quietest background, for long copy                                      |
| Rack wall     | `rackWall`               | Faint stacked servers for covers, on the dark ground only                   |
| Block diagram | `blockDiagram`           | Lanes, channels and storage paths: point-to-point links, a heavy shared one |

## Proposed values (new; not tokens yet)

| Value                     | Proposal                                                     |
| ------------------------- | ------------------------------------------------------------ |
| Rack unit on social posts | 54 px; beside a drawing, `unitFor(drawing width)`            |
| Lines                     | detail 1.5 px, outlines 2.5 px, accent marks 3 px            |
| Text on a 1080 px canvas  | at least 30 px; margin 88 px                                 |
| Hole field mark           | 8 px in both themes at a 54 px unit                          |
| Unit marks                | a 14 px cross every two units; 2.5 px (dark), 1.5 px (light) |
| Rack wall panel           | 900 px across                                                |
| Diagram links             | 3 px, 4 px accent, 16 px shared                              |

No new colours: every colour is a palette value reached through a semantic role.

## Motion

Pass `motion: true` to a builder and add `MOTION_CSS` (or wrap a drawing in `animated()`).

| Motion        | Builder                               | What happens                                               |
| ------------- | ------------------------------------- | ---------------------------------------------------------- |
| Rack seating  | `rackStack`                           | Panels slide in from the right, bottom first, 120 ms apart |
| Status lights | `rackStack`                           | Each panel's lights come on once it is seated              |
| Line draw-on  | `dimension`, `leader`, `blockDiagram` | Lines draw themselves; diagram levels one after another    |

Proposed timings: seat 480 ms, stagger 120 ms, draw 960 ms; the light fade is the approved 320 ms. Each plays once and ends within 5 seconds. With reduced motion or in print the still drawing shows. The only opacity anywhere is the lights fading in; they end solid.

MP4 for social channels: `npm run build:logos && npm run build:motion` writes `motion-out/`. It uses `ffmpeg-static` (GPL-3.0-or-later), a development tool only: neither it nor its program ships in any package. CI installs with `--ignore-scripts`, so it never downloads the program.

## Rules

- Never beside, behind or over the logo inside its clear space; the logo itself is never redrawn or animated.
- One background per layout. No gradients, opacity, glows or emoji.
- On the dark ground the hole field is midnight on obsidian; on light, sparse grey. It is made for those two grounds only, not for photographs.
- The drawings are generic. Never present one as a particular product, and mark it illustrative where that could be assumed. No base-platform names or model numbers.
- A dimension label must name what its line spans. Figures about HexaData come from approved claims.

## Learnings from the website trial

Trial on the HexaData website (rails, plates, rack-mounted panels), reviewed 2026-12-13. Proposed rules; the owner decides (see `WEBSITE-SURFACES-PROPOSAL.md`).

- One hole-field mark size in both themes (8 px at a 54 px unit). The 3 px light mark was barely visible on white, and two sizes read as two different grids.
- Number units from the bottom, as `scaleEdge` does. Do not run a counter from the top of a long ruler: it reached U70 on a long page.
- A dimension label names what its line spans. Draw the span; a bare figure beside a band does not say what it measures.
- A status light shows state: off by default, lit when the panel is hovered, focused or selected. Always on and identical on every panel, it means nothing.
- A plate sits in the gutter and never under text or cards. Rails, plates and rulers share one hole size and one grid.

## Open before release

1. A hardware engineer checks the faceplates.
2. Licence: settled on 2026-12-11. The elements and the code that draws them are HexaData Brand Assets (`BRAND-LICENSE.md`, `REUSE.toml`), not open source. The Brand Kit PDF needs its licence pages rebuilt before release.
3. The four-week trial on live posts confirms or changes the set.
4. Then: package export, stylesheet, hosted channel, catalogue, Brand Kit page and a visual version.

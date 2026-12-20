# Button states: proposal

**Status:** proposal. It is implemented in the working tree for review and is **not approved**: it changes two lines of the approved foundations (`docs/FOUNDATIONS-PROPOSAL.md`: the dark primary hover and the disabled button). No new colour is introduced. Until the owner approves it, it must not ship as official.

## What an audit of the website found (2026-12-20)

1,104 real hover states were measured on 16 routes in light and dark at 1440 px (computed colours, WCAG ratios, screenshots).

| Finding                                                                                                                                    | Cause in the package                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Dark primary hover is Vivid Cerulean to Cyan: a 1.16:1 step in luminance, so it reads as a muddy teal shift, not as a state                | `accentFillHover` (dark) was Cyan                       |
| The dark call to action's primary (Obsidian) hovers to Midnight: a 1.08:1 step, no visible change                                          | `.hd-band-cta` set `--hd-accent-fill-hover` to Midnight |
| Ghost buttons change only by an underline; outlined buttons change only text and border colour                                             | no fill on hover                                        |
| Hover applies after a tap on touch screens (the state sticks)                                                                              | hover rules were not limited to devices that hover      |
| A disabled button is dimmed with opacity, which turns the Deep Blue fill into a pale tint (the website already replaced this in its forms) | `.hd-btn:disabled { opacity: 0.5 }`                     |

## The change

**Hover goes to the far pole of the theme, using the palette only.** Light: Midnight fill, white text (17.16:1), as before. Dark: **White** fill, Obsidian text (15.87:1), instead of Cyan. The dark call to action's primary does the same (Obsidian to White). The step is at least 3.1:1 in every case and never goes to grey.

**One signature: the lamp.** The primary button gets a 3 x 12 px bar (the size of the rack-slot status light in the hero) at its leading edge. It is drawn as a background layer of the button itself (no pseudo-element and no positioning, so stacking and layout are untouched), is off at rest, and comes on on hover and on keyboard focus, in the label colour, so it reads on every fill (white on Deep Blue and on Midnight, Obsidian on Cerulean and on White). Outlined, ghost, danger and icon buttons do not have one. No motion under `prefers-reduced-motion`.

**Washes for the quiet buttons.** Outlined and ghost buttons take an 8% wash of the accent on hover (`rgb(var(--hd-accent-rgb) / 0.08)`). The accent text keeps 4.5:1 on it (Deep Blue on its wash: 4.8:1). The ghost underline stays, because a state must not rely on colour alone.

**Hover only where it exists.** Every hover rule is inside `@media (hover: hover)`. Keyboard focus keeps the focus ring and lights the lamp.

**Disabled is an outline.** Transparent fill, grey hairline (`--hd-border-subtle`), muted text, no opacity. A disabled ghost button keeps no border. This supersedes "disabled controls use reduced opacity".

Pressed is unchanged (1 px down).

### Contrast

| State                         | Text on fill                  | Ratio   |
| ----------------------------- | ----------------------------- | ------- |
| Primary rest, light           | white on Deep Blue            | 5.54    |
| Primary hover, light          | white on Midnight             | 17.16   |
| Primary rest, dark            | Obsidian on Vivid Cerulean    | 5.83    |
| Primary hover, dark           | Obsidian on White             | 15.87   |
| Dark call to action, hover    | Obsidian on White             | 15.87   |
| Outlined / ghost hover, light | Deep Blue on its 8% wash      | 4.8     |
| Outlined / ghost hover, dark  | Vivid Cerulean on its 8% wash | above 5 |

## Option B, if the owner prefers a softer move (needs a Brand Kit amendment)

Same hue, one tone, instead of the pole: light hover `#00528E` (white text 7.73:1, step 1.40) and pressed `#00417B` (9.83:1); dark hover `#39BDFF` (Obsidian text 7.83:1, step 1.34) and pressed `#0090D1` (4.67:1). Derived in OKLCH at constant hue. These are new brand colours, so they follow `docs/AMENDMENT-REQUEST.md`; nothing here uses them.

## Release steps (owner)

`brand/` changed, so the recipe for a visual change applies: bump `revision` in `brand/content.json` and the version (visual release), `UPDATE_GOLDEN=1 npm test` (the golden already reflects the dark role), `npm run build:pdf`, `npm run figma:check` then re-sync and `figma:record`, `npm run adobe:check` then `adobe:record`, rebuild and publish the Claude design system (`claude-ds:record`), CHANGELOG. The website then updates its vendored tarball and then drops its own copies of these rules (the ResQ band button colours and the disabled form button outline).

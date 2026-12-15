# Website surfaces and scripts: proposal

**Status:** proposal from the HexaData website QA of 2026-12-13 and 14, updated after the website implemented it. **Implemented in the 2.2.0 candidate, not approved:** A (`.hd-band`, `.hd-band-cta`), E1 (`.hd-plate`), E7 (the call-to-action band), C (a bundled Noto Sans Devanagari, see below) and the C2 type rules are in `src/css/components.css`, `src/css/base.css` and `fonts.css`, with three passing pairs documenting the band uses in `brand/contrast.json`. Owner sign-off is still required before this is merged or released. B, D and the rest of E stay proposals. The Brand Kit v2.1 and `docs/FOUNDATIONS-PROPOSAL.md` do not cover any of it. It uses the palette as it is; no new colour is proposed.

## Why

The website follows the brand exactly and still reads as flat in light mode and inconsistent in Hindi.

1. In light mode `--hd-bg-alt` is `--hd-white`, the same value as `--hd-bg` (`brand/tokens/semantic.tokens.json`). `.hd-surface-alt` therefore shows only its two hairlines. In dark mode it is midnight on obsidian, so dark has a rhythm of surfaces and light has none.
2. There is no approved way to put a colour band on a light page, so the only colour on a light page is a button.
3. Devanagari text in the mono stack, and in the body stack when Inter Tight is unavailable, falls through to whatever the operating system picks.

## A. Light-mode band (proposed component rule)

A band re-declares the semantic roles for everything inside it, so every existing component (`.hd-btn`, `.hd-card`, `.hd-link`) works unchanged. In **light mode** the band is the brand **deep blue** (`#046AA7`) with white text, the approved deep-blue pair. **Dark mode needs nothing**: `.hd-surface-alt` is already midnight on obsidian. Use it with the surface class: `<section class="hd-surface-alt hd-band">`.

Considered and rejected on the website trial: a navy (midnight) band in light mode, which reads as a dark-mode panel dropped into a light page and breaks every fixed overlay (rail labels, the chat launcher) that uses the light roles; and a cyan band (`#009BB6` with obsidian text, 5.03:1), which works with one role set but is noticeably brighter and flatter, and was less on-brand than deep blue next to the deep-blue primary buttons.

```css
/* light theme only */
.hd-band {
  --hd-bg: var(--hd-deep-blue);
  --hd-bg-alt: var(--hd-midnight); /* a panel on the band: 3.10:1 against it, with a white border */
  --hd-fg: var(--hd-white);
  --hd-fg-strong: var(--hd-white);
  --hd-fg-muted: var(--hd-white); /* grey on deep blue is 2.67:1 */
  --hd-fg-on-alt: var(--hd-white);
  --hd-accent: var(--hd-white);
  --hd-accent-fill: var(--hd-white); /* primary button: white with deep blue text */
  --hd-on-accent-fill: var(--hd-deep-blue);
  --hd-accent-fill-hover: var(--hd-midnight);
  --hd-indicator: var(--hd-white);
  --hd-border-subtle: var(--hd-white); /* hairlines and card edges: 5.54:1 (cyan was 1.76:1, under the 3:1 an edge needs) */
  --hd-border-strong: var(--hd-white);
  /* the matching -rgb roles are re-declared the same way */
  background-color: var(--hd-deep-blue);
  color: var(--hd-white);
}
/* the primary button's hover keeps the on-fill text colour (deep blue on midnight, 3.10:1), so on a band it is stated: */
.hd-band .hd-btn:hover {
  background-color: var(--hd-midnight);
  border-color: var(--hd-midnight);
  color: var(--hd-white);
}
.hd-band .hd-btn--secondary:hover {
  background-color: var(--hd-white);
  border-color: var(--hd-white);
  color: var(--hd-deep-blue);
}
```

A call-to-action band (`.hd-band-cta`) is the same deep blue in light mode and the brand cerulean (the dark primary fill, with obsidian text, 5.83:1) in dark mode.

**As implemented (2.2.0 candidate):** the light role set is declared once, as the default, and dark uses the same `prefers-color-scheme` + `data-theme` pair as the tokens. In dark `.hd-band` inherits every role from the page and paints the alternate surface. The dark `.hd-band-cta` declares a complete role set: the website left `--hd-bg` (and `--hd-bg-alt`) obsidian under obsidian text, so a card, input or badge inside the dark call to action was invisible; in the package the band, its alternate surface and its fields are cerulean with obsidian text and obsidian borders. On a band the primary button hovers to the hover fill with white text, and the outlined button fills on hover (white with deep blue text in light, obsidian with white text on the dark call to action); ghost and danger buttons keep their usual hover.

Contrast (from `docs/contrast-matrix.md`; text needs 4.5, borders and focus rings 3):

| Where                             | Pair                       | Ratio |
| --------------------------------- | -------------------------- | ----- |
| Band text, links, headings        | white on deep blue         | 5.54  |
| Primary button                    | deep blue on white         | 5.54  |
| Primary button, hover             | white on midnight          | 17.16 |
| Outlined button, hover            | deep blue on white         | 5.54  |
| Panel on the band                 | white on midnight          | 17.16 |
| Hairlines, card edges, focus ring | white on deep blue         | 5.54  |
| Closing call to action, dark mode | obsidian on vivid cerulean | 5.83  |

Do not use on a band: grey text (2.67), midnight text (3.10), cyan text (1.76). Keep at most one band-coloured section in a row and let reading sections sit on the plain ground. Fixed elements that float over the page (rail labels, a chat launcher) must carry their own ground (a plate or a ring), because they cannot know which band is under them.

If approved, the classes go into `src/css/components.css` as new names (additive, so a minor version), with the contract snapshot, golden file, CHANGELOG, Brand Kit PDF and site catalogue updated as `AGENTS.md` describes.

## B. Light alternate surface: decision requested

Light mode has no secondary surface (`bgAlt` is white). Options:

1. **Keep none** and band with the deep-blue band above. No new colour. Recommended: it adds depth without a new brand value, and dark mode already has its midnight band.
2. **Add a light tint token** (a new colour). Only the owner can choose it, and it would need its own allowed pairs; this document proposes no value.

☐ Option 1 · ☐ Option 2 · ☐ Neither

## C. Devanagari in the font stacks (proposed token change)

`typography.tokens.json` lists Noto Sans Devanagari, Nirmala UI and Kohinoor Devanagari only at the end of the body stack, after `system-ui`, `-apple-system`, `Segoe UI`, `Roboto`, `Helvetica Neue` and `Arial`. The mono stack has none. Measured on the Hindi website, 114 Devanagari elements used the mono stack and rendered in an operating-system fallback with different widths from Noto (300 against 253 for the same sample).

Proposed (not applied):

- Mono stack: insert `Noto Sans Devanagari`, `Nirmala UI`, `Kohinoor Devanagari` before `Courier New`.
- Body stack: move the three Devanagari faces ahead of the generic `system-ui`, so Devanagari text does not depend on the platform default when Inter Tight has no glyph for it. Latin text is unchanged because Inter Tight stays first.

**As implemented (2.2.0 candidate):** the package bundles the Fontsource Noto Sans Devanagari variable file (Devanagari subset, SIL OFL, licence in `brand/fonts/licenses`). `fonts.css` declares it with `size-adjust: 110%` and the Devanagari `unicode-range`, under its own name and joined to each brand family (Space Grotesk, Inter Tight, JetBrains Mono), so Devanagari in every brand stack (display included) draws with it and Latin is unchanged. **The token stacks are not changed:** the e-mail template and the platform outputs use the body stack without web fonts, and Nirmala UI and Kohinoor Devanagari carry Latin glyphs, so moving them ahead of `system-ui` would switch Latin e-mail text on Windows from Segoe UI to Nirmala UI. The token change above therefore stays a proposal.

Open (before 2.2.0): the package shipped no Noto Sans Devanagari file (`brand/fonts/ttf` has Inter Tight, JetBrains Mono and Space Grotesk). The website self-hosts SIL OFL copies. The owner decides whether the brand should bundle them (licence page in `brand/fonts/licenses`) or only name them. A token change also needs `revision` in `brand/content.json`, the golden file and the Figma and Adobe re-sync.

### C2. How Noto Sans Devanagari pairs with the English fonts (measured on the website, 2026-12-13)

Noto Sans Devanagari is a sound structural match: like Inter Tight and Space Grotesk it is a neutral, low-contrast sans with open counters and no stroke modulation, so the two scripts read as one voice. Two measurable mismatches need correcting wherever Hindi is set; both were measured in canvas at 48 px.

| Measure                                           | Latin                                            | Noto Sans Devanagari |
| ------------------------------------------------- | ------------------------------------------------ | -------------------- |
| Cap height (Latin) against head line (Devanagari) | 0.708 em (Space Grotesk), 0.729 em (Inter Tight) | 0.625 em             |
| Ink coverage at 700 against Space Grotesk 700     | 0.278                                            | 0.387 (39% more)     |
| Ink coverage at 400 against Inter Tight 400       | 0.225                                            | 0.275 (22% more)     |
| Ink coverage at 500 (matches Space Grotesk 700)   | 0.278                                            | 0.304                |

So at the same font size Devanagari stands about 14% shorter than the English beside it and, at the same numeric weight, is noticeably darker. Proposed rules, applied on the website and in the 2.2.0 candidate (`:lang(hi)`, `:lang(mr)`; headings at 500, no tracking or case transform on the eyebrow and badge): scale Devanagari by 110% (`size-adjust` on the @font-face), set Hindi headings at 500 where English headings are 700, and keep body text at 400 because thin matras need the weight to stay legible.

Where it does not pair: Space Grotesk is a geometric display face with some character; Noto is deliberately plain, so Hindi headlines are calmer than English ones. A geometric Devanagari (for example Poppins or Hind) would be closer in spirit, but neither is approved or shipped and the brand body stack already names Noto; this is the owner's call. JetBrains Mono has no Devanagari, so Devanagari in mono roles is proportional Noto, never monospaced.

## D. Rules from the website trial of the graphic elements

These are written into `docs/GRAPHICS-PROPOSAL.md` as proposed rules; they are listed here so the owner reviews them together.

- One hole-field mark size in both themes. The website measured 3 px on white as barely visible and used 4 px; the proposal is 8 px at a 54 px unit in both.
- Units are numbered from the bottom, as `scaleEdge` does and as a real rack is. A counter that runs from the top of a long ruler (it reached U70 on a long page) reads as a mistake.
- A dimension label names what its line spans. A bare "3U = 133.35 mm" beside a band is not enough: draw the span.
- A status light shows state. It is off by default and lit when the panel is hovered, focused or selected; a light that is always on and identical on every panel means nothing.
- A background plate sits in the gutter and never under text or cards.

## E. Other learnings from the website trial (2026-12-13 and 14)

Found by an automated sweep of every page in light and dark, English and Hindi, at seven widths, then a human-style review of the screenshots. Each is a proposal for the owner.

1. **Pictures with a white background need a plate.** Product photos and partner logos come with white backgrounds and read as white boxes on obsidian and midnight. The website frames them identically in both themes: the white file on a tile with a 1 px grey hairline and a 4 px white inset, hard-edged, radius `md`. Proposed as a brand element (`.hd-plate`) so every product uses the same one. No new colour.
2. **Fixed overlays carry their own ground.** Anything that floats over the page (a rail label, a chat launcher) cannot know whether a white page, a deep-blue band or a midnight band is under it. The label sits on a plate in the page ground; the launcher is midnight in light mode and white in dark mode with a ring in the page ground. A floating mark that depends on the ground behind it will fail on some section.
3. **Logo files should share one width.** At the header size (40 px high) the light file is 144 px wide and the dark file 140 px, so the whole header navigation moved 4 px when the theme changed. The website fixes it by giving the logo box the wider width. Better fixed at the source: export the light and dark logo files at the same artboard width.
4. **The icon PNGs are not transparent.** `icon-on-light-1024.png` has an opaque pure-white background (`#FFFFFF`, not the brand white) and `icon-on-dark-1024.png` an opaque `#001C2E` (not a brand token). Both are described as "for light/dark backgrounds" and show a square edge on their tile. Re-export both with a transparent background.
5. **Hero call-to-action buttons: a website-only exception.** The owner chose a deliberate rule break on the two home page hero buttons: obsidian fill with the status green `#10B981` as text (6.55:1) and a cyan fill with white text on hover; the second button is outlined cyan, outlined obsidian on hover. In dark mode it mirrors: green fill with obsidian text, cyan fill with obsidian text on hover (5.03:1); outlined cyan, outlined white on hover. It breaks two brand rules (white text never on cyan; green is for status only), so it is kept compliant by setting the two buttons large and bold (19 px, weight 700), which WCAG treats as large text with a 3:1 threshold; cyan on white and white on cyan are both 3.15:1. It is a signature moment, not a pattern: it should stay on those two buttons. Listed here so the brand owner decides whether it stays a website-only exception, becomes a documented "signature button", or is removed.
6. **Chat-widget text colours.** The chat widget (a separate product) used grey `#A3B1C6` as text colour on one badge and `opacity: .4` on disabled controls. Grey is for hairlines and no opacity tints are allowed; disabled controls are now outlined with muted text. The widget's own stylesheet should follow the same two rules.
7. **Closing call-to-action band.** Deep blue in light mode, vivid cerulean (the dark primary fill, obsidian text, 5.83:1) in dark mode. In dark mode it is the only light-filled band; the owner kept it. Documented here so it is a decision, not an accident.

## Verified on the website (the package's 2.2.0 candidate reproduces it)

- **Bands and plates:** implemented in the website stylesheet and checked by the automated sweep: text contrast on composite backgrounds, palette conformance (no off-palette colour except the documented exception above), overflow, overlaps, tap targets, light/dark layout parity of the header, fixed overlays over every band at every scroll position, keyboard focus and hover states. The final sweeps found no hard failures; what remains is decorative (a red "×" at 3.39:1 on the brand page) or content (small uploaded images).
- **Devanagari pairing:** measured in a browser (section C2), applied on the website as a 110% size adjustment and weight 500 headings.
- **Not verified:** real devices, Safari and Firefox (only Edge was available), a Hindi-native read of the new Hindi strings, and the chat launcher's behaviour with a screen reader.

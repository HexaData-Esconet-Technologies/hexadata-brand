# Website surfaces and scripts: proposal

**Status:** proposal from the HexaData website QA of 2026-12-13. **Nothing here is implemented in the package**, in `brand/`, in the stylesheet or in the tokens. The Brand Kit v2.1 and `docs/FOUNDATIONS-PROPOSAL.md` do not cover it, so it is not approved: the owner decides each item. It uses the palette as it is; no new colour is proposed.

## Why

The website follows the brand exactly and still reads as flat in light mode and inconsistent in Hindi.

1. In light mode `--hd-bg-alt` is `--hd-white`, the same value as `--hd-bg` (`brand/tokens/semantic.tokens.json`). `.hd-surface-alt` therefore shows only its two hairlines. In dark mode it is midnight on obsidian, so dark has a rhythm of surfaces and light has none.
2. There is no approved way to put a dark or accent band on a light page, so the only colour on a light page is a button.
3. Devanagari text in the mono stack, and in the body stack when Inter Tight is unavailable, falls through to whatever the operating system picks.

## A. Ink band and accent band (proposed component rules)

A band re-declares the semantic roles for everything inside it, so every existing component (`.hd-btn`, `.hd-card`, `.hd-link`) works unchanged and follows the page theme without a second set of rules. The values are the roles dark mode already uses, so every pair below is already an allowed pair.

```css
/* Ink band: midnight ground, in both themes. */
.hd-band-ink {
  --hd-bg: var(--hd-midnight);
  --hd-bg-alt: var(--hd-obsidian);
  --hd-fg: var(--hd-white);
  --hd-fg-strong: var(--hd-white);
  --hd-fg-muted: var(--hd-grey);
  --hd-fg-on-alt: var(--hd-white);
  --hd-accent: var(--hd-vivid-cerulean);
  --hd-accent-fill: var(--hd-vivid-cerulean);
  --hd-on-accent-fill: var(--hd-obsidian);
  --hd-accent-fill-hover: var(--hd-cyan);
  --hd-indicator: var(--hd-vivid-cerulean);
  --hd-border-subtle: var(--hd-grey);
  --hd-border-strong: var(--hd-grey);
  /* the matching -rgb roles are re-declared the same way */
  background: var(--hd-bg);
  color: var(--hd-fg);
}

/* Accent band: the accent fill as the ground (deep blue in light, cerulean in dark). */
.hd-band-accent {
  background: var(--hd-accent-fill);
  color: var(--hd-on-accent-fill);
}
.hd-band-accent a,
.hd-band-accent :focus-visible {
  color: var(--hd-on-accent-fill);
  outline-color: var(--hd-on-accent-fill);
}
```

Contrast (from `docs/contrast-matrix.md`; text needs 4.5, borders and focus rings 3):

| Where                                    | Pair                       | Ratio |
| ---------------------------------------- | -------------------------- | ----- |
| Ink band text                            | white on midnight          | 17.16 |
| Ink band muted text and hairlines        | grey on midnight           | 8.26  |
| Ink band accent text, links, focus ring  | vivid cerulean on midnight | 6.30  |
| Ink band panel on the band (`bg-alt`)    | white on obsidian          | 15.87 |
| Ink band primary button                  | obsidian on vivid cerulean | 5.83  |
| Ink band primary button, hover           | obsidian on cyan           | 5.03  |
| Accent band, light theme                 | white on deep blue         | 5.54  |
| Accent band, dark theme                  | obsidian on vivid cerulean | 5.83  |
| Hover edge (indicator) on a light ground | cyan on white              | 3.15  |

Do not use: deep blue on midnight (3.10, large text only), so the light theme's accent text and fill must not appear inside an ink band (the band re-declares them for that reason); grey as a surface (brand rule); vivid cerulean as text on white (2.72).

Proposed use: at most one accent band per page, ink bands for proof, product and footer sections, plain ground for reading sections. Keep the logo on the ground it is approved for (`brand/logo`, clear space unchanged).

If approved, the classes go into `src/css/components.css` as new names (additive, so a minor version), with the contract snapshot, golden file, CHANGELOG, Brand Kit PDF and site catalogue updated as `AGENTS.md` describes.

## B. Light alternate surface: decision requested

Light mode has no secondary surface (`bgAlt` is white). Options:

1. **Keep none** and band with the ink band above. No new colour. Recommended: it adds depth without a new brand value, and it keeps dark and light in step because the band looks the same in both.
2. **Add a light tint token** (a new colour). Only the owner can choose it, and it would need its own allowed pairs; this document proposes no value.

☐ Option 1 · ☐ Option 2 · ☐ Neither

## C. Devanagari in the font stacks (proposed token change)

`typography.tokens.json` lists Noto Sans Devanagari, Nirmala UI and Kohinoor Devanagari only at the end of the body stack, after `system-ui`, `-apple-system`, `Segoe UI`, `Roboto`, `Helvetica Neue` and `Arial`. The mono stack has none. Measured on the Hindi website, 114 Devanagari elements used the mono stack and rendered in an operating-system fallback with different widths from Noto (300 against 253 for the same sample).

Proposed (not applied):

- Mono stack: insert `Noto Sans Devanagari`, `Nirmala UI`, `Kohinoor Devanagari` before `Courier New`.
- Body stack: move the three Devanagari faces ahead of the generic `system-ui`, so Devanagari text does not depend on the platform default when Inter Tight has no glyph for it. Latin text is unchanged because Inter Tight stays first.

Open: the package ships no Noto Sans Devanagari file (`brand/fonts/ttf` has Inter Tight, JetBrains Mono and Space Grotesk). The website self-hosts SIL OFL copies. The owner decides whether the brand should bundle them (licence page in `brand/fonts/licenses`) or only name them. A token change also needs `revision` in `brand/content.json`, the golden file and the Figma and Adobe re-sync.

### C2. How Noto Sans Devanagari pairs with the English fonts (measured on the website, 2026-12-13)

Noto Sans Devanagari is a sound structural match: like Inter Tight and Space Grotesk it is a neutral, low-contrast sans with open counters and no stroke modulation, so the two scripts read as one voice. Two measurable mismatches need correcting wherever Hindi is set; both were measured in canvas at 48 px.

| Measure                                           | Latin                                            | Noto Sans Devanagari |
| ------------------------------------------------- | ------------------------------------------------ | -------------------- |
| Cap height (Latin) against head line (Devanagari) | 0.708 em (Space Grotesk), 0.729 em (Inter Tight) | 0.625 em             |
| Ink coverage at 700 against Space Grotesk 700     | 0.278                                            | 0.387 (39% more)     |
| Ink coverage at 400 against Inter Tight 400       | 0.225                                            | 0.275 (22% more)     |
| Ink coverage at 500 (matches Space Grotesk 700)   | 0.278                                            | 0.304                |

So at the same font size Devanagari stands about 14% shorter than the English beside it and, at the same numeric weight, is noticeably darker. Proposed rules, applied on the website: scale Devanagari by 110% (`size-adjust` on the @font-face), set Hindi headings at 500 where English headings are 700, and keep body text at 400 because thin matras need the weight to stay legible.

Where it does not pair: Space Grotesk is a geometric display face with some character; Noto is deliberately plain, so Hindi headlines are calmer than English ones. A geometric Devanagari (for example Poppins or Hind) would be closer in spirit, but neither is approved or shipped and the brand body stack already names Noto; this is the owner's call. JetBrains Mono has no Devanagari, so Devanagari in mono roles is proportional Noto, never monospaced.

## D. Rules from the website trial of the graphic elements

These are written into `docs/GRAPHICS-PROPOSAL.md` as proposed rules; they are listed here so the owner reviews them together.

- One hole-field mark size in both themes. The website measured 3 px on white as barely visible and used 4 px; the proposal is 8 px at a 54 px unit in both.
- Units are numbered from the bottom, as `scaleEdge` does and as a real rack is. A counter that runs from the top of a long ruler (it reached U70 on a long page) reads as a mistake.
- A dimension label names what its line spans. A bare "3U = 133.35 mm" beside a band is not enough: draw the span.
- A status light shows state. It is off by default and lit when the panel is hovered, focused or selected; a light that is always on and identical on every panel means nothing.
- A background plate sits in the gutter and never under text or cards.

## Not verified

The ratios above come from the generated matrix, not from rendered pages. The ink and accent bands have been designed against the tokens but not built into the stylesheet; a page prototype in the website repo would be the first check.

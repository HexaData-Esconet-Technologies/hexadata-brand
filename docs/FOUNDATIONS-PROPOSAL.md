# Foundations and components (v2.0, revised in 2.1 and 2.3; approved 2026-11-15)

**Status: APPROVED by the HexaData Marketing owner on 2026-11-15** (stated in the maintenance session), including the logo rules and the hosted-channel logo default. The foundation token files in `brand/tokens/` are tagged `"status": "approved"`. Brand Kit v1.0 itself did not define them; the next Brand Kit revision should be sourced from here.

Nothing here changes any Kit-defined value (palette, fonts, taglines, black/grey/white rules).

| Area               | Proposal                                                                                                       | Why                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Spacing            | 4px base: 0, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24 (x 0.25rem)                                          | Identical to Tailwind's default, so utilities and variables agree                                       |
| Radius             | none 0, sm 2px, md 4px, lg 8px, xl 12px, full (2.1: "Precision" scale; tags 2, controls 4, containers 8)       | Precise, engineered, hardware-vendor feel; circles only where geometry needs them                       |
| Elevation          | 3 levels, tinted with Midnight                                                                                 | Brand rule: on dark surfaces separate with a grey border, shadow is a bonus                             |
| Motion             | 120 / 200 / 320 ms; 3 easings; zero under `prefers-reduced-motion`                                             | Accessibility                                                                                           |
| Type scale         | 0.75 to 3.75 rem (10 steps); line heights 1.2 / 1.35 / 1.5 / 1.7; headings fluid                               | Space Grotesk for headings, Inter Tight body, JetBrains Mono for detailed paragraphs and code (per Kit) |
| Breakpoints        | 40 / 48 / 64 / 80 / 96 rem                                                                                     | Standard                                                                                                |
| z-index            | base 0, dropdown 1000 ... tooltip 1500                                                                         | Avoids z-index wars across apps                                                                         |
| New semantic roles | `accentFill`, `onAccentFill`, `danger`, `warning`, `success`, `onStatus` (all map to existing palette colours) | Lets components stay inside the Kit's allowed contrast pairs in both themes                             |

## Logo (needs owner input)

- **Raster only for 2.0 (decided).** The official PNGs supplied by HexaData Marketing (500 px wordmarks, 4096 px icon tiles) are the masters; vector (SVG) masters will follow in a later visual update. 500 px is soft for large displays. When vectors arrive, drop them into `brand/logo/source/`, run `npm run logo:measure`, and nothing else changes.
- **Inconsistent artwork in the Kit:** the three centered lockups have different proportions (442x296, 456x293, 479x362) and the dark-tile icon uses a navy that is not in the palette. Flagged, not altered.
- **Mono artwork exists only for dark surfaces**, and there is no transparent icon (only white and navy tiles).
- **Clear space, minimum size and misuse rules** (approved 2026-11-15; in `brand/logo/logo.json`, `rules`): clear space of about 0.2 x logo height; minimum widths 24 px icon, 96 px centered, 120 px horizontal.
- **Default image source is the hosted channel** (`<origin>/v2/logo/`). Approved 2026-11-15; to default to self-hosting instead, ask the brand owner.

## Rules the components follow (derived from the Kit, not invented)

- Text on cyan, cerulean, crimson, copper and green fills is **Obsidian**; only Deep Blue takes White (light mode primary buttons). In dark mode the primary fill is Vivid Cerulean with Obsidian text.
- Status alerts and badges are **solid fills** because status colours fail 3:1 on white as text or thin outlines.
- Links on the grey (alt) surface use Obsidian + underline, since Deep Blue on Grey is 2.67:1. The real-browser test caught this exact case.
- Grey is for hairlines, never for large surfaces or hover fills. Hover and current states use the accent colours from the palette: `accent` text, the `accentFillHover` role (Midnight in light, White in dark since 2.3.0; see `docs/BUTTON-STATES-PROPOSAL.md`) and the `indicator` role (Cyan in light, Vivid Cerulean in dark). No new shades are introduced.
- Disabled controls are an outline since 2.3.0: transparent fill, a grey hairline, muted text and no opacity (`docs/BUTTON-STATES-PROPOSAL.md`). Before 2.3.0 they used reduced opacity.
- Primary button hover uses the existing palette colours (Midnight in light, White in dark since 2.3.0; text stays on the allowed pairs). A small lamp lights on hover and keyboard focus. Outlined and ghost buttons take an 8% accent wash on hover. Every hover rule applies only on devices that hover. Pressed uses a 1px offset.

## Not done / deliberately open

- **On-light text variants of accent colours and a light-mode muted grey** (`docs/AMENDMENT-REQUEST.md`) are **not implemented**; they are new brand colours. Components use the rule-based approach above.
- **Tooltip** is a web component, `<hexa-tooltip>` (not a CSS-only class): an accessible tooltip needs script behaviour (Esc to dismiss, hoverable, persistent while focused).

## How it is verified

- `test/css-rules.test.ts`: hand-written CSS uses only `--hd-*` variables, no raw colours, and every background/text pair in one rule passes 4.5:1 in **both** themes.
- `test/e2e/run.mjs`: a component gallery is rendered in real Chromium in light and dark; every text element's computed contrast must be at least 4.5:1.
- `test/contract.test.ts`: every class name and variable is frozen within 2.x.

<!-- GENERATED FILE: DO NOT EDIT. Source: src/ (run `npm run generate`). -->

# API reference

Every public export, read from the source. Usage is shown in the [README](../README.md).

## Custom elements

| Tag | Class |
| --- | --- |
| `<hexa-tagline>` | `HexaTaglineElement` |
| `<hexa-logo>` | `HexaLogoElement` |
| `<hexa-theme-toggle>` | `HexaThemeToggleElement` |
| `<hexa-tooltip>` | `HexaTooltipElement` |

The theme toggle element fires a `hexa-theme-change` event when the theme changes.

## `@hexadata/brand`

| Export | Kind | Notes |
| --- | --- | --- |
| `ALLOWED_PAIRS` | constant | Palette pairs the brand permits, each with the minimum ratio it must keep. |
| `BRAND_DESCRIPTOR` | constant |  |
| `BRAND_ISSUED_AT` | constant |  |
| `BRAND_ORIGIN` | constant | Where the evergreen hosted channel lives. |
| `BRAND_REVISION` | constant |  |
| `BRAND_SOURCE` | constant |  |
| `ColorPair` | interface |  |
| `DEFAULT_LOGO_BASE` | constant |  |
| `DEFAULT_MANIFEST_URL` | constant | The signed manifest published by the evergreen hosted channel. |
| `DEFAULT_MANIFEST` | constant |  |
| `DEFAULT_PALETTE` | constant |  |
| `DEFAULT_TAGLINES` | constant |  |
| `FALLBACK_COLORS` | constant | Brand Kit v1.0: pure black/white are acceptable ONLY where the defined shades are technically unusable (print, email, forced-colors) or as a fallback. |
| `FONTS` | constant |  |
| `FORBIDDEN_PAIRS` | constant | Palette pairs that must never be used (for the stated purpose). |
| `FOUNDATIONS` | constant | Foundation scales as final CSS values (approved 2026-11-15; see docs/FOUNDATIONS-PROPOSAL.md). |
| `FontRole` | type |  |
| `ForbiddenPair` | interface |  |
| `HexaManifestSchema` | constant | Strict check of an already-resolved manifest (useful for consumers and tests). |
| `HexaManifest` | interface | Resolved, fully-populated manifest: what consumers read. |
| `ICON_SIZES` | constant |  |
| `IconSize` | type |  |
| `LOGO_VARIANTS` | constant |  |
| `LiveHandle` | interface |  |
| `LiveHooks` | interface |  |
| `LiveIssue` | type |  |
| `LogoBackground` | type |  |
| `LogoForm` | type |  |
| `LogoFormat` | type |  |
| `LogoTone` | type |  |
| `LogoVariant` | interface |  |
| `ManifestRejection` | type |  |
| `ManifestWarningCode` | type |  |
| `ManifestWarning` | interface |  |
| `PALETTE_KEYS` | constant |  |
| `PaletteKey` | type |  |
| `ParseOptions` | interface |  |
| `ParseResult` | type |  |
| `RemoteConfig` | type | Live brand updates: the evergreen hosted channel publishes a signed manifest; apps pick it up without a release. |
| `RemoteFailure` | type |  |
| `RemoteManifestOptions` | interface |  |
| `RemoteResult` | type |  |
| `SEMANTIC_PAIRS` | constant | Semantic role pairs that must hold in each theme mode. |
| `SEMANTIC` | constant |  |
| `SemanticPair` | interface |  |
| `SemanticRole` | type |  |
| `StyleTarget` | interface | Minimal structural type so this works with any element-like (and in tests without a DOM). |
| `TRUSTED_KEYS` | constant | Public keys the signed live-update manifest must verify against (brand/keys.json). |
| `TaglineKey` | type |  |
| `ThemeMode` | type |  |
| `TrustedKey` | interface | Optional runtime brand updates. |
| `VerifierUnavailableError` | class |  |
| `Verifier` | type | Returns true iff `signature` is a valid signature of `payload` under `publicKey`. |
| `WcagGrade` | type |  |
| `applyManifestToElement` | function | Writes the validated palette as CSS custom properties through the CSSOM. |
| `base64urlDecode` | function | Portable base64url decoder (no atob/Buffer dependency; works in Hermes). |
| `checkContrast` | function | Every contrast rule the palette must keep. |
| `clearManifestFromElement` | function | Removes everything applied above, restoring the stylesheet defaults. |
| `contrastRatio` | function | WCAG contrast ratio, 1..21. |
| `cssVarName` | constant |  |
| `fetchSignedManifest` | function |  |
| `hexToChannels` | function | "0 155 182": the space-separated channel form used by `rgb(var(--x) / &lt;alpha-value>)`. |
| `isHex6` | function |  |
| `logoUrl` | function | Published file URL. |
| `parseHex` | function |  |
| `parseManifest` | function | Parse an untrusted manifest. |
| `relativeLuminance` | function |  |
| `resolveLogo` | function | Picks the artwork for a form + tone on a given surface. |
| `resolveRemote` | function | Decides which remote (if any) to use. |
| `startLive` | function |  |
| `wcagGrade` | function | Grade a ratio for normal text (AAA 7, AA 4.5) or large text / UI (AA 3). |
| `webCryptoEd25519Verifier` | constant | Default verifier: WebCrypto Ed25519 (Node 20+, Chrome 137+, Safari 17+, Firefox 129+). |

## `@hexadata/brand/react`

| Export | Kind | Notes |
| --- | --- | --- |
| `AlertProps` | interface |  |
| `AlertTone` | type |  |
| `Alert` | function |  |
| `BadgeProps` | interface |  |
| `BadgeTone` | type |  |
| `Badge` | function |  |
| `ButtonLinkProps` | interface |  |
| `ButtonLink` | function | A link that looks like a button (navigation is a link, not a button: keep the semantics). |
| `ButtonProps` | interface |  |
| `ButtonSize` | type |  |
| `ButtonVariant` | type |  |
| `Button` | function |  |
| `CardCta` | function | The call to action at the foot of a LinkCard: accent text and an arrow, pushed to the bottom of the card (`.hd-card-cta`). |
| `CardProps` | interface |  |
| `Card` | function |  |
| `Cluster` | function |  |
| `Container` | function |  |
| `CtaBandProps` | interface |  |
| `CtaBand` | function | A centred call-to-action band to close a page: heading, optional lead, a row of buttons (`.hd-band-cta .hd-cta-band`). |
| `DialogProps` | interface |  |
| `Dialog` | function | Modal dialog on the native &lt;dialog> (`.hd-dialog`): the browser supplies the focus trap, Esc, the inert background, the backdrop and focus return to the opener. |
| `Grid` | function |  |
| `HexaIssue` | type |  |
| `HexaLogoProps` | interface |  |
| `HexaLogo` | function | Renders the on-light and on-dark artwork and lets CSS pick one (no JavaScript, no hydration mismatch). |
| `HexaManifest` | interface | Resolved, fully-populated manifest: what consumers read. |
| `HexaProviderProps` | interface |  |
| `HexaProvider` | function | Client component. |
| `HexaTaglineProps` | interface |  |
| `HexaTagline` | function | Renders a brand tagline as plain text (React-escaped). |
| `ICON_NAMES` | constant | Every glyph name in the UI icon set, sorted. |
| `IconName` | type | Name of a glyph in the HexaData UI icon set. |
| `IconProps` | interface |  |
| `Icon` | function | One glyph of the HexaData UI icon set as an inline SVG in `currentColor`. |
| `LinkCardProps` | interface |  |
| `LinkCard` | function | A card that is one link as a whole, pulled out on hover and focus (`.hd-card .hd-card--interactive .hd-link-card`). |
| `LinkComponent` | type | A link component such as Next.js `Link` (anything that renders an &lt;a> from anchor props). |
| `LoadingStatusProps` | interface |  |
| `LoadingStatus` | function | Screen-reader announcement for a region that is loading (role="status", visually hidden). |
| `LogoSize` | type |  |
| `PageHeroProps` | interface |  |
| `PageHero` | function | Page hero on the alternate surface band: eyebrow, h1, lead, actions and chips, optionally beside an aside (`.hd-page-hero`). |
| `PaletteKey` | type |  |
| `RemoteManifestOptions` | interface |  |
| `SectionHeadProps` | interface |  |
| `SectionHead` | function | A section's heading block: eyebrow, h2 and lead (`.hd-section-head`). |
| `SeeAllLinkProps` | interface |  |
| `SeeAllLink` | function | A standalone "see all" link with an arrow, under or beside a list of cards (`.hd-link .hd-see-all`, 44 px target). |
| `SelectFieldProps` | interface |  |
| `SelectField` | function | Label + native select + help + error (`.hd-select`), wired like TextField. |
| `SkeletonTextProps` | interface |  |
| `SkeletonText` | function | `lines` text-height bars; the last one is shorter, like a paragraph (`.hd-skeleton-text`). |
| `Skeleton` | function | A loading placeholder (`.hd-skeleton`: alt surface, hairline, a calm pulse that stops under reduced motion). |
| `SpinnerProps` | interface |  |
| `Spinner` | function | Announces progress to assistive tech when `label` is set; without it the spinner is decorative (aria-hidden). |
| `Stack` | function |  |
| `TabItem` | interface |  |
| `TabsProps` | interface |  |
| `Tabs` | function | WAI-ARIA tabs (`.hd-tabs` + `.hd-tab-panel`): automatic activation with Left/Right arrows (wrapping), Home and End; one tab stop. |
| `TextAreaFieldProps` | interface |  |
| `TextAreaField` | function | Label + textarea + help + error (`.hd-textarea`), wired like TextField. |
| `TextFieldProps` | interface |  |
| `TextField` | function | Label + input + help + error, wired for assistive tech. |
| `ThemeName` | type |  |
| `ThemeToggleProps` | interface |  |
| `ThemeToggle` | function | Switches &lt;html data-theme> between light and dark. |
| `TrustedKey` | interface | Optional runtime brand updates. |
| `useHexaBrand` | function | Returns the active manifest. |

## `@hexadata/brand/native`

| Export | Kind | Notes |
| --- | --- | --- |
| `HexaNativeIssue` | type |  |
| `HexaNativeProviderProps` | interface |  |
| `HexaNativeProvider` | function |  |
| `HexaNativeTheme` | interface |  |
| `NATIVE_FONTS` | constant | PostScript-style family names. |
| `resolveNativeTheme` | function | Pure helper (also usable outside React): resolve the theme for a manifest + colour scheme. |
| `toNumber` | function | '1.5rem' -> 24, '9999px' -> 9999, '120ms' -> 120, '0' -> 0. |
| `useHexaNativeManifest` | function |  |
| `useHexaNativeTheme` | function | Hook: `const theme = useHexaNativeTheme(useColorScheme() === 'dark' ? 'dark' : 'light')`. |

## `@hexadata/brand/elements`

| Export | Kind | Notes |
| --- | --- | --- |
| `HexaLiveOptions` | interface |  |
| `HexaLogoElement` | class | &lt;hexa-logo form="horizontal\|centered\|icon" tone="primary\|mono" on="auto\|light\|dark" size="sm\|md\|lg\|xl" base="..." alt="HexaData"> Same markup as the React &lt;HexaLogo>; the stylesheet shows the artwork for the active theme. |
| `HexaTaglineElement` | class | &lt;hexa-tagline variant="primary\|secondary"> renders the brand tagline as plain text. |
| `HexaThemeToggleElement` | class | &lt;hexa-theme-toggle label="Dark mode" appearance="text\|icon"> switches &lt;html data-theme> between light and dark. |
| `HexaTooltipElement` | class | &lt;hexa-tooltip text="…"> wraps one focusable child. |
| `defineHexaElements` | function | Idempotent and safe on the server (does nothing without a DOM). |
| `getBrand` | constant |  |
| `onBrandChange` | function |  |
| `startHexaLive` | function | Fetches the signed brand manifest (if any is configured), applies its colours as CSS variables and refreshes the elements. |

## `@hexadata/brand/graphics`

| Export | Kind | Notes |
| --- | --- | --- |
| `BlockDiagramOptions` | interface | Options for `blockDiagram`. |
| `ClearBox` | type | An area left plain, for the logo and its clear space: x, y, width and height in pixels. |
| `DiagramLink` | interface | One link of a block diagram, from the bottom of `from` to the top of `to`. |
| `DiagramNode` | interface | One box of a block diagram, in pixels. |
| `DimensionOptions` | interface | Options for `dimension`. |
| `FaceplateOptions` | interface | Options for `faceplate`. |
| `FieldOptions` | interface | Options for `holeField` and `unitMarks`. |
| `LeaderOptions` | interface | Options for `leader`. |
| `MOTION_CSS` | constant | The stylesheet for every `motion` option. |
| `MOTION` | constant | Motion timings in milliseconds. |
| `PaintMode` | type | `light` and `dark` paint with the brand colours; `current` draws everything in `currentColor` on no ground. |
| `Paint` | interface | The colours a drawing uses, each one a brand role. |
| `PanelUnits` | type | The faceplates drawn: 1U small-drive bays, 2U large-drive bays, 4U a drive row over a vent grille. |
| `RACK` | constant | EIA-310 / IEC 60297 rack dimensions in millimetres. |
| `RackStackOptions` | interface | Options for `rackStack`. |
| `RackWallOptions` | interface | Options for `rackWall`. |
| `ReadoutOptions` | interface | Options for `readout`. |
| `ScaleEdgeOptions` | interface | Options for `scaleEdge`. |
| `ThemeMode` | type |  |
| `UNIT_PX` | constant | Pixels per rack unit on a 1080 px social canvas, and the default unit of the backgrounds. |
| `UnitSpan` | interface | Where one entry of a top-to-bottom list sits in the rack: unit numbers, U1 at the bottom. |
| `animated` | function | A drawing carrying its own motion stylesheet, for use as a standalone animated SVG. |
| `blockDiagram` | function | Boxes joined point to point, for lanes, channels and storage paths. |
| `dimension` | function | A measured line with end ticks, as an SVG group. |
| `faceplate` | function | One generic front panel. |
| `holeField` | function | The rail's three-holes-per-unit rhythm as a background that text can sit on. |
| `leader` | function | A dot on the thing, a line, and its name, as an SVG group. |
| `paint` | function | The paint for a theme. |
| `panelHeight` | function | Panel height in pixels for a panel `width` pixels wide: the slot minus the EIA-310 clearance. |
| `rackStack` | function | Panels on whole rack units, so a scale edge with `unit: unitFor(width)` reads true beside them. |
| `rackWall` | function | Stacked servers drawn large and faint, for covers and section openers, on the dark ground only. |
| `readout` | function | Approved facts as name and value rows in JetBrains Mono, between hairlines. |
| `scaleEdge` | function | One rack rail with its square holes and a tick at every unit boundary. |
| `spanLabel` | function | The label for a dimension drawn over exactly `units` rack units, such as `2U = 88.9 mm`. |
| `unitFor` | function | Pixels per rack unit for a front panel drawn `width` pixels wide. |
| `unitMarks` | function | Small crosses every two rack units: the quietest background, for long copy. |
| `unitRange` | function | `U3` for one unit, `U1–U4` for a span. |
| `unitSpans` | function | Unit numbers for panels listed top to bottom (as `rackStack` takes them); the last entry sits in U1. |

## Tooling

| Import or command | Kind | Notes |
| --- | --- | --- |
| `@hexadata/brand/tailwind` → `createPreset({ extend?, prefix? })` | function | Tailwind v3 preset; `prefix: 'hd'` puts every group under one prefix and pairs each type size with a line height. |
| `@hexadata/brand/tailwind/layers` | Tailwind v3 plugin | The brand CSS in Tailwind's layers, base styles scoped under `:where(.hd-scope)`; `.createLayers({ scope })` for another class. |
| `@hexadata/brand/eslint` | ESLint config | An eslintrc fragment (`rules`); `.flat` is the flat config and `.selectors` the `no-restricted-syntax` entries. |
| `hexadata-brand-check-css <files or folders>` | command | Checks stylesheets for raw colours, off-scale font sizes and line heights, gradients and opacity; `/* hd-allow: reason */` allows a line. Exit 0, 1 or 2. |

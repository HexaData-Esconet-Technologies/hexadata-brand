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
| `CardProps` | interface |  |
| `Card` | function |  |
| `Cluster` | function |  |
| `Container` | function |  |
| `Grid` | function |  |
| `HexaIssue` | type |  |
| `HexaLogoProps` | interface |  |
| `HexaLogo` | function | Renders the on-light and on-dark artwork and lets CSS pick one (no JavaScript, no hydration mismatch). |
| `HexaManifest` | interface | Resolved, fully-populated manifest: what consumers read. |
| `HexaProviderProps` | interface |  |
| `HexaProvider` | function | Client component. |
| `HexaTaglineProps` | interface |  |
| `HexaTagline` | function | Renders a brand tagline as plain text (React-escaped). |
| `LogoSize` | type |  |
| `PaletteKey` | type |  |
| `RemoteManifestOptions` | interface |  |
| `Spinner` | function | Announces progress to assistive tech; `label` is required so it is never silent. |
| `Stack` | function |  |
| `TextFieldProps` | interface |  |
| `TextField` | function | Label + input + help + error, wired for assistive tech. |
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

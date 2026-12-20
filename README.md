<!-- hd:begin hero -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://hexadata-esconet-technologies.github.io/hexadata-brand/v2/readme/hero-dark.svg">
    <img src="https://hexadata-esconet-technologies.github.io/hexadata-brand/v2/readme/hero-light.svg" alt="HexaData servers and workstations. Supercomputing, On-demand. Engineered in India. Built for the World." width="100%">
  </picture>
</p>
<!-- hd:end hero -->

<p align="center">
  <a href="https://hexadata-esconet-technologies.github.io/hexadata-brand/"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="https://hexadata-esconet-technologies.github.io/hexadata-brand/downloads/">Brand Kit PDF</a> &nbsp;·&nbsp;
  <a href="https://hexadata-esconet-technologies.github.io/hexadata-brand/stacks/">Stacks</a> &nbsp;·&nbsp;
  <a href="https://hexadata-esconet-technologies.github.io/hexadata-brand/components/">Components</a> &nbsp;·&nbsp;
  <a href="ARCHITECTURE.md">How it works</a> &nbsp;·&nbsp;
  <a href="docs/README.md">Docs</a> &nbsp;·&nbsp;
  <a href="CHANGELOG.md">Changelog</a> &nbsp;·&nbsp;
  <a href="SECURITY.md">Security</a> &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <a href="https://github.com/HexaData-Esconet-Technologies/hexadata-brand/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/HexaData-Esconet-Technologies/hexadata-brand/ci.yml?branch=main&label=CI&labelColor=121E36&color=046AA7&style=flat-square"></a>
  <a href="https://github.com/HexaData-Esconet-Technologies/hexadata-brand/actions/workflows/pages.yml"><img alt="Pages" src="https://img.shields.io/github/actions/workflow/status/HexaData-Esconet-Technologies/hexadata-brand/pages.yml?branch=main&label=Pages&labelColor=121E36&color=046AA7&style=flat-square"></a>
  <a href="https://github.com/HexaData-Esconet-Technologies/hexadata-brand/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/HexaData-Esconet-Technologies/hexadata-brand?label=release&labelColor=121E36&color=046AA7&style=flat-square"></a>
  <a href="LICENSE"><img alt="Software: Apache-2.0" src="https://img.shields.io/badge/software-Apache--2.0-046AA7?labelColor=121E36&style=flat-square"></a>
  <a href="BRAND-LICENSE.md"><img alt="Brand assets: all rights reserved" src="https://img.shields.io/badge/brand%20assets-all%20rights%20reserved-046AA7?labelColor=121E36&style=flat-square"></a>
  <a href="ACCESSIBILITY.md"><img alt="WCAG 2.2 AA" src="https://img.shields.io/badge/WCAG-2.2%20AA-046AA7?labelColor=121E36&style=flat-square"></a>
  <img alt="Runtime dependencies: 0" src="https://img.shields.io/badge/runtime%20dependencies-0-046AA7?labelColor=121E36&style=flat-square">
  <img alt="Node 20 or newer" src="https://img.shields.io/badge/node-%3E%3D20-046AA7?labelColor=121E36&style=flat-square">
</p>

<!-- hd:begin palette -->
<p align="center">
  <img src="https://hexadata-esconet-technologies.github.io/hexadata-brand/v2/readme/palette.svg" alt="The HexaData palette: cyan #009BB6, deepBlue #046AA7, obsidian #121E36, vividCerulean #01A3E5, midnight #040F49, grey #A3B1C6, white #F8FAFC, crimson #FF3B30, copper #F59E0B, green #10B981" width="100%">
</p>
<!-- hd:end palette -->

<h3 align="center">The official HexaData brand system</h3>

<p align="center">
  Logo, colour, type, foundations and components for web, React, React Native, Flutter, SwiftUI, Android, Python, Office, e-mail and print.<br>
  <b>One source, generated everywhere, updated everywhere.</b>
</p>

> **Status:** <!-- hd:begin status -->v2.3.0 is released ([release notes](https://github.com/HexaData-Esconet-Technologies/hexadata-brand/releases/tag/v2.3.0)).<!-- hd:end status --> npm and PyPI publishing is on hold; install from the GitHub release assets or use the hosted channel.

## Contents

[What you get](#what-you-get) · [Licence](#licence-open-software-protected-brand) · [Install](#install) · [Use](#use) · [Live brand updates](#live-brand-updates-on-by-default-silent-on-failure) · [Website and PDF](#website-brand-kit-pdf-and-local-preview) · [Develop](#develop) · [How it is verified](#how-it-is-verified) · [Documents](#documents)

## What you get

| Output                                                           | For                                                  |
| ---------------------------------------------------------------- | ---------------------------------------------------- |
| CSS variables, base styles and 20+ components (`.hd-*`)          | Any website or framework                             |
| Tailwind v3 preset and v4 theme                                  | Tailwind projects (strict: only brand colours exist) |
| React wrappers, `<hexa-*>` web components                        | React, Next.js, Vue, Svelte, Angular, plain HTML     |
| React Native theme and official static fonts                     | Mobile apps                                          |
| Flutter, SwiftUI, Android (Compose + XML)                        | Native apps                                          |
| Python tokens and chart themes                                   | Reports, dashboards, notebooks                       |
| Adobe colour swatches (`.ase`) and a tracked Adobe Express brand | Photoshop, Illustrator, InDesign, Express            |
| Office themes, e-mail template, print colour sheet               | Documents, campaigns, print                          |
| Hosted channel `/v2/` with a signed manifest                     | Apps that must update without a release              |
| Website, Brand Kit PDF, Figma library, Claude design system      | Reference for people and for Claude                  |

**Design goals:** brand-exact · WCAG-enforced · no third-party requests apart from the live brand update from the brand origin, which you can turn off · no browser storage · no personal data collected · tamper-evident updates · zero runtime dependencies.

## Licence: open software, protected brand

- **The software** (generators, CSS, React, React Native, web components, tests) is **Apache-2.0**. Anyone may use it, including to build a design system for **their own** brand: see [docs/USE-FOR-YOUR-OWN-BRAND.md](docs/USE-FOR-YOUR-OWN-BRAND.md).
- **The HexaData brand assets** (name, logos, taglines, Brand Kit, the HexaData brand pack) are **trademarks and proprietary material of Esconet Technologies Limited**, not open source. Allowed and forbidden uses are in [BRAND-LICENSE.md](BRAND-LICENSE.md).
- **The fonts** (Space Grotesk, Inter Tight, JetBrains Mono, and Noto Sans Devanagari for Devanagari text on the web) are under the SIL Open Font License 1.1.

## Install

<!-- hd:begin install -->

```bash
npm install @hexadata/brand        # only after npm publishing is switched on (not published yet)
npm install https://github.com/HexaData-Esconet-Technologies/hexadata-brand/releases/download/v2.3.0/hexadata-brand-2.3.0.tgz   # current release
```

<!-- hd:end install -->

No package manager? Link the hosted files directly (see [Live brand updates](#live-brand-updates-on-by-default-silent-on-failure)). Other platforms are in the release assets and in [`platforms/`](platforms/README.md).

Peer dependencies are optional: `react` (for `/react`, `/native`), `react-native` (for `/native`), `tailwindcss` (for `/tailwind`).

## Package entry points

<details>
<summary><b>Every entry point</b></summary>

| Import                               | What                                                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------- |
| `@hexadata/brand`                    | Tokens, logo and tagline helpers, manifest types (ESM and CommonJS)                     |
| `@hexadata/brand/react`              | React components and `HexaProvider`                                                     |
| `@hexadata/brand/native`             | React Native theme and provider                                                         |
| `@hexadata/brand/elements`           | `<hexa-*>` web components: call `defineHexaElements()` yourself                         |
| `@hexadata/brand/elements/auto`      | Registers the elements on import and starts the live update unless `data-hd-live="off"` |
| `@hexadata/brand/graphics`           | "Drawn to scale" rack graphics as SVG strings (brand asset licence)                     |
| `@hexadata/brand/tailwind`           | Tailwind v3 preset                                                                      |
| `@hexadata/brand/tailwind/layers`    | Tailwind v3 plugin: the brand CSS inside Tailwind's layers, base styles scoped          |
| `@hexadata/brand/eslint`             | Brand lint rules: an eslintrc fragment, plus `.flat` for flat config                    |
| `@hexadata/brand/tailwind/theme.css` | Tailwind v4 theme                                                                       |
| `@hexadata/brand/css`                | Colour variables and semantic roles                                                     |
| `@hexadata/brand/base.css`           | Base element styles                                                                     |
| `@hexadata/brand/components.css`     | `.hd-*` component styles                                                                |
| `@hexadata/brand/all.css`            | Variables, base and components together                                                 |
| `@hexadata/brand/fonts.css`          | Self-hosted web fonts                                                                   |
| `@hexadata/brand/fonts-fallback.css` | Metric-matched fallback fonts                                                           |
| `@hexadata/brand/logo/*`             | Logo files                                                                              |
| `@hexadata/brand/fonts/ttf/*`        | Static TTF files for native apps                                                        |
| `@hexadata/brand/package.json`       | The package manifest, for tools that read the version                                   |

</details>

## Use

### CSS (any framework): fonts + variables

```css
@import '@hexadata/brand/fonts.css'; /* self-hosted WOFF2, served from YOUR origin */
@import '@hexadata/brand/fonts-fallback.css'; /* metric-matched fallbacks: near-zero layout shift */
@import '@hexadata/brand/css'; /* --hd-* palette, semantic roles, light/dark */
```

Semantic roles (`--hd-bg`, `--hd-fg`, `--hd-bg-alt`, `--hd-fg-muted`, `--hd-accent`, `--hd-border-strong`, …) follow `prefers-color-scheme`
and can be forced with `<html data-theme="light|dark">`. **Style with roles, not raw palette**: the roles are the contrast-checked pairings.

### Ready-made styles and components (any framework)

```css
@import '@hexadata/brand/fonts.css';
@import '@hexadata/brand/all.css'; /* tokens + base + components in cascade layers hd-base / hd-components / hd-utilities */
```

```html
<button class="hd-btn">Get started</button>
<div class="hd-alert hd-alert--success" role="status">Saved.</div>
```

Surfaces (since 2.2.0; [docs/WEBSITE-SURFACES-PROPOSAL.md](docs/WEBSITE-SURFACES-PROPOSAL.md)): `<section class="hd-surface-alt hd-band">` is a deep-blue band in light mode and the midnight alternate surface in dark, `.hd-band-cta` a closing call to action (deep blue / vivid cerulean), `.hd-plate` frames pictures that come on a white background, `.hd-table-scroll` adds a scroll cue to a wide table. Hindi and Marathi (`<html lang="hi">`): `fonts.css` draws Devanagari with the bundled Noto Sans Devanagari at 110%, headings are set at 500 and the eyebrow and badge drop their tracking and capitals.

Use `base.css` / `components.css` separately if you prefer. Spacing, radius, elevation, motion and the type scale were approved by the brand owner on 2026-11-15 ([docs/FOUNDATIONS-PROPOSAL.md](docs/FOUNDATIONS-PROPOSAL.md)).

### Logo

```tsx
import { HexaLogo } from '@hexadata/brand/react';
<HexaLogo />                          {/* horizontal, follows light/dark automatically */}
<HexaLogo form="icon" size="lg" />    {/* also: form="centered", tone="mono", on="dark" */}
```

```html
<script src="https://hexadata-esconet-technologies.github.io/hexadata-brand/v2/js/hexadata.js"></script>
<hexa-logo form="horizontal"></hexa-logo>
```

By default the images come from the **evergreen hosted channel** (`/v2/logo/`), so a logo change reaches every app without a release. To serve them from your own origin (strict `img-src` CSP, offline), copy `node_modules/@hexadata/brand/dist/logo` into your public folder and pass `base="/brand/logo"`. Files are also importable as `@hexadata/brand/logo/<name>.png`. The Brand Kit only supplies **raster** logos (500 px wordmarks, 4096 px icons) and mono artwork for dark surfaces; mono on a light surface falls back to full colour.

### React / Next.js (App Router safe)

```tsx
import { HexaProvider, HexaTagline } from '@hexadata/brand/react';

export default function Layout({ children }) {
  return <HexaProvider>{children}</HexaProvider>; // no network, baked-in brand
}
<HexaTagline variant="secondary" className="text-hd-fg" />;
```

The `react` entry ships with `"use client"` as its first statement (verified in CI).

UI primitives (thin wrappers over the `.hd-*` classes in `components.css`; no framework imports, so links, labels and translated text are props):

```tsx
import { SectionHead, LinkCard, CardCta, SeeAllLink, PageHero, CtaBand, Tabs, Dialog, Icon } from '@hexadata/brand/react';
<LinkCard href="/ai" as={Link}><h3>AI training</h3><CardCta>Explore</CardCta></LinkCard> {/* as: any router link component */}
<ThemeToggle appearance="icon" label={t('theme')} onThemeChange={(theme) => remember(theme)} /> {/* the package stores nothing */}
```

Also `Skeleton`, `SkeletonText`, `LoadingStatus`, `TextAreaField`, `SelectField` and the `ICON_NAMES` glyph set. See [docs/API.md](docs/API.md) and the Components page of the website.

### Tailwind

**v4** (`app.css`):

```css
@import 'tailwindcss';
@import '@hexadata/brand/css';
@import '@hexadata/brand/tailwind/theme.css'; /* strict: only brand colours exist; bg-hd-cyan/50 works */
```

**v3** (`tailwind.config.js`):

```js
module.exports = { presets: [require('@hexadata/brand/tailwind')] }; // strict (replaces the palette)
// or: presets: [require('@hexadata/brand/tailwind').createPreset({ extend: true })] // keeps Tailwind defaults
// or, beside an existing design: createPreset({ prefix: 'hd' }) // bg-hd-bg, font-hd-display, text-hd-lg, rounded-hd-md, shadow-hd-2 only
```

With Preflight (or another unlayered reset), add `plugins: [require('@hexadata/brand/tailwind/layers')]`: it puts the brand components and utilities into Tailwind's own layers so they are not beaten by the reset, and the base styles under `:where(.hd-scope)` (`createLayers({ scope })` for another class). No dependencies; Tailwind v4 does not need it.

Utilities: `bg-hd-bg text-hd-fg border-hd-border-strong bg-hd-cyan/50 font-display font-body font-mono`.

### Lint and check (ESLint, stylesheets)

```js
// eslint.config.js (flat)
import brand from '@hexadata/brand/eslint';
export default [...brand.flat];
// .eslintrc.js: extends: [require.resolve('@hexadata/brand/eslint')]
// your own no-restricted-syntax replaces this one: spread brand.selectors into it
```

The rules catch raw hex, `rgb()` and `hsl()` colours, Tailwind palette classes and Tailwind's default type, radius and shadow scale in strings: they fit a Tailwind set-up with `createPreset({ prefix: 'hd' })`.

Stylesheets: `npx hexadata-brand-check-css src/styles` checks `.css` files (folders are searched, `node_modules` and `dist` skipped) for raw colours (hex, `rgb()`/`hsl()` not built on a `--hd-*-rgb` variable, named `black`/`white`), font sizes below or off the type scale, line heights other than the tokens (and 0 or 1), gradients and opacity tints. Allow one line with `/* hd-allow: reason */` on it or on the line above. Exit code 0 clean, 1 problems, 2 usage error. No dependencies, no network. Do not point it at the token file (`@hexadata/brand/css`), which defines the colours.

### React Native

```tsx
import { HexaNativeProvider, useHexaNativeTheme } from '@hexadata/brand/native';
const theme = useHexaNativeTheme(useColorScheme() === 'dark' ? 'dark' : 'light');
// theme.colors.bg, theme.colors.fg, theme.fonts.display.bold, theme.taglines.primary
```

**Fonts:** the official static TTFs ship in the package at `@hexadata/brand/fonts/ttf/*.ttf` (`SpaceGrotesk-Regular|Medium|SemiBold|Bold`, `InterTight-…`, `JetBrainsMono-…`), already named per `NATIVE_FONTS` (checked by a test against each file's PostScript name). Copy them into your app's font folder (Expo: `expo-font`; bare RN: `react-native.config.js` assets). React Native does not handle variable fonts well, so static files are used. Nothing is downloaded at runtime.

## Live brand updates (on by default, silent on failure)

Change the logo, a colour or a tagline in this repository and every app updates **without a release or any developer action**. Two mechanisms, both automatic:

1. **Build-time:** the package is semver. Apps on `^2` get brand updates (new artwork, colours, taglines) as minor/patch releases; enable Renovate or Dependabot in your app to open them for you. Names never change inside a major version, so nothing breaks.
2. **Runtime, no redeploy:** `HexaProvider` and the `<hexa-*>` elements render the baked-in brand first, then fetch a **signed manifest** from the evergreen hosted channel (`<origin>/v2/manifest.json`) and apply it. Logo URLs carry a content hash, so a new logo shows up immediately despite caches.

```tsx
<HexaProvider>…</HexaProvider>                 {/* live: on */}
<HexaProvider live={false}>…</HexaProvider>    {/* zero network requests: strict CSP / offline / air-gapped */}
```

```html
<script src="https://hexadata-esconet-technologies.github.io/hexadata-brand/v2/js/hexadata.js"></script>
<!-- live: on -->
<script src="https://hexadata-esconet-technologies.github.io/hexadata-brand/v2/js/hexadata.js" data-hd-live="off"></script>
<!-- live: off -->
```

**What protects you** (the manifest data only): Ed25519 signature checked against keys embedded in the package (`brand/keys.json`; unsigned/tampered → rejected) · https only · no cookies/credentials/referrer/custom headers · 16 KB cap · 5 s timeout · anti-rollback (`revision`) · expiry · **contrast guard** (an update that would break any allowed colour pairing is rejected) · nothing written to storage · **any failure keeps the baked-in brand**. With no keys embedded (the state until the brand owner provisions a signing key) no request is made at all.

Your own manifest instead of the brand channel: `<HexaProvider remote={{ url, keys }}>` (always wins over `live`). React Native has no WebCrypto Ed25519: live updates are off there unless you pass `remote` with a `verify` function.

**What the signature does not cover:** the hosted JavaScript, CSS, fonts and images. Anything loaded from `/v2/` changes whenever `main` changes. For production pages, pin a released version and add the hash from its `integrity.json`:

<!-- hd:begin pinned -->

```html
<script
  src="https://hexadata-esconet-technologies.github.io/hexadata-brand/2.3.0/js/hexadata.js"
  integrity="sha384-…the value of js/hexadata.js in /2.3.0/integrity.json"
  crossorigin="anonymous"
></script>
```

<!-- hd:end pinned -->

### The hosted channel

Built by `npm run build:channel` and deployed to GitHub Pages (your own domain is planned; only `brand/content.json` `origin` would change):

<details>
<summary><b>Hosted paths</b></summary>

| Path                                                                                                     | What                                                                                                                     |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `/v2/`                                                                                                   | **Evergreen**: follows `main`; no integrity guarantee. Use it only if updates without a release matter more than pinning |
| `/<version>/`                                                                                            | **Released** copy, served from that release's channel archive; pin it and use the SRI hashes in `integrity.json`         |
| `css/{all,hexadata,base,components,fonts,fonts-fallback}.css`, `js/hexadata.js`, `logo/*`, `fonts/ttf/*` | Assets (`css/fonts/*.woff2` are referenced by `css/fonts.css`)                                                           |
| `LICENSE`, `NOTICE`, `BRAND-LICENSE.md`, `licenses/*`                                                    | The terms that travel with the files                                                                                     |
| `tokens.json`, `manifest.json`, `integrity.json`, `version.json`                                         | Resolved tokens for tooling, the signed manifest, SRI hashes, build info                                                 |

</details>

### Content-Security-Policy

Nothing here needs `unsafe-inline`, `unsafe-eval` or inline scripts. Self-hosted everything:

```
default-src 'self'; font-src 'self'; style-src 'self'; script-src 'self'; img-src 'self'
```

To use the hosted channel add `connect-src https://hexadata-esconet-technologies.github.io; img-src 'self' https://hexadata-esconet-technologies.github.io/hexadata-brand/`. If you also load files from it, scope `script-src`, `style-src` and `font-src` to the path <!-- hd:begin csp -->(`https://hexadata-esconet-technologies.github.io/hexadata-brand/2.3.0/`)<!-- hd:end csp -->, never to the whole origin.

### Operating keys and manifests

```bash
npm run build
npm run manifest -- keygen <new-kid> ./brand-signing.jwk     # prints {kid, publicKey}; add the public key to brand/keys.json, release
HEXA_SIGNING_JWK="$(cat brand-signing.jwk)" npm run build:channel -- --require-signed   # sign + assemble the channel
npm run manifest -- verify channel-out/v2/manifest.json 2026-12 <public-key>
```

The production key is a protected CI secret (environment `signing`) with an offline backup; never commit it. Rotation and compromise response: [SECURITY.md](SECURITY.md).

## Website, Brand Kit PDF and local preview

```bash
npm run build && npm run build:fonts && npm run build:logos
npm run build:channel                 # the hosted /v2/ + /<version>/ files (signed when HEXA_SIGNING_JWK is set)
npm run build:pdf                     # brand/kit/HexaData-Brand-Kit-v2.3.pdf, rendered from the site (commit it)
npm run build:site -- --base /        # site-out/ for local preview
npm run preview                       # http://127.0.0.1:4173/
npm run test:site                     # axe (light+dark), links, console, phone width
```

The site deploys to GitHub Pages on every push to `main` (Settings > Pages > Source: GitHub Actions). `npm run pdf:check` (CI) fails if the brand changed but the committed PDF did not.

## Develop

```bash
npm ci --ignore-scripts # Node 22 or newer to develop; the published package runs on Node 20+
npm run generate       # brand/ -> TS, CSS, Tailwind v3/v4, docs/contrast-matrix.md
npm test               # unit tests (node:test via tsx)
npm run build && npm run build:fonts
npm run test:dist && npm run test:e2e   # built output + real Chromium (strict CSP, no 3rd-party, no storage)
npm run docs:check     # docs index, kit versions, citation, legal review date
npm run verify:release # exports, banned APIs/URLs, tarball whitelist, consumer types, publint, attw
```

**Changing the brand = edit `brand/` + the golden snapshot `test/golden/brand.golden.json` (`UPDATE_GOLDEN=1 npm test`), run `npm run generate`.** CI fails if any
allowed pairing drops below its WCAG minimum or if generated files drift.

## Documents

[ARCHITECTURE.md](ARCHITECTURE.md) (how the repository works) · [ACCESSIBILITY.md](ACCESSIBILITY.md) · [PRIVACY.md](PRIVACY.md) · [SECURITY.md](SECURITY.md) · [docs/COMPLIANCE.md](docs/COMPLIANCE.md) ·
[docs/API.md](docs/API.md) (every export and element) · [docs/contrast-matrix.md](docs/contrast-matrix.md) · [docs/AMENDMENT-REQUEST.md](docs/AMENDMENT-REQUEST.md) · [CHANGELOG.md](CHANGELOG.md)

## How it is verified

Every push runs (see [`.github/workflows`](.github/workflows)):

- Generated files match `brand/` (`generate:check`), TypeScript strict, ESLint, Prettier, unit, golden and public-API contract tests.
- Built output also loads on Node 20. On Node 22 and 24: dist tests, consumer type-checks (ESM and CJS), `publint`, `attw`, tarball whitelist and size, zero runtime dependencies, `npm audit`.
- Real Chromium: strict CSP, no third-party requests, nothing stored, signed update applied, forged update ignored, computed contrast of every component in light and dark.
- Pull requests that change what ships need a changelog entry; every export, script, workflow and platform folder must be documented.
- The website: axe WCAG 2.2 AA in light and dark on every page, links, console errors, phone width.
- The Brand Kit PDF, the Figma library, the Adobe Express brand and the Claude design system must match the current brand fingerprint.
- Python, Flutter, SwiftUI and Android packages are compiled with their real toolchains.

<details>
<summary><b>Every workflow</b></summary>

| Workflow                                                           | When                        | What                                                         |
| ------------------------------------------------------------------ | --------------------------- | ------------------------------------------------------------ |
| [`ci.yml`](.github/workflows/ci.yml)                               | push to main, PR, weekly    | Generated files, types, lint, tests, package, browser checks |
| [`platforms.yml`](.github/workflows/platforms.yml)                 | pull request, push to main  | Python, Flutter, Swift and Android builds                    |
| [`codeql.yml`](.github/workflows/codeql.yml)                       | push, pull request, weekly  | Code scanning                                                |
| [`dependency-review.yml`](.github/workflows/dependency-review.yml) | pull request                | Blocks new dependencies with high-severity advisories        |
| [`scorecard.yml`](.github/workflows/scorecard.yml)                 | push, weekly                | OpenSSF Scorecard                                            |
| [`pages.yml`](.github/workflows/pages.yml)                         | push to `main`, monthly     | Builds, signs and deploys the website and hosted channel     |
| [`release.yml`](.github/workflows/release.yml)                     | `v*` tag                    | Verifies, signs, attests and publishes a release             |
| [`notify-website.yml`](.github/workflows/notify-website.yml)       | after a release, or by hand | Tells the HexaData website to open its brand update PR       |

</details>

---

<div align="center">

<sub>HexaData, the HexaData logo and the HexaData taglines are trademarks of Esconet Technologies Limited. Use of the name, logos and taglines is governed by [BRAND-LICENSE.md](BRAND-LICENSE.md). Software licensed under [Apache-2.0](LICENSE). Brand and permission questions: marketing@hexadata.in.</sub>

</div>

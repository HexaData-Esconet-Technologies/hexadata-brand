# Scripts

Build, generation and release tools. Run them through the npm scripts in `package.json` where one exists. `test/docs.test.ts` fails when a file here is not listed.

## Generation

| File                               | What it does                                                      |
| ---------------------------------- | ----------------------------------------------------------------- |
| `generate.ts`                      | Generates every derived file from `brand/`                        |
| `generate/model.ts`                | Reads `brand/` into one flat model                                |
| `generate/types.ts`                | Types of that model                                               |
| `generate/validate.ts`             | Refuses to generate from an inconsistent source                   |
| `generate/lib.ts`                  | Naming and number helpers for emitters                            |
| `generate/api-docs.ts`             | `docs/API.md` from the package entry points                       |
| `generate/licenses.ts`             | `LICENSES/` from the licence texts                                |
| `generate/emitters/core-tokens.ts` | Token modules of the core package                                 |
| `generate/emitters/css.ts`         | CSS variables                                                     |
| `generate/emitters/readme.ts`      | Release and brand facts inside README.md                          |
| `generate/emitters/tailwind-v3.ts` | Tailwind v3 preset                                                |
| `generate/emitters/tailwind-v4.ts` | Tailwind v4 theme                                                 |
| `generate/emitters/docs.ts`        | `docs/contrast-matrix.md`                                         |
| `generate/emitters/logo.ts`        | Logo variants and the hosted-channel origin                       |
| `generate/emitters/trust.ts`       | Trusted public keys of the signed manifest                        |
| `generate/emitters/platforms.ts`   | Python, Flutter, Swift, Android, Office, e-mail and print outputs |
| `generate/emitters/figma.ts`       | Figma sync payload                                                |
| `generate/emitters/adobe.ts`       | Adobe sync payload                                                |

## Build and publish

| File                  | What it does                                                              |
| --------------------- | ------------------------------------------------------------------------- |
| `build.mjs`           | Builds the package (ESM, CommonJS, types, assets)                         |
| `build-fonts.mjs`     | Self-hosted web fonts and their licences                                  |
| `build-logos.mjs`     | Published logo files from the masters                                     |
| `build-motion.mjs`    | MP4 of the proposed motions (`npm run build:motion`, after `build:logos`) |
| `build-platforms.mjs` | Stages the platform packages                                              |
| `build-channel.mjs`   | Assembles the hosted channel                                              |
| `sign-channel.mjs`    | Signs the assembled channel without the build toolchain                   |
| `restore-pinned.mjs`  | Restores released version folders from release archives                   |
| `build-pdf.mjs`       | Brand Kit PDF from the website's print route                              |
| `build-claude-ds.mjs` | Claude Design System content                                              |
| `serve.mjs`           | Local preview server                                                      |

## Checks

| File                  | What it does                                          |
| --------------------- | ----------------------------------------------------- |
| `verify-package.mjs`  | Release gate for the npm package                      |
| `check-types.mjs`     | Type-checks the package as a consumer would           |
| `check-version.mjs`   | Enforces MAJOR.VISUAL.CHORE                           |
| `check-changelog.mjs` | Requires a changelog entry on pull requests           |
| `check-docs.d.mts`    | Its types                                             |
| `check-docs.mjs`      | Docs index, kit versions, citation, legal review date |
| `check-links.mjs`     | External documentation links (needs the network)      |
| `check-expiry.mjs`    | Live manifest and security.txt expiry (network)       |

## Tools and recorded state

| File                  | What it does                                          |
| --------------------- | ----------------------------------------------------- |
| `logo-tool.mjs`       | Measures and checks the logo masters                  |
| `font-tool.mjs`       | Measures and checks the supplied fonts                |
| `manifest-tool.mjs`   | Key generation, signing and verification of manifests |
| `figma-state.mjs`     | Records and checks the Figma sync                     |
| `adobe-state.mjs`     | Records and checks the Adobe Express update           |
| `claude-ds-state.mjs` | Records and checks the Claude Design System publish   |

## Shared helpers (`lib/`)

| File                    | What it does                                   |
| ----------------------- | ---------------------------------------------- |
| `lib/sign.mjs`          | Ed25519 signing                                |
| `lib/static-server.mjs` | Static file server for preview and the PDF     |
| `lib/fonts.mjs`         | Font pipeline helpers                          |
| `lib/ttf.mjs`           | TrueType name reader                           |
| `lib/token-hash.mjs`    | Fingerprint of the visual brand                |
| `lib/ase.mjs`           | Adobe swatch file writer                       |
| `lib/readme-art.mjs`    | README hero and palette images for the channel |
| `lib/ase.d.mts`         | Its types                                      |
| `lib/changelog.mjs`     | The changelog rule                             |
| `lib/changelog.d.mts`   | Its types                                      |

## Flags and environment variables

| Script                | Flags                                                        |
| --------------------- | ------------------------------------------------------------ |
| `build-channel.mjs`   | `--out`, `--key`, `--expires-days`, `--require-signed`       |
| `sign-channel.mjs`    | `--dir`, `--key`, `--keys`, `--require-signed`               |
| `restore-pinned.mjs`  | `--out`, `--dir`, `--zips`, `--pattern`, `--limit`, `--json` |
| `build-pdf.mjs`       | `--base`, `--out`, `--check`                                 |
| `build-claude-ds.mjs` | `--out`, `--hash`                                            |
| `claude-ds-state.mjs` | `--hash`                                                     |
| `check-changelog.mjs` | `--base`                                                     |
| `check-version.mjs`   | `--list`                                                     |
| `verify-package.mjs`  | `--strict`                                                   |
| `build.mjs`           | `--tsconfig` (default `tsconfig.build.json`)                 |
| `check-expiry.mjs`    | `--days` (default 60)                                        |

| Name                     | Where                               | Meaning                                                                        |
| ------------------------ | ----------------------------------- | ------------------------------------------------------------------------------ |
| `HEXA_SIGNING_JWK`       | secret of the `signing` environment | Private signing key; read only by the signing scripts                          |
| `WEBSITE_DISPATCH_TOKEN` | repository secret                   | Token that lets `notify-website.yml` tell the HexaData website about a release |
| `PUBLISH_NPM`            | repository variable                 | `true` switches the npm job on (environment `release`)                         |
| `PUBLISH_PYPI`           | repository variable                 | `true` switches the PyPI job on (environment `pypi`)                           |
| `GH_TOKEN`               | Pages workflow                      | Lets `restore-pinned.mjs` download release archives                            |
| `BASE_REF`               | CI                                  | Base branch for the changelog check                                            |
| `PR_AUTHOR`              | CI                                  | Pull request author for the changelog check                                    |
| `PLAYWRIGHT_MODULE`      | local, optional                     | Alternative Playwright module for the browser tests                            |
| `HEXA_ALLOW_PROTECTED`   | local, owner request only           | Lets the guard hook accept one edit of a protected file                        |
| `CLAUDE_PROJECT_DIR`     | set by Claude Code                  | Project root used by the guard hook                                            |
| `UPDATE_GOLDEN`          | local, brand owner changes          | `1` rewrites the golden brand snapshot                                         |
| `UPDATE_CONTRACT`        | local                               | `1` rewrites the public-API snapshot                                           |
| `FLUTTER_VERSION`        | Platforms workflow                  | Pinned Flutter tag                                                             |
| `FLUTTER_COMMIT`         | Platforms workflow                  | Commit that tag must resolve to                                                |

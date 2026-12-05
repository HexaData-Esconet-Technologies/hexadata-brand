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
| `generate/emitters/core-tokens.ts` | Token modules of the core package                                 |
| `generate/emitters/css.ts`         | CSS variables                                                     |
| `generate/emitters/tailwind-v3.ts` | Tailwind v3 preset                                                |
| `generate/emitters/tailwind-v4.ts` | Tailwind v4 theme                                                 |
| `generate/emitters/docs.ts`        | `docs/contrast-matrix.md`                                         |
| `generate/emitters/logo.ts`        | Logo variants and the hosted-channel origin                       |
| `generate/emitters/trust.ts`       | Trusted public keys of the signed manifest                        |
| `generate/emitters/platforms.ts`   | Python, Flutter, Swift, Android, Office, e-mail and print outputs |
| `generate/emitters/figma.ts`       | Figma sync payload                                                |
| `generate/emitters/adobe.ts`       | Adobe sync payload                                                |

## Build and publish

| File                  | What it does                                            |
| --------------------- | ------------------------------------------------------- |
| `build.mjs`           | Builds the package (ESM, CommonJS, types, assets)       |
| `build-fonts.mjs`     | Self-hosted web fonts and their licences                |
| `build-logos.mjs`     | Published logo files from the masters                   |
| `build-platforms.mjs` | Stages the platform packages                            |
| `build-channel.mjs`   | Assembles the hosted channel                            |
| `sign-channel.mjs`    | Signs the assembled channel without the build toolchain |
| `restore-pinned.mjs`  | Restores released version folders from release archives |
| `build-pdf.mjs`       | Brand Kit PDF from the website's print route            |
| `build-claude-ds.mjs` | Claude Design System content                            |
| `serve.mjs`           | Local preview server                                    |

## Checks

| File                  | What it does                                     |
| --------------------- | ------------------------------------------------ |
| `verify-package.mjs`  | Release gate for the npm package                 |
| `check-types.mjs`     | Type-checks the package as a consumer would      |
| `check-version.mjs`   | Enforces MAJOR.VISUAL.CHORE                      |
| `check-changelog.mjs` | Requires a changelog entry on pull requests      |
| `check-links.mjs`     | External documentation links (needs the network) |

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

| File                    | What it does                               |
| ----------------------- | ------------------------------------------ |
| `lib/sign.mjs`          | Ed25519 signing                            |
| `lib/static-server.mjs` | Static file server for preview and the PDF |
| `lib/fonts.mjs`         | Font pipeline helpers                      |
| `lib/ttf.mjs`           | TrueType name reader                       |
| `lib/token-hash.mjs`    | Fingerprint of the visual brand            |
| `lib/ase.mjs`           | Adobe swatch file writer                   |
| `lib/ase.d.mts`         | Its types                                  |
| `lib/changelog.mjs`     | The changelog rule                         |
| `lib/changelog.d.mts`   | Its types                                  |

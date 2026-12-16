# Tests

`npm test` runs the unit tests and needs no build. The `dist`, `e2e` and `site` suites need `build`, `build:fonts` and `build:logos`.

| File                                                                            | Guards                                                    |
| ------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `tokens.test.ts`, `contrast.test.ts`                                            | Token values and contrast gates                           |
| `golden.test.ts`, `golden/`                                                     | Brand values change only together with the snapshot       |
| `contract.test.ts`, `contract/`                                                 | Public names only grow within a major version             |
| `css-rules.test.ts`, `tailwind.test.ts`                                         | Generated CSS and Tailwind outputs                        |
| `react.test.tsx`, `elements.test.ts`, `interop.test.ts`, `fonts-native.test.ts` | React, web component, module and native behaviour         |
| `schema.test.ts`, `remote.test.ts`, `live.test.ts`                              | The signed live manifest                                  |
| `logo.test.ts`, `fonts.test.ts`                                                 | Masters match their recorded fingerprints                 |
| `platforms.test.ts`, `adobe.test.ts`                                            | Platform and Adobe outputs                                |
| `graphics.test.ts`, `eslint-config.test.ts`, `check-css.test.ts`                | Graphics, the ESLint config and the CSS check             |
| `licensing.test.ts`                                                             | The software and brand licence split                      |
| `docs.test.ts`, `drift.test.ts`, `changelog.test.ts`                            | Documentation stays true                                  |
| `guard.test.ts`                                                                 | The agent guard hook                                      |
| `workflows.test.ts`                                                             | Actions are pinned to commit SHAs                         |
| `dist.test.mjs`, `channel.dist.test.mjs`                                        | Built package, channel and platform packages              |
| `e2e/`, `site.e2e.mjs`                                                          | Real browser: strict CSP, privacy, accessibility, website |

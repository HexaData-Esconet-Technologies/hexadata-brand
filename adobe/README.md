# Adobe Express brand: "HexaData"

The Express brand <https://express.adobe.com/brands/urn:aaid:sc:AP:f995edc6-c7e3-435b-9dc5-b5bf5b7294f6> (private to the owner; also in `STATE.json`) lets Express designs use the official colours, fonts and logos. `adobe/sync-payload.json` is **generated** from `brand/` (never edit it) and `STATE.json` records the payload the Express brand was last updated to.

## What the brand holds

| Section | Content                                                                                                                                             |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colors  | One palette with the ten brand colours                                                                                                              |
| Logos   | The eight official PNG logos (`brand/logo/source`)                                                                                                  |
| Fonts   | Space Grotesk, Inter Tight and JetBrains Mono, weights 400, 500, 600 and 700. Roles: Header = Space Grotesk Bold, Body = Inter Tight Custom Regular |
| About   | Owner, taglines, type and colour rules, source of truth (Brand Kit and brand revision, no package version)                                          |

**Express workaround:** Express rejects the official static Inter Tight Regular as a duplicate of the variable Adobe Fonts entry, so its 400 weight is a custom static file with the family name "Inter Tight Custom". Use the official Inter Tight everywhere else. Remove the workaround when Express accepts the official file.

## Updating after a brand change

1. Edit `brand/`, then `npm run generate` (rewrites `adobe/sync-payload.json`).
2. Update the Express brand to match the payload. The Adobe connector cannot edit brands: do it in Express (by hand, or ask Claude with the signed-in browser).
3. `npm run adobe:record` and commit `STATE.json`.

CI runs `npm run adobe:check` and fails when the brand changed but the recorded update did not. It cannot see edits made by hand in Express.

## Photoshop, Illustrator, InDesign

`npm run build:platforms` writes `dist/platforms/adobe/HexaData.ase`; releases attach it as `hexadata-brand-adobe-<tag>.zip`.

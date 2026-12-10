# HexaData Brand Assets Licence and Trademark Policy

**Who this is from:** Esconet Technologies Limited, owner of the HexaData brand.

## The HexaData Brand Assets

These are not open: all rights are reserved by Esconet Technologies Limited, except as stated in this policy.

- The names **HexaData** and "HexaData servers and workstations", and the HexaData logo in every form (icon, centred, horizontal; full colour, white, mono).
- The taglines "Supercomputing, On-demand." and "Engineered in India. Built for the World."
- The Brand Kit documents.
- The HexaData **graphic elements**: the "drawn to scale" designs (rack scale edge, front-panel drawings, hole field, unit marks and rack wall backgrounds, dimension and leader marks, specification readout, block diagram style) and the code that draws them. The rack standard they follow (EIA-310) is not claimed.
- The HexaData **brand pack**: the specific colour palette, semantic roles and type selection, as the identity of HexaData.

## What you may do without asking

You may use the logos and names **unmodified**, for these purposes only, and only in the way the Brand Kit describes (right size, right colour variant for the background, legible, clear space around it):

1. **Co-branding** with HexaData next to your own logo.
2. **Sponsor** acknowledgements where HexaData is actually a sponsor.
3. **"Logo garden"** displays that list HexaData among other companies you genuinely work with.
4. **Educational or research** applications that actually use HexaData technologies and products.
5. **Factual references** to HexaData in plain text (for example "runs on HexaData servers"), without the logo.
6. Any other use that Esconet Technologies Limited has **approved in writing**.

## What you may not do without written permission

- Modify, recolour, redraw, stretch, rotate, outline, animate or add effects to a logo (use the mono variant for one-colour needs).
- Use the names, logos or taglines in **your own** company, product, service, app, domain, software package or social-media account names.
- Suggest that HexaData **endorses, certifies, sponsors, partners with, or is the source of** you or your product.
- Ship the HexaData brand pack (palette, type selection, logos, taglines) as **your** brand identity, or build a look-alike of HexaData's identity that could confuse people about who you are.
- Register or use confusingly similar trademarks, domains or handles.

## Questions, permission requests, reports of misuse

Send them to the HexaData Marketing owner at **marketing@hexadata.in**, the only official contact for the HexaData brand. Esconet Technologies Limited may ask you to stop or correct any use that breaches this policy.

## Terms

- **Limited permission.** Any permission in or under this policy is non-exclusive, non-transferable and royalty-free unless agreed otherwise in writing. Esconet Technologies Limited may withdraw it by notice, and the use must then stop within a reasonable time. This does not limit uses permitted by law, or rights under the licences that cover the software and the fonts.
- **No warranty.** The Brand Assets are provided "as is", without warranty of any kind, express or implied, including title, non-infringement and fitness for a particular purpose.
- **Liability.** To the extent the law allows, Esconet Technologies Limited is not liable for any loss or damage arising from use of the Brand Assets.
- **Reserved rights.** All rights not expressly granted are reserved. Goodwill arising from use of the names, logos and taglines belongs to Esconet Technologies Limited.
- **In writing.** "Written permission", "written approval" and "in writing" mean an e-mail sent from marketing@hexadata.in or a document signed by an authorised signatory of Esconet Technologies Limited.
- **Changes.** Esconet Technologies Limited may update this policy. The current version published by Esconet Technologies Limited applies, and where it differs from usage statements in a Brand Kit, this policy applies.
- **Severability.** If any term cannot be enforced, the rest of the policy is not affected.
- **Governing law.** This policy is governed by the laws of India. The courts at New Delhi have non-exclusive jurisdiction.

Version 1.2 of this policy, last updated 2026-12-11.

<!-- public-end -->

## About this repository (not part of the public policy page)

**Status:** this policy is derived from the usage rules in _HexaData Brand Kit v1.0_.

This repository is **two things with two licences**:

|                                                                                                                                                | Licence                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **The software**: generators, build scripts, CSS/React/React Native/web-component source, tests, docs, workflows (everything not listed below) | **Apache License 2.0** ([LICENSE](LICENSE)). Use it for anything, including your own brand.                                                    |
| **The HexaData Brand Assets** (listed below)                                                                                                   | **Not open source.** All rights reserved by Esconet Technologies Limited, except as stated here.                                               |
| **The fonts** (Space Grotesk, Inter Tight, JetBrains Mono in `brand/fonts`, `dist/fonts`, `dist/css/fonts`)                                    | Their own **SIL Open Font License 1.1** (see `brand/fonts/licenses/` and `dist/licenses/`). Free to use, unmodified or modified under the OFL. |

Nothing in the Apache License grants any right to HexaData's trade names, trademarks or service marks (Apache-2.0 section 6).

### Where the Brand Assets live

| Asset                                                                                                                                                      | Where it lives                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| The names **HexaData** and "HexaData servers and workstations", and the HexaData logo in every form (icon, centered, horizontal; full colour, white, mono) | `brand/logo/**`, `dist/logo/**` (favicons, app icons, social card), `@hexadata/brand/logo/*`                                                    |
| The taglines "Supercomputing, On-demand." and "Engineered in India. Built for the World."                                                                  | `brand/content.json`, generated outputs                                                                                                         |
| The Brand Kit documents                                                                                                                                    | `brand/kit/**`, any generated Brand Kit PDF                                                                                                     |
| The HexaData **brand pack**: the specific colour palette, semantic roles and type selection, as the identity of HexaData                                   | `brand/tokens/**`, `brand/contrast.json`, `brand/content.json`, and the files generated from them in the **official** `@hexadata/brand` package |
| The HexaData **graphic elements**                                                                                                                          | `src/graphics/**`, and anything drawn with it                                                                                                   |

Apps, sites and documents **built by or for HexaData / Esconet** use the official package under their internal authority.

### Additional terms for the repository and packages

- Do not use the names, logos or taglines in **your own** package (for example the `@hexadata` npm scope, `hexadata-*` PyPI names) or repository names, and do not present a fork as the official HexaData package.

### Using this repository for your own brand

The software is designed to be reused: the whole identity lives in `brand/`, and everything else is generated from it. To build **your own** brand system, fork or copy the repository under Apache-2.0 (give a fork its own repository name before publishing it as your brand) and follow [docs/USE-FOR-YOUR-OWN-BRAND.md](docs/USE-FOR-YOUR-OWN-BRAND.md): replace the contents of `brand/` with your own, remove the HexaData Brand Assets above, and rename the packages. Do **not** keep HexaData's names, logos, taglines or brand pack in your fork.

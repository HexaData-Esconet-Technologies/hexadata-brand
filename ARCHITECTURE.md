# How this repository works

One idea: **the brand is defined once, in `brand/`, and everything else is made from it.** Change a colour there and it reaches the website, the apps, the slides and the PDF, without anyone copying a hex code.

```mermaid
flowchart TD
    subgraph source["1. Source of truth: brand/"]
        tokens["Tokens<br>colour, type, space, radius, shadow"]
        rules["Contrast rules<br>names and taglines"]
        masters["Official logos and fonts"]
    end

    generate["2. npm run generate<br>scripts/generate/"]

    subgraph code["3. Package source: src/ and platforms/"]
        generated["Generated<br>CSS variables, TypeScript tokens,<br>Tailwind themes, platform tokens"]
        handmade["Hand-written<br>components, React, web components,<br>React Native, graphics"]
    end

    build["4. npm run build"]

    subgraph outputs["5. What people use"]
        npm["@hexadata/brand<br>the package"]
        native["Flutter, SwiftUI, Android,<br>Python, Office, e-mail, print"]
        hosted["Hosted files at /v2/<br>signed, for sites with no build step"]
        docs["Brand website<br>and Brand Kit PDF"]
    end

    subgraph synced["6. Kept in sync with it"]
        figma["Figma library"]
        adobe["Adobe Express brand"]
        claude["Claude Design System"]
    end

    tokens --> generate
    rules --> generate
    masters --> build
    generate --> generated
    generated --> build
    handmade --> build
    build --> npm
    build --> native
    build --> hosted
    build --> docs
    generate -.-> figma
    generate -.-> adobe
    build -.-> claude
```

Solid arrows are automated. Dotted arrows are a sync that a person (or Claude) runs; a fingerprint is recorded, and CI fails if the brand has changed since.

## I want to...

| I want to                                                | Look in                                                                          | Then run                                  |
| -------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------- |
| Change a colour, size or tagline (needs the brand owner) | [`brand/`](brand/README.md)                                                      | `npm run generate`                        |
| Change how a component looks                             | [`src/css/components.css`](src/css/components.css)                               | `npm run build`                           |
| Change a React component                                 | [`src/react/`](src/react/)                                                       | `npm test`                                |
| Change the rack drawings                                 | [`src/graphics/`](src/graphics/)                                                 | `npm test`                                |
| Change what a platform package contains                  | [`platforms/`](platforms/README.md) and [`scripts/generate/`](scripts/generate/) | `npm run build:platforms`                 |
| Change the brand website or the PDF                      | [`site/`](site/)                                                                 | `npm run build:site`, `npm run build:pdf` |
| Re-sync Figma                                            | [`figma/`](figma/README.md)                                                      | see its README                            |
| Re-sync Adobe Express                                    | [`adobe/`](adobe/README.md)                                                      | see its README                            |
| Re-publish the Claude Design System                      | [`claude-design-system/`](claude-design-system/README.md)                        | see its README                            |
| Understand or add a test                                 | [`test/`](test/README.md)                                                        | `npm test`                                |
| See how a release happens                                | [`.github/workflows/release.yml`](.github/workflows/release.yml)                 | owner only                                |

## Four rules that explain most of the CI

1. **Never edit a file marked `GENERATED FILE`.** Edit `brand/` or the generator and run `npm run generate`.
2. **Public names only grow.** Removing or renaming a class, variable or export needs a major version.
3. **Contrast is a build gate.** A colour pair below its WCAG minimum fails the build.
4. **Zero runtime dependencies.** Nothing shipped pulls in another package.

The full rules and recipes are in [AGENTS.md](AGENTS.md). How to set up and open a pull request is in [CONTRIBUTING.md](CONTRIBUTING.md).

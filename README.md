# Unison

An open design system you can take and make your own.
One core of tokens and React components, many looks through small kits, and one check that keeps everything honest.
It comes with a pattern Library, a docs site and a plugin for AI agents. English and Arabic, light and dark.

![The same dashboard in three kits: Core in blue, Studio in teal and compact, Editorial in orange and large](docs/screenshot.webp)

## Start

1. Press **Use this template** on GitHub, then clone your new repo.
2. Install [Node 24](https://nodejs.org), then run `corepack enable`.
3. In the folder, run:

```bash
pnpm install
pnpm storybook
```

The components open at http://localhost:6006. Each step with its expected output: [docs/getting-started.md](docs/getting-started.md).

## Four commands

| Command | Does |
| --- | --- |
| `pnpm storybook` | Opens the components |
| `pnpm tokens` | Builds the CSS after you change a token |
| `pnpm check` | Tests everything before you commit |
| `pnpm new-app my-app` | Starts an app that uses Unison |

## What is inside

| Part | Count |
| --- | --- |
| Tokens, in light and dark | 290 |
| Core components | 20 |
| Example kits | 2 |
| Library pieces | 3, in 10 variants |
| Agent skills | 9 |

## Docs

- [Getting started](docs/getting-started.md)
- [Make it yours](docs/make-it-yours.md): name, colours, fonts, kits
- [Use it with an AI agent](docs/ai-setup.md)
- [When something goes wrong](docs/troubleshooting.md)
- [Figma, optional](docs/figma.md)
- [Contributing](CONTRIBUTING.md), [changes](CHANGELOG.md)

The same with live examples: run `pnpm portal` and open http://localhost:4321.

## Licence

[MIT](LICENSE). Fonts and other work we build on: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

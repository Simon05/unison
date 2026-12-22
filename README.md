# Unison

An open design system you can take and make your own.
One core of tokens and React components, many looks through small kits, and one check that keeps everything honest.
It comes with a pattern Library, a docs site and a plugin for AI agents. English and Arabic, light and dark.

**Docs:** [unison-ds-docs.pages.dev](https://unison-ds-docs.pages.dev) · **Storybook:** [unison-ds-storybook.pages.dev](https://unison-ds-storybook.pages.dev) · **Library:** [unison-ds-library.pages.dev](https://unison-ds-library.pages.dev) · **Figma:** [download the file](https://github.com/Simon05/unison/releases/latest/download/Unison-Core-Components.fig)

![The same page in three looks: Core in blue, Studio in teal and dense, Editorial in orange with serif titles](docs/screenshot.webp)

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
| Tokens, in light and dark | 321 |
| Core components | 58 |
| Example kits | 2 |
| Library pieces | 6, in 21 variants |
| Agent skills | 9 |

## Docs

- [Getting started](docs/getting-started.md)
- [Make it yours](docs/make-it-yours.md): name, colours, fonts, kits
- [Use it with an AI agent](docs/ai-setup.md)
- [When something goes wrong](docs/troubleshooting.md)
- [Figma, optional](docs/figma.md)
- [Contributing](CONTRIBUTING.md), [changes](CHANGELOG.md)

The same with live examples: run `pnpm portal` and open http://localhost:4321.

## Join in

Unison grows with the people who use it. Fix something small, improve a component or add a piece to the Library: every pull request is welcome. With the Claude Code plugin, `/unison:inspire` builds a new Library piece and `/unison:contribute` turns your work into a clean pull request. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE). Fonts and other work we build on: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

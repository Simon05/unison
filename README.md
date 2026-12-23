# Unison

An open design system you can take and make your own.
One core of tokens and React components, many looks through small kits, and one check that keeps everything honest.
Each project gets its own locked copy, and updates only when you ask.
It comes with a pattern Library, a docs site and a plugin for AI agents. English and Arabic, light and dark.

**Docs:** [unison-ds-docs.pages.dev](https://unison-ds-docs.pages.dev) · **Storybook:** [unison-ds-storybook.pages.dev](https://unison-ds-storybook.pages.dev) · **Library:** [unison-ds-library.pages.dev](https://unison-ds-library.pages.dev) · **Figma:** [download the file](https://github.com/Simon05/unison/releases/latest/download/Unison-Core-Components.fig)

![The same page in three looks: Core in blue, Studio in teal and dense, Editorial in orange with serif titles](docs/screenshot.webp)

## Start

Install [Node 24](https://nodejs.org) and [Git](https://git-scm.com), then:

```bash
corepack enable
npx github:Simon05/unison my-app
cd my-app
pnpm install
pnpm dev
```

Your app opens at http://localhost:5173. It holds one version of Unison in a locked `unison/` folder. Everything else is yours.

| In your project | Does |
| --- | --- |
| Edit `src/brand/brand.css` | Your colours, fonts, sizes and corners |
| `pnpm unison own Button` | Makes a copy of one component that only this project uses |
| `pnpm unison add sidebar/two-level` | Brings in a part from the Library |
| `pnpm unison update` | Moves to the newest version, and goes back by itself if the build fails |

More: [Projects](https://unison-ds-docs.pages.dev/projects/).

## Change the system itself

Press **Use this template** on GitHub and clone your new repo. Then `pnpm install` and `pnpm storybook`. Step by step, with the output you should see: [docs/getting-started.md](docs/getting-started.md).

| Command | Does |
| --- | --- |
| `pnpm storybook` | Opens the components |
| `pnpm tokens` | Builds the CSS after you change a token |
| `pnpm check` | Tests everything before you commit |
| `pnpm release` | Puts out a version that projects can take |

## What is inside

| Part | Count |
| --- | --- |
| Tokens, in light and dark | 321 |
| Core components | 58 |
| Example kits | 2 |
| Library pieces | 6, in 21 variants |
| Agent skills | 10 |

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

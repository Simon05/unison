# AGENTS.md: rules for everyone who changes Unison

People and AI agents follow the same rules. Read this first, then `DESIGN.md` if you touch anything visual.

Unison is one **Core** that every project shares, **kits** that change token values, and a **Library** of bigger parts. The repo is the source. The CSS, Storybook, the docs and the agent plugin are built from it. **Projects** live outside it. Each has a locked copy of one version and updates by choice.

## Rules

1. **Tokens only.** No raw colours, pixels, times or curves in components. Use `var(--un-…)`. Components use semantic tokens (`color.surface.raised`), never the raw steps (`color.blue.500`).
2. **Never edit built files.** `packages/tokens/dist/`, `library/index.json`, `plugins/unison/manifest.json` and `plugins/unison/skills/unison/reference/` come from `pnpm tokens`. Change the source.
3. **Kits change values, not names.** A kit may not add names to Core groups or restyle a Core component.
4. **One name everywhere.** `color.surface.raised` is `--un-color-surface-raised` in CSS and `color/surface/raised` in Figma.
5. **Right to left always works.** Logical CSS only: `margin-inline-start`, `inset-inline-end`, `text-align: start`. Test with `dir="rtl" lang="ar"`.
6. **Accessible is part of done.** Keyboard path, visible focus, labels, 44px touch targets, AA contrast.
7. **Icons come from a library.** See `DESIGN.md`. Never drawn by hand.
8. **Motion comes from tokens.** See `DESIGN.md`.
9. **Node scripts only.** No shell scripts. Paths work on Windows too.
10. **No secrets and no real people or companies** in code, demos or pictures. The check looks for words on the private list in `scripts/no-leaks.json`.
11. **Turn a correction into a check.** If a script can catch a mistake, write the script. If not, add a rule to `DESIGN.md`.
12. **`pnpm check` passes before every commit.**
13. **Ask before you add.** Build what was asked. No extra pages, sections, options or names "while you are there".
14. **Verify, never guess.** Read a value, path or count from the repo before writing it anywhere.
15. **Nothing from a project comes in.** No names, data or brand colours. A good change from a project becomes a new variant or option, and the original stays as it is. Only a fix goes into the original.
16. **A version that is out never changes.** A mistake gets the next number. Only the owner runs `pnpm release` without a number.

## Commands

| Command | Does |
| --- | --- |
| `pnpm install` | Installs everything, once, at the root |
| `pnpm storybook` | Opens the components |
| `pnpm tokens` | Builds the CSS, the plugin references and the Library index |
| `pnpm check` | Tests tokens, contrast, plugin, Library, rules and private names. Writes nothing |
| `pnpm sync` | `tokens`, new Library pictures where something changed, then `check`. Needs Chrome |
| `pnpm typecheck` | Types of every package |
| `pnpm build` | All three sites |
| `pnpm portal`, `pnpm library` | Opens the docs or the Library |
| `pnpm new-kit <id> "<Name>"` | Makes a kit |
| `pnpm new-app ../<folder>` | Starts a project next to this repo, from the newest version that is out |
| `pnpm release` | Sets the version, or puts it out for projects |
| `pnpm test:projects` | Walks a project through start, own copies and updates. Run it when you change `plugins/unison/project/` |
| `pnpm run doctor` | Says what is wrong on this computer and how to fix it |

## Map

| Path | Holds |
| --- | --- |
| `tokens/core/` | Core tokens, DTCG JSON |
| `tokens/density/` | The compact sizes, for any kit |
| `tokens/resolver.json` | Which files make which theme and kit |
| `kits/<id>/` | A kit: its values and its own components |
| `packages/tokens/` | `@unison/tokens`, the built CSS and fonts |
| `packages/core/` | `@unison/core`, React components and the Storybook |
| `packages/icons/` | `@unison/icons` |
| `library/` | Bigger parts: tables, sidebars, dialogs |
| `apps/portal/`, `apps/library/` | The docs site and the Library site |
| `plugins/unison/` | The agent plugin |
| `plugins/unison/project/` | What goes into every project: rules, check and the `pnpm unison` command |
| `scripts/` | Builders, checks and scaffolders |
| `unison.config.json` | Owner name and site addresses, in one place |

## Where something belongs

Stop at the first yes.

1. Does only one project need it? It stays in that **project**.
2. Does it belong to one look? That **kit**.
3. Could any project pick it? The **Library**.
4. Does nearly every project need it, working the same way? **Core**.

## Versions

One version for the whole repo. Patch: a fix. Minor: something new, or a token points somewhere else. Major: something renamed or removed. Write each change in `CHANGELOG.md`.

Commit messages say the kind and the area: `feat(core): add a tag component`.

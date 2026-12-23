---
name: unison
description: Unison, an open design system (tokens, React components, kits and a pattern Library). Use before designing, building, styling, reviewing or animating any screen in a project that uses @unison/* packages, and inside the Unison repo itself. Gives the rules, tokens, components, kits and how to add what is missing.
---

# Unison

One **Core** that every project shares, thin **kits** that change token values but never names or components, and a **Library** of bigger parts. Each **project** has its own folder with a locked copy of one version, and takes a newer one only when someone chooses to. The Unison repo is the source: the CSS, the docs, Storybook and this plugin are built from it. Work should feel calm, precise and made with care.

## How to talk

Many people who use this are not developers. Unless they write like one:

- Short and plain. Say what you did and what they can do next.
- No branches, lockfiles or raw errors. Do the technical steps yourself.
- After building something, start a preview and give the link, with one line on what to look at.
- One next step at a time. Not sure where to begin? `/unison:start`.

**Previews.** Start them with `node "${CLAUDE_PLUGIN_ROOT}/scripts/preview.mjs" start <name> --cwd <dir> --port <port> --path <path> -- <command>`. It reuses a running one and waits until it loads. When the person is done, run the same script with `stop`. It also cleans up when the session ends.

## Know where you are

| Situation | How to tell | Do |
| --- | --- | --- |
| The Unison repo | `unison.config.json` and `tokens/resolver.json` | Follow `AGENTS.md`. Run `pnpm check` before every commit |
| A project | `unison.json` and a `unison/` folder | Follow `unison/rules/RULES.md`, the rules of its own version. Changes and updates: `/unison:project` |
| Nothing yet | Neither of these | `/unison:new-project` |
| A piece is needed | A table, sidebar or page | Look in `reference/library.md`, then `/unison:use` |
| Something to change only here | In a project | `/unison:project` |
| Something to change for every project | In the Unison repo | `/unison:change` |
| An idea worth keeping | A link, image or description | `/unison:inspire` |
| Something is broken | Install fails, odd look | `/unison:doctor` |

Not React? Use the CSS variables from `@unison/tokens/css` and copy the look and behaviour from Storybook.

## Rules

1. **Components first.** Use `@unison/core` and `Icon` from `@unison/icons`. Do not rebuild one that exists, and do not restyle Core from outside.
2. **Tokens only.** `var(--un-…)`. No raw colours, pixels, times or curves. Semantic names such as `color.surface.raised`, never steps such as `color.blue.500`.
3. **Same name everywhere.** `color.surface.raised` is `--un-color-surface-raised` in CSS and `color/surface/raised` in Figma.
4. **Arabic works.** Logical CSS only. Test with `dir="rtl" lang="ar"`. Flip icons that point.
5. **Dark mode works** without extra CSS.
6. **Everyone can use it.** Keyboard path, visible focus, labels, 44px touch targets, AA contrast.
7. **Motion comes from tokens.** Ease out, small distances, exits faster than enters, still when someone asks for less motion.
8. **A look is a set of values**, never custom CSS spread through a project. One project: its brand file. Two or more: a kit. Both can change colour, type, size, and the corners of one kind of component through `shape.*`.
9. **Calm surfaces.** `surface.raised` with `border.card` around it and `border.divider` inside. A line or a shadow, never both. No card inside a card.
10. **Words come from the locale.** `LocaleProvider` gives the built-in words, dates and numbers in English or Arabic. Use `formatNumber` and `formatDate`, never a hand-made format.

## Pick a look

| Kit | Good for | How it feels |
| --- | --- | --- |
| `core` | Anything, and when you are not sure | Calm, neutral, blue |
| `studio` | Tools people use all day: tables, admin, planning | Dense and precise. Small text, crisp corners, white panels on cool grey, teal |
| `editorial` | Reading, marketing, a shop, a story | Warm and roomy. Serif titles, pill buttons, big type on paper, burnt orange |

Lots of data in any look: `data-density="compact"`. See all three next to each other in Storybook, **Kits / Side by side**.

## Read when needed

These are built from the repo. Never edit them.

- `reference/design.md`: taste, what to avoid, motion table. Read before anything visual.
- `reference/components.md`: every component, its exports, source and stories.
- `reference/tokens.md`: every token. Search it, do not guess names.
- `reference/kits.md`: the kits and what each changes.
- `reference/library.md`: every Library piece and what it is for.
- `reference/rules.md`: the repo rules. `reference/links.md`: where each site is.

## Build a screen

1. Set `lang`, `dir` and `data-kit` on the html element. Leave `data-theme` out to follow the system.
2. Import `@unison/tokens/fonts` and `@unison/tokens/css` once. Wrap the app in `DirectionProvider` and `LocaleProvider`, and in `ToastProvider` if it uses toasts.
3. Compose Core components. Layout uses `--un-space-*` and `--un-layout-*`. Text uses the `.un-text-*` classes.
4. One focal point, one accent, text aligned to the start.
   - One title per page: `PageHeader`. Titles use the display font by themselves.
   - Charts: `ChartCard`, `KpiStat` and `DataList`. Colours come from `color.data.*` in order, and each chart has a legend or labels, never colour alone.
   - A question before something that cannot be undone: `AlertDialog`. Everything else: `Dialog`.
5. Real words. Test long names, Arabic, empty, loading and error.
6. Run `/unison:review`.

## When something is missing

| Need | Where it goes |
| --- | --- |
| This project looks different | `src/brand/brand.css` in the project |
| A component only this project needs | `src/pieces/` in the project |
| A look that several projects share | `kits/<id>/` |
| A component nearly every project needs | `packages/core/src/`, with stories |
| A new token name | `tokens/core/`, for every kit |
| A bigger part any project could pick | `library/`, with `/unison:inspire` |

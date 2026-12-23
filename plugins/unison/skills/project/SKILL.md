---
name: project
description: Change something only in the current project, or keep that project up to date. Use inside a project that has a unison/ folder and unison.json when someone says "only here", "use our colours", "make this button different here", "add a sidebar", "is there an update" or "go back to how it was".
argument-hint: "[what to change, or: update]"
---

# Change it only here, and keep the project current

Follow "How to talk" in the `unison` skill. A project stands on its own. `unison/` is a locked copy of one version, and nothing done here reaches Unison or another project. Follow the rules of the project's own version, in `unison/rules/`, even when this plugin is newer.

## 1. Pick the smallest change

| They want | Do | Updates |
| --- | --- | --- |
| Other colours, fonts, sizes or corners | `src/brand/brand.css`. Names from `unison/rules/TOKENS.md`. Write each colour as `light-dark(light, dark)`. A main colour needs all five accent values | Keep coming |
| The same for one component | One rule at the end of that file: `.un-dialog { --un-shape-dialog: 20px; }` | Keep coming |
| Smaller controls and rows | `data-density="compact"` on the html element, or on one part of a page | Keep coming |
| Other words, data or order on a screen | The screen in `src/` | Not affected |
| A component that is built or behaves differently | `pnpm unison own <Component>`, then edit it in `src/pieces/` | Stop for this one only |
| A bigger part, such as a sidebar | Look in `unison/rules/LIBRARY.md`, then `pnpm unison add <piece/variant>` | Keep coming |

Never edit `unison/`. Try the brand file before an own copy: only a copy costs updates. Many copies are a sign that Unison lacks an option.

After a change run `pnpm install` if the command says so, then `pnpm check`. Show the preview and say in one line: "This is only in this project now."

Is it a plain bug? Fix it here, and offer once to send the fix to Unison with `/unison:contribute`.

## 2. Update

Only when the person asks or says yes.

1. `pnpm unison status` shows the version, a newer one and the own copies.
2. Commit the current state first. That is the way back.
3. `pnpm unison update` moves to the newest version and builds. If the build fails it goes back by itself. `pnpm unison update 1.2.1` picks one version: use it when only a fix is wanted.
4. Tell them the two or three things they would notice. Show the main screens, then commit the update as one change.

It went back? Say what does not fit in one sentence and offer to fix it. On a yes: `pnpm unison update <version> --keep`, fix what the build names, build again.

An own copy whose original improved: ask once, in words. Yes: `pnpm unison bring-in <Component>`. If both changed the same lines, it names the files to settle. No: `pnpm unison skip <Component>`.

## 3. Go back

- To before an update: undo the commit that brought it in, then `pnpm install`.
- To the original of a component: `pnpm unison drop <Component>`.

## 4. Hand it over

The folder is complete. It installs and builds without the Unison repo. Go through `unison/rules/FINISH.md` first.

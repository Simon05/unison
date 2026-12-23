---
name: new-project
description: Start a new app, site or prototype on Unison, in its own folder with its own locked copy of one version. Picks a look, sets it up and builds the first screen. Also adds Unison to an app that already exists. Use when someone wants to start, create or prototype something.
argument-hint: "[what you want to build]"
---

# Start a project

1. **Settle three things** from what they said. Ask at most once.
   - A short name, such as `room-booking`.
   - Who uses it and for what.
   - The look. Use "Pick a look" in the `unison` skill, recommend one and say why in a sentence. Use `core` when nothing stands out. Lots of data: add `--density compact`. Their own colours go in the brand file after the setup, not in a new kit.

2. **Make it**, in a new folder next to their other projects, never inside the Unison repo:

   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/scripts/new-app.mjs" <folder> --name "<Name>" --kit <kit>
   cd <folder> && pnpm install && pnpm build
   ```

   Not in a Git folder yet? `git init` and a first commit. Commit again after each step they like. It is the way back.

3. **Build the first screen** they asked for. Read `unison/rules/RULES.md` in the project. Their own colours first, in `src/brand/brand.css`. A sidebar, table or other bigger part: `/unison:use`.

4. **Show it.** Start it with the preview script (`--cwd <folder> --port 5173 -- pnpm dev --port 5173 --strictPort`). Check light, dark, Arabic, phone width and keyboard. Run `/unison:review`, then give the link and one next step.

5. **Later changes** go through `/unison:project`.

## An app that already exists

Stop after any step if that is enough.

1. In the app: `node "${CLAUDE_PLUGIN_ROOT}/scripts/new-app.mjs" link --kit <kit>`, then `pnpm install`. Nothing looks different yet. It needs pnpm and React 19.
2. Move its colours, sizes and fonts to the names in `unison/rules/TOKENS.md`.
3. Replace its controls screen by screen, the simple ones first.
4. Put `node unison/tools/check.mjs` in front of the build when the last screen is done.

A tool that does not compile TypeScript from packages has to be told to. In Next.js that is `transpilePackages`.

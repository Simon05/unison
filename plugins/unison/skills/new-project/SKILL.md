---
name: new-project
description: Start a new app or prototype on Unison. Picks a kit, makes a React and Vite app wired to the design system and builds the first screen. Use when someone wants to start, create or prototype an app, page or tool.
argument-hint: "[what you want to build]"
---

# Start a new app

1. **Have a Unison repo.** Apps live in its `apps/` folder, so a change in Core reaches them at once. If this folder is not inside one, ask where their copy is, or help them make one with "Use this template" on GitHub.

2. **Settle three things** from what they said. Ask at most once.
   - A short name, such as `room-booking`.
   - Who uses it and for what.
   - The look. Use "Pick a look" in the `unison` skill, recommend one and say why in a sentence. Use `core` when nothing stands out. Make a new kit only if they have their own brand: `pnpm new-kit <id> "<Name>"`.

3. **Make it**, in the repo root:

   ```bash
   pnpm new-app <name> --kit <kit> --title "<Title>"
   pnpm install
   ```

4. **Build the first screen** they asked for. Look in `reference/library.md` before you build a table, sidebar or page from nothing.

5. **Show it.** Start it with the preview script (`--cwd <repo>/apps/<name> --port 5173 -- pnpm dev --port 5173 --strictPort`). Check light, dark, Arabic, phone width and keyboard. Run `/unison:review`, then give the link and one next step.

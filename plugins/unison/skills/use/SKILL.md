---
name: use
description: Bring a piece from the Unison Library (data tables, sidebars, charts, a project card, dialogs, a code step) into a project and fit it to the project's look and content. Use when someone names a Library piece, pastes a Library link, or needs a part the Library may have.
argument-hint: "[piece/variant or what you need]"
---

# Use a Library piece

The list for this project is in `unison/rules/LIBRARY.md`. Without a project, it is in the `unison` skill, `reference/library.md`.

1. **Find it.** A name or link: use that one. A need in words: show the best two or three with one line each and recommend one. Nothing fits? Offer `/unison:inspire`.

2. **Add it**, in the project folder: `pnpm unison add <piece/variant>`, then `pnpm install`. It says how to import it. The piece joins the locked folder and gets updates.

3. **Fit it.** It takes the project's look by itself. Give it real data, routes and words in every language the project has. Its structure has to change? `pnpm unison own <piece/variant>` makes it the project's own code, in `src/pieces/`. Keep tokens, logical CSS, keyboard, focus and reduced motion.

   No `unison/` folder in this app? Copy the variant folder from `library/` in the Unison repo instead, without `Demo.tsx`, `demo.css`, `meta.json` and the pictures.

4. **Show it.** Start the project's preview and give the link. Look at it first in light, dark and Arabic, and at phone width.

If the project made the piece better in a way others would want, offer once to give it back with `/unison:contribute`.

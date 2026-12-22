---
name: use
description: Bring a piece from the Unison Library (data tables, sidebars, charts, a project card, dialogs, a code step) into an app and fit it to the app's kit and content. Use when someone names a Library piece, pastes a Library link, or needs a part the Library may have.
argument-hint: "[piece/variant or what you need]"
---

# Use a Library piece

The list is in the `unison` skill, `reference/library.md`.

1. **Find it.** A name or link: use that one. A need in words: show the best two or three with one line each and recommend one. Nothing fits? Offer `/unison:inspire`.

2. **Copy it.** Copy the variant folder from `library/` into the app, by default `src/library/<piece>-<variant>/`. Leave out `Demo.tsx`, `demo.css`, `meta.json` and the pictures. Keep `icons.tsx`. If `library/index.json` lists `libraries` for it, add those packages. A **page** may also list `uses`: copy those pieces too and correct the import paths.

3. **Fit it.** It takes the app's kit by itself. Replace the demo content with real data, routes and words in every language the app has. It is the app's code now, so change the structure if the flow needs it. Keep tokens, logical CSS, keyboard, focus and reduced motion.

4. **Show it.** Start the app's preview and give the link. Look at it first in light, dark and Arabic, and at phone width.

If the app made the piece better in a way others would want, offer once to give it back with `/unison:contribute`.

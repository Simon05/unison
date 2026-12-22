---
name: inspire
description: Build a new piece for the Unison Library from a link, a picture, a recording or a few words, show it live and save it when approved. Also adds a variant, edits or archives a piece. Use when someone shares something they like or says "add this to the Library".
argument-hint: "[link, image or description]"
---

# Add a piece to the Library

The Library holds parts people copy and edit: elements, patterns, modules, sections, pages, effects and motion.

1. **Look at the reference.** Open the link or the image. With only words, offer two or three directions in one line each. Say back in three lines what makes it special and what must survive. Write it fresh from Unison's tokens. Rebuild the idea: never copy logos, texts, images or a brand's exact look.

2. **Make the folder** `library/<kind>s/<piece>/<variant>/` (`effects` and `motion` keep their names). Copy the shape of `library/modules/sidebar/labelled-sections/`. A new piece also needs `piece.json` one level up.

   | File | Holds |
   | --- | --- |
   | `meta.json` | Name, tagline (44 characters at most), what it is for, options, motion, accessibility |
   | `<Name>.tsx`, `styles.css` | The piece. It imports React, packages it lists and files next to it. A **page** may also import `@unison/core` and other pieces |
   | `Demo.tsx` | Realistic content with made-up names, long names, Arabic, and empty, loading and error |

3. **Meet the floor.**
   - Semantic tokens only. A size that comes from another token, such as `calc(var(--un-space-4) * 2)`, is fine. A value that truly needs to be raw goes in `exceptions` in `meta.json`, with the reason.
   - Logical CSS, dark mode, keyboard, focus, labels, 44px targets.
   - All transitions inside `@media (prefers-reduced-motion: no-preference)`.
   - Icons from a library: `node scripts/library-icons.mjs find "what it means"`, then `add <name>`. Never drawn by hand.
   - Every option shows a difference someone would use to decide.

   `node scripts/build-library.mjs` names what is missing.

   Describe the piece by what it does. Never write where the idea came from in the code or the texts. If you copied code, its licence notice goes in `THIRD-PARTY-NOTICES.md` and nowhere else.

4. **Show it.** Start the Library (`--cwd <repo> --port 4330 --path /<piece>/<variant>/ -- pnpm library`). Look at it yourself first. Does it still feel like the reference, or did it become generic? Change it until they are happy.

5. **Save it.** Set `status` to `approved` and run `pnpm sync`. It measures the layout in every option, takes the pictures (needs Chrome) and runs the check. Then commit.

**A new variant** must differ in structure or behaviour, not only in colour. **An edit** raises `version`. **Archiving** sets `status` to `archived`.

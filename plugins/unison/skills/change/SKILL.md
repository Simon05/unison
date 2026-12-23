---
name: change
description: Change Unison itself, a colour, size, spacing, component or kit, for every project, and show it before and after. Use in a copy of the Unison repo. For a change in one project only, use unison:project.
argument-hint: "[what to change]"
---

# Change Unison

1. **Understand it.** What should change, and for whom: one project (`/unison:project`), one look (a kit) or everything (Core)? Ask only if you cannot tell. If it is Core, say so first: "Every project gets this when it updates." This needs a copy of the Unison repo. None here? Help them clone theirs.

2. **Take the "before" picture.** Start Storybook with the preview script (`--cwd <repo> --port 6006 -- pnpm storybook`), open the story that shows it and take a screenshot.

3. **Change the right file.** Read `reference/design.md` first.

   | They want | File |
   | --- | --- |
   | A colour for everyone | `tokens/core/theme.light.tokens.json` and `theme.dark.tokens.json` |
   | A size, corner, font or speed for everyone | The matching file in `tokens/core/` |
   | The compact sizes | `tokens/density/` |
   | The same for one look | `kits/<id>/` |
   | How a component looks or behaves | `packages/core/src/`, and its story |

4. **Build and check.** Run `pnpm sync` (needs Chrome, it also takes new Library pictures) or `pnpm tokens && pnpm check`. If contrast fails, use the nearest value that passes and say so in one line. Never loosen the check.

5. **Show before and after.** Give the link to the story, the two pictures and one line on what to look at. Show dark too, and Arabic if the layout changed. Ask: "Happy with it, or should I adjust?"

6. **Keep it.** When they are happy, add a line to `CHANGELOG.md` and commit. To send it to others, use `/unison:contribute`. Stop the preview.

7. **Projects get it with the next version.** Only the owner puts one out, and only on a clear yes, because a version that is out never changes: `pnpm release <x.y.z>`, then `pnpm sync`, commit, and `pnpm release` on `main`. A name that goes away first stays for one version with a note, and leaves in the next big number.

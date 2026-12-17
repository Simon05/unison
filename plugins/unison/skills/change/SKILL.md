---
name: change
description: Change Unison itself, a colour, size, spacing, component or kit, and show it before and after. Use when someone wants to adjust or fix a token, component or kit.
argument-hint: "[what to change]"
---

# Change Unison

1. **Understand it.** What should change, and for whom: every app (Core) or one look (a kit)? Ask only if you cannot tell. If it is Core, say so first: "This changes every app."

2. **Take the "before" picture.** Start Storybook with the preview script (`--cwd <repo> --port 6006 -- pnpm storybook`), open the story that shows it and take a screenshot.

3. **Change the right file.** Read `reference/design.md` first.

   | They want | File |
   | --- | --- |
   | A colour for everyone | `tokens/core/theme.light.tokens.json` and `theme.dark.tokens.json` |
   | A size, corner, font or speed for everyone | The matching file in `tokens/core/` |
   | The same for one look | `kits/<id>/` |
   | How a component looks or behaves | `packages/core/src/`, and its story |

4. **Build and check.** Run `pnpm sync` (needs Chrome, it also takes new Library pictures) or `pnpm tokens && pnpm check`. If contrast fails, use the nearest value that passes and say so in one line. Never loosen the check.

5. **Show before and after.** Give the link to the story, the two pictures and one line on what to look at. Show dark too, and Arabic if the layout changed. Ask: "Happy with it, or should I adjust?"

6. **Keep it.** When they are happy, add a line to `CHANGELOG.md` and commit. To send it to others, use `/unison:contribute`. Stop the preview.

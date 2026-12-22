---
name: contribute
description: Prepare a change to Unison as a clean pull request, a fix, a component, a token, a kit or a Library piece. Use when work is ready to share or should move from an app into the design system.
argument-hint: "[what to contribute]"
---

# Contribute

1. **Sort it.** One pull request for one thing.

   | It is | It goes to |
   | --- | --- |
   | A fix or a component many apps need | `packages/core/src/`, with a story for each state and one in Arabic |
   | A new token name | `tokens/core/`, in light and dark |
   | A look | `kits/<id>/` (make it with `pnpm new-kit`) |
   | A bigger part to copy | `library/`, with `/unison:inspire` |

   If you are not sure others need it, leave it in the app or the kit.

2. **Make a branch** from the latest `main`. Never touch unsaved work that is not yours.

3. **Clean it.** No real names, customer data or secrets in demos. Move nothing with a licence that does not allow it. A notice a licence asks for goes in `THIRD-PARTY-NOTICES.md`, never in the component or the piece.

4. **Check it.** `pnpm sync`, or `pnpm tokens && pnpm check && pnpm typecheck`. Then `/unison:review`.

5. **Write it down.** A line in `CHANGELOG.md`.

6. **Show the person** what you will send and ask before you push. Then push the branch and open the pull request. Say in plain words what changed and why, with pictures of before and after in light and dark.

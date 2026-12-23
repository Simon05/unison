---
name: review
description: Review a screen or component against the Unison rules, tokens, components, Arabic, dark mode, accessibility, motion and taste, and fix what it finds. Use after building or changing anything visual, and for design reviews of pictures.
argument-hint: "[files, folder or screen]"
---

# Review

Review $ARGUMENTS, or what changed in this session. Report real problems only, and fix them.

1. **Run the rule check.** In a project: `pnpm check`. Anywhere else: `node "${CLAUDE_PLUGIN_ROOT}/project/tools/lint.mjs" <paths>`. Fix every error. Look at each warning: a 1px line is fine, a hand-made select is not. A true exception gets a comment `unison-ignore: <reason>` on that line.

2. **Read the code** next to `reference/design.md`.
   - Something rebuilt that Core has? Core restyled from outside?
   - The right token for the meaning? Status colours only for states?
   - Hover, focus, active, disabled, loading, empty, error?
   - Icons centred, hover backgrounds inside their box, one icon set?
   - Does each option or filter help someone decide something?
   - Words short and specific?

3. **Check the finish** next to "Calm surfaces" in `reference/design.md`. People notice these first.
   - Cards: a soft edge and at most a small shadow. No dark outline, no card inside a card.
   - Lines inside a card fainter than its edge. Fields keep the full line.
   - Hover lifts a card, it never darkens the outline.
   - Corners come from the `shape` tokens.
   - Room to breathe, even grids, no lone card on the last row.
   - A fix made in one place is made everywhere that shares the look.

4. **Use it in a browser**, wide and phone.
   - Keyboard only: every control, clear focus, Escape closes and focus returns.
   - `dir="rtl" lang="ar"`: the layout mirrors, text reads well.
   - `data-theme="dark"`: nothing disappears.
   - Reduced motion: nothing moves.

   If you have no browser, say what you could not check.

5. **Report** in a short list: what you fixed, what needs a person, what you could not check.

For a deeper look at motion, the `review-animations` skill is free to install: see `THIRD-PARTY-NOTICES.md` in the repo.

# DESIGN.md: how Unison should look, move and feel

Read this before you design or build anything visual. It is for people and AI agents. The work should feel **calm, precise and crafted**: quiet surfaces, one clear focal point, motion that explains instead of decorates. It must never look like generic AI output.

## Character
- **Calm.** Neutral surfaces, one accent used sparingly, generous whitespace.
- **Precise.** Aligned to the 4px grid, consistent radii, crisp type hierarchy.
- **Fluid.** Fast, interruptible motion with soft deceleration. Nothing bounces in product UI.
- **Bilingual by default.** Every screen works in Arabic (RTL) as well as it does in English.

## Never (anti-slop)
1. Purple-to-blue gradients, glow blobs, mesh backgrounds, decorative glassmorphism.
2. Emoji or hand-drawn shapes as icons, or a rounded icon tile above every heading.
3. Cards inside cards. Borders and shadows on the same element without a reason.
4. Centred everything. Default to start-aligned text and a clear reading line.
5. Grey text on coloured backgrounds; contrast below WCAG AA.
6. Raw hex, px, ms or easing values in components. Tokens only.
7. Generic filler copy ("Unlock the power of…", "Seamless experience"). Write short, specific, plain sentences.
8. Five accents competing. One focal point per screen.
9. Animating on keyboard actions, or anything used hundreds of times a day.
10. `transition: all`, ease-in curves, `scale(0)` entrances, bouncy springs in product UI.
11. Hand-rolled buttons, menus or dialogs when Unison or Base UI already has one.
12. Lorem ipsum or perfect data in reviews. Test long names, Arabic, empty, loading and error.

## Always
- Start from Unison components; compose, don't restyle.
- Use semantic tokens (`color.surface.*`, `color.content.*`, `color.border.*`, `color.accent.*`, `color.status.*`). Status colours only for system states; categories use `color.data.*` or accent.
- Dark mode: depth comes from light, not shadow. Surfaces climb in small even steps, `sunken`, `base`, `raised`, `subtle`, `overlay`, all softly blue-tinted (`color.ink.*`). Never pure grey or pure black, never skip a layer to get more contrast.
- Hover and pressed use `color.state.hover` and `color.state.pressed`, see-through tints that read on every surface. Never use another surface colour for a hover. On something with its own fill, lay the tint over the fill.
- Spacing from the scale, generous: 16–24px inside panels, 48–96px between marketing sections.
- Type roles from `text.*` (display, heading-1..3, body-lg, body, label, caption, numeric, code). Tabular numerals for numbers in tables and KPIs.
- Logical CSS for layout; mirror directional icons in RTL; Arabic uses its own line-heights and no letter-spacing.
- Every interactive element has hover (pointer devices only), focus-visible, active, disabled and loading states.

## Icons
- **Where they come from, in this order:** [IconMCP](https://iconmcp.com) (outline, MIT, searchable by meaning), then Hugeicons, then Tabler. Never draw one by hand and never paste a path from memory.
- One set per screen. Take an icon from the next set only when the one before has nothing that fits, and check that it sits well beside the others.
- One line weight at every size (1.25px). Pick an icon for what it means, not for how it looks. The same thing has the same icon everywhere.
- In the Library: `node scripts/library-icons.mjs find "failed payment"`, then `add <name>`. Core components and `@unison/icons` use Hugeicons.

## Options and filters
- An option earns its place only if people can **see** what it changes and would use it to **decide** something. Otherwise leave it out, however easy it is to build.
- It must still work with ten times more choices. A row of buttons holds two to four fixed choices (light and dark). A list that grows, such as kits, projects or people, never goes in one.
- Group by what people are looking for (the kind of screen), not by how the makers are organised (kits, teams).
- A quality requirement is not an option. Reduced motion, contrast and keyboard use always work and are not switched on by the reader.

## Small things that give it away
Check these in every state: open and collapsed, hover and focus, loading and empty, English and Arabic, wide and phone.
- **An icon sits in the exact middle of its button.** A button needs `padding: 0`, or the browser's own padding pushes the icon sideways.
- **A hover background stays inside its container.** A label hidden with `opacity: 0` still takes up its width. Lists and footers made with `display: grid` need `grid-template-columns: minmax(0, 1fr)`.
- **Fix the cause everywhere.** When one of these shows up, look for the same cause in every sibling before closing it.

## Motion
Fast out, soft landing: the element covers most of the distance early, then glides into place. Distances stay small, exits are shorter than enters, and every animation can be interrupted.

| Situation | Duration | Curve |
| --- | --- | --- |
| Press feedback (scale 0.97) | `duration.press` 120ms | `ease.out` |
| Outgoing content in a tab or panel swap | `duration.exit` 120ms | `ease.out` |
| Tooltip, small popover | `duration.fast` 150ms | `ease.out` |
| Dropdown, select; all exits | `duration.base` 200ms | `ease.out` |
| Default enter | `duration.moderate` 250ms | `ease.out` |
| Layout reflow (FLIP), new panel entering | `duration.layout` 280ms | `ease.out` |
| Dialog | `duration.slow` 350ms | `ease.out` (enter) / `duration.base` (exit) |
| Sliding selection indicator (tabs, segmented) | `duration.slow` 350ms | `ease.drawer` |
| Accordion | `duration.open` 440ms / `duration.close` 320ms | `ease.drawer` |
| Card growing into a dialog and back | `duration.open` / `duration.close` | `ease.travel` |
| Drawer, sheet; hover lift on cards | `duration.slower` 500ms | `ease.drawer` / `ease.out` |
| Shadow and colour trailing a move | `duration.depth` 700ms | plain `ease` |
| Moving something already on screen | 200–350ms | `ease.in-out` |
| Pointer-driven (drag, followers) | `spring.follow` | critically damped, no overshoot |
| Progress, spinners, skeleton shimmer | any | `ease.linear` |

Rules:
- **Ease-out by default.** Never ease-in on anything that enters; `linear` only for progress and shimmer.
- **Small distances.** Enters travel `enter.offset` (8px) or less, card hover lifts `hover.lift` (3px), scale stays between 0.95 and 1. Never from `scale(0)`.
- **Exits are faster than enters**, about 0.7x (open 440ms, close 320ms). The user already decided to leave.
- **Split timing per property.** Transform moves first; colour and shadow trail it (`duration.slower`, `duration.depth`), so the light catches up after the object.
- **Interruptible.** Start every animation from the element's current on-screen value and cancel the previous one first. Reversing mid-flight never jumps.
- **Time follows distance.** Scale a duration by the square root of the distance travelled (a half-height collapse takes about 70% of the time).
- **One indicator carries the selection.** Tabs and segmented controls use one sliding pill or line, placed with transitions off on load so it never slides in.
- **Native semantics first.** Animate on top of `<details>`, `<dialog>` and real links; make closing content `inert` at once and return focus to the trigger.
- **Scroll reveal once.** Rise in when the item clears the bottom edge, never re-hide on scroll up. Stagger by `duration.stagger` and cap the total at `duration.stagger-max`.
- **Content is never hostage to animation.** The hidden "before" state is added by script only when motion is allowed. No-JS and reduced-motion users get the final state at once.
- **Page changes** use the browser's view transitions: the old page leaves in `duration.exit`, the new one rises in `duration.layout`. Persistent chrome (top bar, sidebar) does not move. A theme switch may wipe from the control that was pressed.
- **Performance.** Animate `transform` and `opacity`; height only through scripted accordions and FLIP containers, never on hover. No blanket `will-change`. Scroll and resize work goes through `IntersectionObserver`, `ResizeObserver` or one `requestAnimationFrame`.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`. Keyboard focus shows the same state without movement, and nothing auto-plays on focus or touch.
- **Reduced motion** = the final state, instantly (`.01ms`, so end events still fire). In CSS, Core components read `--un-motion-reduce` (1 when reduced). In script, read the preference at the moment of each animation and finish running animations when it turns on.

## Kits
- **Core:** neutral, calm, blue accent. The default.
- **Studio:** product UI for daily work. Teal accent, compact controls, 36px rows, small corners, quiet motion.
- **Editorial:** marketing and reading. Warm surfaces, orange accent, large type, round corners, `ease.emphasized` for hero and section enters.

## Review before handing over
1. `pnpm check` passes.
2. Walk through it with the keyboard only. Focus is always visible.
3. Switch to `dir="rtl" lang="ar"` and to `data-theme="dark"`. Nothing breaks.
4. Try it at phone width and with reduced motion.
5. With the agent plugin: `/unison:review`.

## Good skills to add (free, not included)
- Motion review: [emilkowalski/skills](https://github.com/emilkowalski/skills), `npx skills@latest add emilkowalski/skills`
- Design critique: [impeccable](https://github.com/pbakaus/impeccable), `npx impeccable install`
- Icons: the Hugeicons MCP, `claude mcp add --transport http hugeicons https://mcp.hugeicons.com/mcp`

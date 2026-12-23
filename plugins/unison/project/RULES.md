# Rules for this project

1. **Use the components.** Buttons, fields, menus, dialogs, tables and states come from `@unison/core`. Motion, hover, focus, loading and empty states are already inside. The list is in `PIECES.md`, the bigger parts are in `LIBRARY.md`.
2. **Values by name.** `var(--un-…)` for every colour, size, corner and time. Fixed values belong only in `src/brand/brand.css`. Use a name with a meaning (`--un-color-surface-raised`), never a shade (`--un-color-blue-500`). All names: `TOKENS.md`.
3. **Both directions.** Every screen also works with `lang="ar" dir="rtl"`. Write `margin-inline-start`, never `margin-left`.
4. **Light and dark.** Every screen also works with `data-theme="dark"`.
5. **Everyone can use it.** Keyboard, a visible focus, a label on every control, touch targets of 44px, readable contrast.
6. **Calm motion.** Ease out, small distances, still for people who ask for less motion. More in `DESIGN.md`.
7. **Never edit `unison/`.** Its `README.md` says where each kind of change goes.

Before you share a screen, go through `FINISH.md`.

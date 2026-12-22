# Changelog

Versions follow [semver](https://semver.org): patch for fixes, minor for new things, major when a name changes or goes away.

## 0.2.0

- 27 new components. Fields: Combobox, DateField, FileUpload, NumberInput, Textarea, SearchField, CheckboxGroup. Small parts: Avatar, Card, Chip, Tag, Alert, Progress, Spinner, Stat, Kbd, Divider, DescriptionList. Navigation: Breadcrumbs, Pagination, Stepper, Accordion, SegmentedControl, PageHeader, SkipLink. Overlays: CommandPalette, Coachmark.
- Charts in Core: `ChartCard` with column, histogram, grouped, stacked and combined charts, `SegmentedProgress`, `KpiStat`, `DataList` and `ChartLegend`. New tokens: `chart.*`, `color.chart.grid`, `color.chart.track`.
- `OtpInput`, a one-time code field in English and Arabic, and `AlertDialog`, a question that needs an answer.
- `Dialog` has a scrolling body, becomes a sheet on small screens and can stay inside a part of the page.
- New data colours that stay apart for people with colour blindness, in light, dark and both example kits.
- Library: Charts, Verification code, Dialogs and Project card, 12 variants in all.
- Removed: the Dashboard page of the Library. Unison holds general parts, and the old address opens the Library.
- The two example kits now really differ. Studio is a dense, precise tool: smaller text, 32px rows, crisp corners, white panels on cool grey. Editorial is made for reading: serif titles in Newsreader, pill buttons, warm paper, and warm dark surfaces. See **Kits / Side by side** in Storybook.
- Titles of pages, cards, dialogs and empty states use `font.family.display`, so a kit can give them their own font.
- `IconButton`, a square button with a required name.
- Input takes `startIcon`, `endIcon`, `prefix` and `suffix`, and a password field can show its text.
- `LocaleProvider`: built-in words, dates and numbers in English or Arabic. `formatDate` and `formatNumber` follow the same rules.
- New tokens: `control.height.xs`, `shape.chip`, `shape.tag`.
- The docs have a new Home, a short menu and a calmer page header. No address changed.
- The Library has a sidebar and one card per piece. A piece page shows its prompt, its variants as tabs, and the code beside the preview.
- A dialog with wide content stays inside the screen on a phone.
- Corners per kind of component: `shape.button`, `shape.field`, `shape.card` and ten more. A kit can change one kind and leave the rest.
- Calmer surfaces: `color.surface.canvas`, `color.border.card` and `color.border.divider`. Tables, menus, toasts, the docs and the Library use them. Cards lift on hover instead of getting a darker outline.
- `hover.lift` is now 1px. `hover.nudge` (3px) moves arrows.
- The tabs indicator slides in 250ms, was 350ms.
- Fixed: a drawer could jump while opening when focus moved into it. Two sorting and filtering animations ended at once on a built site.
- A kit value now also reaches the tokens that point at it when `data-kit` is on a part of a page.
- Fixed: a kit on a part of a page followed the dark setting of the computer, also when the page itself was light. Colours that point at a changed colour now follow too.
- The agent plugin knows the new components, pieces, looks and rules.
- New check: hovers, animation times, corners, and the paths and commands named in the guides.

## 0.1.0

The first version.

- 290 tokens in light and dark: colour, type, space, corners, shadow, motion.
- Two example kits: Studio and Editorial.
- 20 React components in `@unison/core` and `@unison/icons`, with a Storybook.
- Library: Data table (4 variants), Sidebar (5 variants), Dashboard page.
- Docs site, Library site, agent plugin with 9 skills.
- `pnpm check`, `pnpm run doctor`, `pnpm new-kit`, `pnpm new-app`.

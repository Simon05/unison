# Changelog

Versions follow [semver](https://semver.org): patch for fixes, minor for new things, major when a name changes or goes away.

## 0.3.0

- **Each project has its own locked copy.** `npx github:Simon05/unison my-app` starts a project in its own folder, with one version of Unison in `unison/`. It builds without this repo and never changes by surprise.
- **Updates when you ask.** `pnpm unison update` moves to a newer version, installs and builds. If the build fails, the project goes back by itself. An older version works too.
- **A brand file.** `src/brand/brand.css` holds the colours, fonts, sizes and corners of one project. The check reads it in light and dark and says when something is hard to read.
- **Your own copy of one component.** `pnpm unison own Button` makes it, `bring-in` merges later improvements, `drop` goes back to the original. Everything else keeps getting updates.
- Library pieces are added with `pnpm unison add sidebar/two-level` and get updates too.
- `npx github:Simon05/unison link` adds Unison to an app that already exists.
- `data-density="compact"`: smaller controls and rows with any look, on a page or on a part of it.
- `pnpm release` puts out a version. `pnpm test:projects` walks a project through its whole life.
- The agent plugin has a new skill, `/unison:project`, for changes in one project and for updates.
- The docs have a page about projects, and Get started begins with one.
- Changed: `pnpm new-app` makes a project outside this repo, for example `pnpm new-app ../my-app`. An app you already have in `apps/` keeps working. To move it, start a project and copy its `src/` folder over.
- Fixed: with a dark system setting and no `data-theme`, scrollbars and other browser parts stayed light.
- Fixed: colours written with `light-dark()` in an app broke in light mode after a build. The CSS now says that light is the start.
- Fixed: two Library pieces, the compact table and the trend chart, used the same style names.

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

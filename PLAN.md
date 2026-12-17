# Unison: build plan

Status: approved, then built. This file is the record of what was planned. HANDOVER.md says what exists now.

"The source" below means the private system Unison is ported from. Its real names are left out on purpose: this file sits in the repo that goes public, so it has to pass the no-leaks scan too.

## The result

One folder that a stranger can clone, install with one command and build on the same day: tokens, 20 components, two example kits, a Library, a docs site, one check and an agent plugin.

```
unison/
  tokens/            core token files (DTCG JSON) and the resolver
  kits/              studio/ and editorial/: token values plus room for kit-only components
  packages/          tokens, core (components + Storybook), icons
  library/           data table, sidebar, dashboard page
  apps/              portal (docs site), library (preview site); new apps land here
  plugins/unison/    agent plugin
  scripts/           build, check, doctor, no-leaks, new-kit, new-app (Node only)
  docs/              getting-started, make-it-yours, ai-setup, troubleshooting
  unison.config.json the one place for owner, repo and site addresses
```

## 1. What I port

| Part | From the source | Work on it |
| --- | --- | --- |
| Tokens | 290 tokens, light and dark | New prefix. The default blue is the source's neutral default, not its brand blue, so it stays. |
| Components | Button, Input, Select, Checkbox, Radio, Switch, Tabs, Navigation, Dialog, Drawer, Menu, Popover, Tooltip, Toast, Badge, Callout, Skeleton, Table, Empty/Loading/Error states, Icon | New prefix and demo text. Then each one is checked for states, keyboard, focus ring, RTL, dark and reduced motion. |
| Library | Data table (4 variants), Sidebar (5 variants), the preview site, icon and picture scripts, layout measuring | New demo data, all 18 pictures retaken. |
| Rules | `AGENTS.md`, `DESIGN.md` | Rewritten for one person or a small team. All taste rules stay. |
| Checks | Broken aliases, theme parity, contrast per kit, dark layers, Library rules, plugin freshness | Adds no-leaks and a check that the built token files are current (the source does not catch that today). |
| Plugin | start, use, change, new-project, inspire, review, doctor, contribute, plus the base skill that holds the rules and reference | Neutral wording, no private access steps, no named approver. |
| Figma script | Colour sync | Off by default. File key comes from an env var, and it is not part of `pnpm check`. |
| Docs site | Token browser, motion demos, accessibility, RTL and writing guides | Moved into a much smaller site. |

## 2. What I build new

- **Two kits.** `studio`: calm product UI, compact controls. `editorial`: marketing look, warm accent, larger type, softer corners. Both use the open fonts only, so they differ in colour, size, density and shape.
- **Dashboard page** in the Library, made only from Unison components and pieces. This needs a new Library kind, `page`, because normal pieces may not import components.
- **Docs site pages:** Getting started, Tokens, Components, Patterns, Motion, Arabic and RTL, Making a kit, Using with AI, Contributing, FAQ. English only in 0.1, with live Arabic examples.
- **Scripts:** `new-app`, `doctor`, `no-leaks`. `new-kit` is rewritten for the new folder layout.
- **Repo files:** README with screenshot, the four docs, CHANGELOG (0.1.0), LICENSE (MIT, "Unison contributors"), THIRD-PARTY-NOTICES, CONTRIBUTING, issue templates, the GitHub Action, HANDOVER.

## 3. What I drop

- The brand package, logos, brand colours and licensed fonts.
- Both product kits, and every product, roadmap, project and system page.
- The password gate, live addresses, Figma keys and the sync record.
- The board, locks, notes, decision log, work log, handoff files, milestones and roles.
- The architecture map and diagram tools. They describe the private setup and are heavy to install.
- The list of outside design resources. It is a team reading list, not part of the method.
- The third code font. Code uses the system monospace font, which leaves only Inter and IBM Plex Sans Arabic.
- The bundled motion review skill. Its repo is MIT, so it could be shipped, but a link stays current and keeps a person's name out of our files except as a credit.

## 4. What I rename

| From | To |
| --- | --- |
| CSS prefix, class names | `--un-`, `un-` |
| Package scope | `@unison/tokens`, `@unison/core`, `@unison/icons`, `@unison/kit-<id>` |
| Plugin and its commands | `unison`, `/unison:start` and so on |
| Built CSS file | `unison.css` |
| The Library's quality bar | "the Unison floor" |
| `data-kit`, `data-theme` | unchanged |

## 5. Demo data

The source's demo tables and one sidebar use real companies and public bodies, and real people's names. All of it goes. The replacement is one shared set of made-up names (Northwind, Acme Labs, Jane Doe), keeping the long and Arabic names that test the layout. Regional details such as currency and flight routes become neutral.

## 6. Changes to how it works, and why

1. **One real workspace.** One install at the root and one lockfile, instead of one per package.
2. **One Storybook.** It holds Core and every kit, with a kit switcher. One build, one output folder, and a new kit shows up by itself.
3. **Fonts from npm.** The source still loads them from a CDN in two places.
4. **Node `>=22.23.4`.** The site builder needs it. The source's looser range would break for strangers.
5. **`pnpm run doctor`, not `pnpm doctor`.** I tested it: pnpm has its own built-in `doctor`, which runs instead of ours and prints nothing. Docs will use the form that works.
6. **The no-leaks list is stored scrambled (hashed).** A plain list of forbidden names would itself publish them. A failure still shows the file, line and word.
7. **No real address in the repo.** `<owner>` and the site addresses live in `unison.config.json`. Change them once, run `pnpm tokens`, and everything follows.
8. **Neutral commit author**, set for this folder only. Otherwise a real name and work email would be public in the history.

## 7. How I prove it

1. `pnpm check` is green, including no-leaks on file contents and file names.
2. A second scan with the plain word list, kept outside the repo, over the files, the built sites and the commit history.
3. Clean-room test: `git clone` into a temp folder, `pnpm install`, `pnpm check`, then build the portal, Storybook and Library.
4. The same test in a Linux container, if Docker runs here.
5. `new-kit` and `new-app` are run in the clean copy, and the new app is built.
6. A look in the browser at the components, Library and docs site: light, dark, Arabic, phone width, keyboard.
7. The source folder is compared before and after, to show nothing changed there.

**Windows:** I can write for it (Node scripts only, safe paths and line endings) but cannot run it on this Mac. The GitHub Action will run the check on Windows, macOS and Linux, so the first real Windows result comes after publishing.

## 8. Order of work

1. Workspace, tokens, kits, check, no-leaks
2. Components and Storybook
3. Library and dashboard
4. Docs site
5. Plugin, new-kit, new-app, doctor
6. Docs, licences, HANDOVER
7. Proof, then one commit on `main`. No GitHub repo, push or deploy.

## 9. For the owner to decide

1. **Before building:** is this plan approved?
2. **Before publishing:** are you free to release this work under MIT? Once it is public, that cannot be taken back.
3. **Before publishing, not urgent:** "Unison" is also the name of a programming language and of a file sync tool, and the plain npm name is taken. This does not block a GitHub template. It matters if you later publish to npm or want to be easy to find.

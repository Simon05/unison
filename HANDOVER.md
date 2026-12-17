# Handover

For the Claude, or the person, who publishes and deploys Unison. Read this, then `AGENTS.md`. "The owner" is the person who asked for this work.

**State:** version 0.1.0, one commit on `main`, local only. No GitHub repo, no push and no deploy were done.

## 1. What is where

| Path | What it is |
| --- | --- |
| `unison.config.json` | GitHub owner, repo name and the three site addresses. The only place to change them |
| `tokens/` | The source of all values, DTCG JSON, and the resolver that lists the kits |
| `kits/studio`, `kits/editorial` | Two example looks: token values, a package and stories |
| `packages/tokens` | `@unison/tokens`: built CSS, JS, types and fonts. `dist/` is committed on purpose |
| `packages/core` | `@unison/core`: React components, and the Storybook for Core and all kits |
| `packages/icons` | `@unison/icons`: one `Icon` component over Hugeicons free |
| `library/` | Data table, Sidebar and Dashboard, as files to copy, with their pictures |
| `apps/portal` | The docs site, Astro Starlight |
| `apps/library` | The site that shows the Library |
| `plugins/unison`, `.claude-plugin/` | The agent plugin with 9 skills, and the marketplace file |
| `scripts/` | Builders, the check, doctor, new-kit, new-app, private name scan, optional Figma script |
| `docs/` | Guides for people who read on GitHub |
| `.github/` | The check on pull requests (Linux, macOS, Windows) and two issue forms |
| `PLAN.md` | The approved plan. Delete it before publishing if you like |

## 2. Commands and what you should see

Needs Node 22.23.4 or newer (24 is used here) and pnpm 10.

| Command | Ends with |
| --- | --- |
| `pnpm install` | `Done in …s using pnpm v10.28.0` |
| `pnpm run doctor` | `All good. Next: pnpm storybook` |
| `pnpm check` | `All checks passed.` |
| `pnpm typecheck` | `Done` for each package |
| `pnpm build:portal` | `12 page(s) built` |
| `pnpm build:storybook` | `Storybook build completed successfully` |
| `pnpm build:library` | `35 page(s) built` |
| `pnpm build` | All three |

To look at them: `pnpm portal` (4321), `pnpm storybook` (6006), `pnpm library` (4330). To look at a built folder: `pnpm --filter @unison/portal preview`, `pnpm --filter @unison/library preview`.

## 3. Publish on GitHub

1. Get a yes on the decisions in section 7.
2. In `unison.config.json` put the real owner in place of `<owner>`. If you know the three site addresses, put them there too.
3. Run `pnpm tokens`. The links in the sites, the plugin and its references follow. Run `pnpm check`.
4. `<owner>` also stands in text for people to read. Replace it there by hand: `docs/ai-setup.md`. `docs/getting-started.md` has `<you>/<your-repo>`, which is right as it is.
5. Commit, create the public repo, push.
6. In the GitHub settings turn on **Template repository**. "Use this template" in the README depends on it.
7. Look at the first run of the Check action. It is the first real test on Windows.

The commit author is neutral, set for this folder only (`git config --local`). A clone does not carry that, so set an author you want to be public before you commit.

## 4. Cloudflare Pages

Make three projects from the same repo. All are plain static files: no functions, no secrets, no login.

| | Docs | Storybook | Library |
| --- | --- | --- | --- |
| Project name, a suggestion | `unison-docs` | `unison-storybook` | `unison-library` |
| Root folder | repo root | repo root | repo root |
| Build command | `pnpm build:portal` | `pnpm build:storybook` | `pnpm build:library` |
| Output folder | `apps/portal/dist` | `packages/core/storybook-static` | `apps/library/dist` |
| Framework preset | None | None | None |
| Environment variables | none needed | none needed | none needed |

- **Node and pnpm:** Cloudflare reads `.nvmrc` for Node. If it picks another pnpm, set `PNPM_VERSION` to `10.28.0`. If it picks another Node, set `NODE_VERSION` to `24`.
- **Order:** the sites link to each other. Deploy once, put the real addresses in `unison.config.json`, run `pnpm tokens`, commit. The second deploy has the right links. Until then the links point at localhost.
- **Base URL:** each site works at the root of its own address. To serve one under a path, such as `example.com/docs/`, set `BASE_PATH=/docs` for the docs or the Library build. Storybook uses relative links and needs nothing.

## 5. The agent plugin

When the repo is public:

```bash
claude plugin marketplace add <owner>/unison
claude plugin install unison@unison
```

From a local folder it is `claude plugin marketplace add ./` in the repo. The plugin has no key and sends nothing. Its version follows the repo version through `pnpm tokens`.

## 6. Not done, and known limits

- **Linux was not tested.** Docker was not running on the test machine. The action will run it, and Cloudflare builds on Linux.
- **Windows was not tested.** Nothing here needs bash, paths and line endings are handled, and the action will run it on Windows. The first run may still find something.
- **Nothing is on npm.** The packages are private to the workspace. Apps live in `apps/` in the same repo. Publishing to npm needs a build step for `@unison/core`, which ships TypeScript source today.
- **The docs are in English only.** The examples in them also work in Arabic. Nobody who reads Arabic as a first language has checked the Arabic demo text.
- **No Figma file.** The script in `docs/figma.md` was tested against a stand-in for Figma, not in a real file.
- **Automatic tests** cover tokens, contrast, rules, layout of Library pieces and names. There are no unit tests for how the components behave.
- **Screen readers were not tried.**
- `pnpm doctor` without `run` is a command of pnpm itself and prints nothing. The docs say `pnpm run doctor`.
- Storybook makes a `storybook.lock` file with the date it first ran here. It is ignored by git. Its own comment suggests committing it, so do that if you want Storybook's command line to keep its history.
- A build prints a warning about large files for Storybook. That is normal.

## 7. The owner decides

1. **Release under MIT.** Is the owner free to publish this work? Once it is public, that cannot be taken back.
2. **The name.** "Unison" is also a programming language and a file sync tool, and the npm name `unison` is taken. Fine for a GitHub template. `docs/make-it-yours.md` says how to rename.
3. **The copyright line.** `LICENSE` says "Unison contributors". The owner may want a name there.
4. **The GitHub owner** and the site addresses.

## 8. The private name scan

`pnpm check` looks for private names in every file that git would publish. The list in `scripts/no-leaks.json` is scrambled, so it does not give the names away to a reader. A person who guesses a name can test the guess, so do not treat it as secret.

Once the owner is sure nothing private is left, the list can be emptied for the public version. People who use the template should put their own names there (`docs/make-it-yours.md`).

Final result:

```
$ node scripts/no-leaks.mjs --history
No-leaks: 310 files clean, 56 list entries, commit history clean.
```

A second scan used a plain word list kept outside the repo. It covered every committed file, the three built sites and the commit history. Every hit was an ordinary word: "noon" as a time of day in a demo, the Arabic word for "orders", and one English word inside Storybook's own code. The only real person named is the author of a skill we credit and link to, in `DESIGN.md` and `THIRD-PARTY-NOTICES.md`.

## 9. Clean-room test

`git clone` of this folder into an empty temp folder, on macOS with Node 24.3.0.

```
$ git clone
ok
$ pnpm install --frozen-lockfile
Done in 5.5s using pnpm v10.28.0
$ pnpm run doctor
✓ Node 24.3.0
✓ pnpm 10.28.0
✓ Packages installed
✓ Fonts: Inter and IBM Plex Sans Arabic
✓ Tokens are built and up to date
✓ Chrome found (for Library pictures)

All good. Next: pnpm storybook

$ pnpm check
✓ Tokens, aliases, themes, contrast
  Tokens: 290 tokens, 2 themes, 3 kits. 228 contrast pairs pass. Built files are current.

✓ Agent plugin references
  Unison plugin OK: 3 kits, 19 core components.

✓ Library pieces
  Library: 3 pieces, 10 variants, all pass the Unison floor.

✓ Rules in components and kits
  unison lint: 51 files, 0 errors, 1 warnings.

✓ Private names
  No-leaks: 310 files clean, 56 list entries.

All checks passed.

$ pnpm typecheck
packages/icons typecheck: Done
packages/core typecheck: Done
kits/editorial typecheck: Done
kits/studio typecheck: Done
library typecheck: Done
apps/library typecheck: Done
$ pnpm build:portal
12 page(s) built in 4.22s
exit 0
$ pnpm build:storybook
Storybook build completed successfully
exit 0
$ pnpm build:library
35 page(s) built in 3.43s
exit 0
$ git status --short
(nothing)
```

Also tried in clean copies, all fine:

- `pnpm new-kit harbour "Harbour" --density compact`, then install, tokens, check and typecheck. The kit showed up in Storybook and in the docs by itself.
- `pnpm new-app demo-app --kit harbour`, then build. Looked at in the browser, in Arabic, with a toast.
- The "make it yours" steps: another accent colour and one kit deleted. Check and all three builds passed.
- `claude plugin validate`, then marketplace add and install from the local folder: 9 skills.
- The docs and the Library built with `BASE_PATH` and served under that path.
- All 109 stories opened in three modes (Core in light, Studio in dark and right to left, Editorial at phone width): no errors and no sideways scroll.

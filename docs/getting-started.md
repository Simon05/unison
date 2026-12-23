# Your own copy of Unison

Only want to build something with Unison? You do not need this page: run `npx github:Simon05/unison my-app`.

This is for changing the system itself, or for sharing one look between several projects. From nothing to a running Storybook in five steps. Tested on macOS and Linux. On Windows, use WSL (see [troubleshooting](troubleshooting.md#windows)). Type the commands in a terminal, one at a time.

## 1. Get the code

On GitHub press **Use this template**, then:

```bash
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
```

You see:

```
Cloning into '<your-repo>'...
```

## 2. Get Node and pnpm

Install Node 24 from [nodejs.org](https://nodejs.org). Then:

```bash
corepack enable
node --version
pnpm --version
```

You see something like this. The first time, pnpm may ask to download itself. Say yes.

```
v24.3.0
10.28.0
```

## 3. Install

```bash
pnpm install
```

It ends with:

```
Done in 14s using pnpm v10.28.0
```

## 4. Check your computer

```bash
pnpm run doctor
```

You see:

```
✓ Node 24.3.0
✓ pnpm 10.28.0
✓ Packages installed
✓ Fonts: Inter and IBM Plex Sans Arabic
✓ Tokens are built and up to date
✓ Chrome found (for Library pictures)

All good. Next: pnpm storybook
```

A line with `✗` comes with its fix. Write `pnpm run doctor` with `run`: plain `pnpm doctor` is a different command.

## 5. Open Storybook

```bash
pnpm storybook
```

You see:

```
Local:   http://localhost:6006/
```

Your browser opens it. Use the toolbar at the top to change the kit, the theme and the direction. Press Ctrl and C in the terminal to stop.

## Next

[Make it yours](make-it-yours.md), [put out a version](make-it-yours.md#put-out-a-version), then start a project from it, in a folder next to this one:

```bash
pnpm new-app ../my-app
cd ../my-app
pnpm install
pnpm dev
```

It opens at http://localhost:5173.

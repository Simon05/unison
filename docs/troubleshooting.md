# When something goes wrong

In your own copy of Unison, start with `pnpm run doctor`. In a project, start with `pnpm unison status`.

## Node or pnpm

| You see | Do |
| --- | --- |
| `Unsupported engine` or a Node error | Install Node 24 from [nodejs.org](https://nodejs.org), open a new terminal |
| `pnpm: command not found` | `corepack enable`. If that is missing too: `npm install -g pnpm@10` |
| `corepack enable` says permission denied | On macOS and Linux: `sudo corepack enable`. On Windows: open the terminal as administrator |
| `pnpm doctor` prints nothing | That is pnpm's own command. Use `pnpm run doctor` |
| `ERR_PNPM_OUTDATED_LOCKFILE` | `pnpm install --no-frozen-lockfile`, then commit `pnpm-lock.yaml` |

Use pnpm only. npm and yarn do not understand this workspace.

## In a project

| You see | Do |
| --- | --- |
| `The locked unison/ folder was changed` | `git checkout -- unison`. Put your change in `src/brand/brand.css`, or make an own copy |
| `does not exist in Unison …` | The name is wrong or went away. All names: `unison/rules/TOKENS.md` |
| `is hard to read` | Take a darker or lighter brand colour |
| `Commit it first` | Save your work in Git, then update again |
| `does not fit this project yet` | Nothing was lost. Read what it names, then `pnpm unison update <version> --keep` and fix it |
| `cannot reach` | No internet, or a private repo you are not signed in to. The project still builds |
| Merge conflicts inside `unison/` | Never solve them by hand. Take one side, then run the update again |

## A port is in use

Another program uses the address. Close it, or choose another port:

```bash
pnpm --filter @unison/core exec storybook dev -p 6007
pnpm --filter @unison/portal exec astro dev --port 4322
```

The docs and the Library move to the next free port by themselves and print the address.

## Chrome is missing

Only `pnpm sync` needs it, to take the Library pictures. Install Chrome, or say where it is:

```bash
CHROME_PATH="/path/to/chrome" pnpm sync
```

On Windows, in PowerShell:

```powershell
$env:CHROME_PATH = "C:\path\to\chrome.exe"; pnpm sync
```

No Chrome at all? Run `pnpm tokens` and `pnpm check` instead. The pictures stay old, nothing else breaks.

## Windows

Windows is not tested. On native Windows, `pnpm check` can report `Library: out of date` even right after `pnpm tokens`. The safe path is WSL (Ubuntu), which works like Linux.

- Put the repo in a short path, such as `C:\code\unison`. Very long paths can fail.
- All scripts are Node scripts, so most things run without WSL. Only the check above is known to fail.
- If every file looks changed after cloning, run `git config core.autocrlf false` and clone again.

## A failed check

`pnpm check` runs six parts. A part with `✗` failed, and the lines under it say where.

| Message | Meaning | Do |
| --- | --- | --- |
| `contrast … needs 4.5` | Text is too hard to read on that surface, in the kit and theme it names | Point the token at a darker or lighter step |
| `alias … not found` | A token points at a name that does not exist | Correct the name between the braces |
| `… is missing in dark` | Light and dark do not have the same names | Add it to the other theme |
| `out of date` | A built file is older than its source | `pnpm tokens`, and commit the result |
| `Raw hex colour`, `Raw px value` | A value was typed by hand | Use the token the message suggests |
| `Physical direction` | `left` or `right` in the CSS | Use `inline-start` or `inline-end` |
| `note, … pictures show an older look` | Not a failure. A Library piece or its colours changed after its picture | `pnpm sync` when you have Chrome |
| `private name(s) found` | A word on the private list is in a file | Replace it. If it must stay, add the file and the word's hash to `allow` in `scripts/no-leaks.json` |

A line that is right for a special reason gets a comment: `/* unison-ignore: the reason */`.

## Still stuck

Open an issue with the bug form. Paste what `pnpm run doctor` says.

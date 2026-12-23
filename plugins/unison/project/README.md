# This folder is locked

It is an exact copy of one Unison version: the components, the looks this project uses, the rules and the check. `lock.json` says which version.

Do not edit anything here. The check that runs before every build stops when a file was changed, and an update replaces the whole folder.

| To change | Do this |
| --- | --- |
| Colours, fonts, sizes or corners | Edit `src/brand/brand.css` |
| One component, only in this project | `pnpm unison own Button`, then edit the copy in `src/pieces/` |
| Add a Library piece or another look | `pnpm unison add sidebar/two-level`, `pnpm unison add editorial` |
| See if a newer version is out | `pnpm unison status` |
| Move to a newer version, or back to an older one | `pnpm unison update`, `pnpm unison update 1.2.0` |

With the Claude Code plugin you can ask in your own words: `/unison:project`.

The project builds from this folder alone. It does not need the Unison repo.

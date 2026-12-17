# Make it yours

Do what you need, in any order. Run `pnpm tokens` and `pnpm check` after each part. A note about old Library pictures is fine: `pnpm sync` takes new ones when you are done.

## Change the brand colour

1. Open `tokens/core/theme.light.tokens.json` and find `accent`. It points at steps of the blue scale, such as `{color.blue.600}`.
2. Point it at another scale: teal, violet, orange, green, red, amber or sand.
3. Do the same in `theme.dark.tokens.json`.

Your exact brand colour is not there? Add a scale in `tokens/core/primitives.tokens.json`, or change the numbers of one you do not use. `node scripts/gen-primitives.mjs` shows how the scales are made.

If `pnpm check` says the contrast is too low, use a darker step. Do not change the check.

## Change the fonts

1. Add the font from npm: `pnpm --filter @unison/tokens add @fontsource/<font>`. Check its licence.
2. Import its weights in `packages/tokens/fonts.css`.
3. Put its name first in `font.family` in `tokens/core/typography.tokens.json`.

If you change Inter, also change the three preload lines in `apps/library/src/lib/fonts.ts`.

## Add a kit

Keep Core as it is and put your look in a kit. This is the better way if you have more than one product.

```bash
pnpm new-kit harbour "Harbour"
pnpm install
```

Change values in `kits/harbour/`, then use `data-kit="harbour"` on the html element.

## Set your addresses

`unison.config.json` holds the GitHub owner, the repo name and the address of each site. Change them there and run `pnpm tokens`. Nothing else holds an address.

## Change the name

You can keep the name Unison. To use your own, search and replace in the whole repo:

| Find | It is |
| --- | --- |
| `@unison/` | The package names |
| `--un-` and `un-` | The CSS prefix. Keep it if you can: it is short and neutral |
| `Unison` | The name in texts |
| `plugins/unison`, `skills/unison` | Folders of the agent plugin. Rename them too |
| `unison.css`, `unison.config.json` | File names |

Then run `pnpm install`, `pnpm tokens`, `pnpm check` and `pnpm build`. Replace the logo in `apps/portal/public/favicon.svg`, `apps/library/public/favicon.svg`, `apps/library/src/layouts/Base.astro` and `packages/core/.storybook/static/mark.svg`.

## Delete what you do not need

| You do not want | Delete | And |
| --- | --- | --- |
| An example kit | `kits/<id>/` | Its lines in `tokens/resolver.json`, under `kit` and `kitTheme`. For the Library dashboard, also its name in `library/pages/dashboard/overview/meta.json` |
| The docs site | `apps/portal/` | The `portal` scripts in `package.json` |
| A Library piece | Its folder in `library/` | Dashboard needs `sidebar/labelled-sections` |
| The agent plugin | Nothing | Do not install it. The check still uses its rules |
| The plan and handover notes | `PLAN.md`, `HANDOVER.md` | |

Keep `kits/studio`: `pnpm new-kit` uses it as its model.

## Protect your private names

The check can stop you from publishing a name by mistake, such as a customer. Empty `words` and `allow` in `scripts/no-leaks.json`, then add your own:

```bash
node scripts/no-leaks.mjs --add "Some Customer"
```

Only a scrambled form is saved, so the list itself gives nothing away. It protects against mistakes, not against someone who guesses names.

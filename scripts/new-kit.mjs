#!/usr/bin/env node
// Makes a new kit: a look of your own on top of Core.
// Usage: pnpm new-kit <id> "<Name>" [--density comfortable|compact]
// Writes kits/<id>/ and adds the kit to tokens/resolver.json. Storybook, the docs and the plugin find it by themselves.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = (m) => { console.error(`new-kit: ${m}\nUsage: pnpm new-kit <id> "<Name>" [--density comfortable|compact]`); process.exit(1); };
const args = process.argv.slice(2).filter((a) => a !== '--');
let density = 'comfortable';
const d = args.indexOf('--density');
if (d !== -1) density = args.splice(d, 2)[1];
const [id, name] = args;
if (!id || !name) fail('give an id and a name.');
if (!/^[a-z][a-z0-9-]*$/.test(id)) fail(`the id "${id}" may only have lowercase letters, digits and dashes, and starts with a letter.`);
if (/["\\<>{}`$]/.test(name)) fail('the name may not have quotes, brackets, backslashes, backticks or dollar signs.');
if (id === 'core') fail('"core" is the base itself. Pick another id.');
if (!['comfortable', 'compact'].includes(density)) fail('--density is comfortable or compact.');

const resolverPath = join(ROOT, 'tokens/resolver.json');
const resolver = JSON.parse(readFileSync(resolverPath, 'utf8'));
const dir = join(ROOT, 'kits', id);
if (resolver.modifiers.kit.contexts[id] || existsSync(dir)) fail(`there is already a kit "${id}". Pick another id.`);

const json = (v) => JSON.stringify(v, null, 2) + '\n';
const write = (rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); console.log(`  + kits/${id}/${rel}`); };
const px = (value) => ({ $value: { value, unit: 'px' } });

write('kit.tokens.json', json({
  $description: `Kit: ${name}. Values of existing Core tokens only, never new names. Anything you leave out stays as in Core.`,
  $extensions: { unison: { kit: id, name, density } },
  ...(density === 'compact' ? {
    control: { $type: 'dimension', height: { sm: px(28), md: px(32), lg: px(40) }, 'padding-inline': { sm: px(8), md: px(12), lg: px(16) } },
    table: { $type: 'dimension', 'row-height': px(36), 'cell-padding-inline': px(12) },
  } : {}),
}));
for (const theme of ['light', 'dark']) write(`theme.${theme}.tokens.json`, json({ $description: `Kit: ${name}, colours in the ${theme} theme. Copy a name from tokens/core/theme.${theme}.tokens.json and give it another value.` }));
// The studio kit is the model, so every kit has the same dependencies.
const model = JSON.parse(readFileSync(join(ROOT, 'kits/studio/package.json'), 'utf8'));
write('package.json', json({ ...model, name: `@unison/kit-${id}`, version: '0.1.0', description: `Kit: ${name}. Token values, plus room for components only this kit needs.` }));
write('tsconfig.json', readFileSync(join(ROOT, 'kits/studio/tsconfig.json'), 'utf8'));
write('src/index.ts', `// Components only the ${name} kit needs. Export each one here.\nexport {};\n`);
write('src/KitPreview.stories.tsx', `import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Callout, Input } from "@unison/core";

const meta = { title: "Kits/${name}", parameters: { layout: "padded" }, globals: { kit: "${id}" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Core components with the values of this kit. */
export const Overview: Story = {
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: "var(--un-layout-container-prose)" }}>
      <h1 className="un-text-heading-1" style={{ margin: 0 }}>${name}</h1>
      <Input label="Full name" hint="As on your passport." />
      <div className="sb-row"><Button>Save</Button><Button variant="secondary">Cancel</Button><Badge variant="success">Active</Badge></div>
      <Callout variant="info" title="Same components">Only the token values are different.</Callout>
    </div>
  ),
};

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: "var(--un-layout-container-prose)" }}>
      <h1 className="un-text-heading-1" style={{ margin: 0 }}>نظرة عامة</h1>
      <Input label="الاسم الكامل" hint="كما في جواز السفر." />
      <div className="sb-row"><Button>حفظ</Button><Button variant="secondary">إلغاء</Button></div>
    </div>
  ),
};
`);

resolver.modifiers.kit.contexts[id] = [`../kits/${id}/kit.tokens.json`];
resolver.modifiers.kitTheme.contexts[id] = { light: [`../kits/${id}/theme.light.tokens.json`], dark: [`../kits/${id}/theme.dark.tokens.json`] };
writeFileSync(resolverPath, json(resolver));
console.log(`  ~ tokens/resolver.json

The kit "${id}" is ready and looks like Core until you change a value. Next:
  1. pnpm install
  2. change values in kits/${id}/
  3. pnpm tokens
  4. pnpm check
See it in Storybook, or put data-kit="${id}" on the html element of an app.`);

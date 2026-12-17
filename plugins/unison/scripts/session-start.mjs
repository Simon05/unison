#!/usr/bin/env node
// SessionStart hook: tells Claude, in a few lines, whether this folder is the Unison repo, an app built on it, or
// neither. Local only, no network, and silent when Unison is not involved.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const json = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
const isRepo = (d) => existsSync(join(d, 'tokens/resolver.json')) && existsSync(join(d, 'unison.config.json'));
let repo = cwd;
while (!isRepo(repo) && dirname(repo) !== repo) repo = dirname(repo);
if (!isRepo(repo)) repo = null;

const pkg = json(join(cwd, 'package.json'));
const onUnison = Object.keys({ ...pkg?.dependencies, ...pkg?.devDependencies }).some((d) => d.startsWith('@unison/'));
const lines = [];
if (repo === cwd) lines.push('Unison: this folder is the Unison repo. Read AGENTS.md before any change and DESIGN.md before anything visual. Run `pnpm check` before every commit.');
else if (onUnison) {
  const html = ['index.html', 'src/index.html'].map((f) => join(cwd, f)).find(existsSync);
  const kit = html && /data-kit=["']([a-z0-9-]+)["']/.exec(readFileSync(html, 'utf8'))?.[1];
  lines.push(`Unison: this app is built on Unison${kit ? ` with the "${kit}" kit` : ''}.`, 'Use the unison skill before any UI work: Core components, semantic tokens, logical CSS, Arabic, dark mode, motion tokens.');
}
if (lines.length) {
  lines.push('Use short plain words unless the person writes like a developer. Start previews with scripts/preview.mjs of this plugin and stop them when done. /unison:start helps anyone unsure.');
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } }));
}

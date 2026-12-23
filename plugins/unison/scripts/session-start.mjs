#!/usr/bin/env node
// SessionStart hook: tells Claude, in a few lines, whether this folder is the Unison repo, a project built on it, or
// neither. Local only, no network, and silent when Unison is not involved.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const json = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
const up = (test) => { let d = cwd; while (!test(d) && dirname(d) !== d) d = dirname(d); return test(d) ? d : null; };
const lines = [];
const project = up((d) => existsSync(join(d, 'unison.json')) && existsSync(join(d, 'unison/lock.json')));
const pkg = json(join(cwd, 'package.json'));
if (existsSync(join(cwd, 'tokens/resolver.json')) && existsSync(join(cwd, 'unison.config.json'))) lines.push('Unison: this folder is the Unison repo. Read AGENTS.md before any change and DESIGN.md before anything visual. Run `pnpm check` before every commit.');
else if (project) {
  const [s, lock] = [json(join(project, 'unison.json')), json(join(project, 'unison/lock.json'))];
  lines.push(
    `Unison: this project uses Unison ${lock?.version} with the "${s?.kit ?? 'core'}" look. Its rules are in unison/rules/. They are the ones that count, also when the plugin is newer.`,
    'Never edit the locked unison/ folder. Changes only for this project and updates go through the project skill. Update only when the person asks.',
  );
  if (s?.own?.length) lines.push(`Components this project owns, in src/pieces/: ${s.own.map((o) => o.name).join(', ')}.`);
} else if (Object.keys({ ...pkg?.dependencies, ...pkg?.devDependencies }).some((d) => d.startsWith('@unison/'))) lines.push('Unison: this app is built on Unison. Use the unison skill before any UI work: Core components, semantic tokens, logical CSS, Arabic, dark mode, motion tokens.');
if (lines.length) {
  lines.push('Use short plain words unless the person writes like a developer. Start previews with scripts/preview.mjs of this plugin and stop them when done. /unison:start helps anyone unsure.');
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } }));
}

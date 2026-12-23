// Runs the plugin's rule check on Core and every kit, so the repo follows the rules it gives to apps.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const paths = ['packages/core/src', 'packages/icons/src', ...readdirSync(join(ROOT, 'kits')).map((k) => `kits/${k}/src`)].filter((p) => existsSync(join(ROOT, p)));
const r = spawnSync(process.execPath, [join(ROOT, 'plugins/unison/project/tools/lint.mjs'), ...paths, '--errors'], { cwd: ROOT, stdio: 'inherit' });
process.exit(r.status ?? 1);

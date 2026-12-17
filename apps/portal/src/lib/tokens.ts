import fs from 'node:fs';
import path from 'node:path';

export type Raw = any;
const read = (f: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), '../..', f), 'utf8'));
export const built = read('packages/tokens/dist/tokens.json') as { resolved: Record<string, Record<string, Raw>>; contrast: Raw };
export const core = built.resolved['core/light'];
export const cssVar = (k: string) => `--un-${k.replace(/\./g, '-')}`;
const size = (v: Raw) => `${v.value}${v.unit}`;
/** A token value in plain words. */
export function show(v: Raw): string {
  if (Array.isArray(v)) return typeof v[0] === 'number' ? `cubic-bezier(${v.join(', ')})` : typeof v[0] === 'string' ? v.join(', ') : `${v.length} layer${v.length > 1 ? 's' : ''}`;
  if (v && typeof v === 'object') {
    if (v.components) return `oklch(${v.components.map((n: number) => +n.toFixed(3)).join(' ')}${v.alpha !== undefined && v.alpha < 1 ? ` / ${v.alpha}` : ''})`;
    if (v.unit) return size(v);
    if (v.fontSize) return `${size(v.fontSize)}, ${v.fontWeight}, ${v.lineHeight}`;
    return Object.entries(v).map(([k, x]) => `${k} ${x}`).join(', ');
  }
  return String(v);
}

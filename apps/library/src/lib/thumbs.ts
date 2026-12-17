// Still pictures of every variant (made by scripts/library-thumbs.mjs), light and dark.
import type { Variant } from './library';

const files = import.meta.glob<string>('../../../../library/*/*/*/thumb{,-dark}.webp', { eager: true, query: '?url', import: 'default' });
export type Thumb = { light: string; dark: string } | null;

export function thumbOf(v: Pick<Variant, 'path'>): Thumb {
  const light = Object.entries(files).find(([k]) => k.endsWith(`${v.path}/thumb.webp`))?.[1];
  const dark = Object.entries(files).find(([k]) => k.endsWith(`${v.path}/thumb-dark.webp`))?.[1];
  return light ? { light, dark: dark ?? light } : null;
}

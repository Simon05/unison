// Reads the generated Library index (library/index.json, built by scripts/build-library.mjs).
import index from '../../../../library/index.json';
import config from '../../../../unison.config.json';

export type Variant = {
  id: string; name: string; tagline: string; summary: string; whenToUse: string; whenNotToUse?: string;
  goodFor: string[]; density?: string; tags?: string[]; motion?: string[]; accessibility?: string[];
  responsive?: string; options?: { id: string; label: string; values: string[]; default?: string }[];
  exceptions?: { value: string; why: string }[]; inspiration?: { url?: string; note?: string; image?: string };
  author: string; status: 'draft' | 'approved' | 'archived'; version: string; created: string;
  path: string; files: string[]; tokens: string[]; uses?: string[]; libraries: string[]; thumb: string | null;
};
export type Piece = { id: string; name: string; kind: string; category: string; summary: string; tags?: string[]; path: string; variants: Variant[] };

export const KINDS = index.kinds as Record<string, { label: string; folder: string; blurb: string }>;
export const CATEGORIES = index.categories as string[];
export const PIECES = (index.pieces as Piece[]).map((p) => ({ ...p, variants: p.variants.filter((v) => v.status !== 'archived') })).filter((p) => p.variants.length);
/** Kinds of screen a piece suits. Not kits: a piece takes on the kit of the project it lands in. */
export const GOOD_FOR = index.goodFor as Record<string, string>;
export const PORTAL = config.sites.portal.replace(/\/$/, '');
export const STORYBOOK = config.sites.storybook.replace(/\/$/, '');
/** An address on this site. Works at the root and under a base path (BASE_PATH in the build). */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const at = (path: string) => `${BASE}${path}`;

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const kindLabel = (k: string) => KINDS[k]?.label.replace(/s$/, '') ?? cap(k);

/** Folder of a variant's demo, as the preview frame looks it up. */
export const demoPath = (p: Piece, v: Variant) => `${KINDS[p.kind].folder}/${p.id}/${v.id}`;
export const defaultsOf = (v: Variant) => Object.fromEntries((v.options ?? []).map((o) => [o.id, o.default ?? o.values[0]]));
export const sentenceFor = (p: Piece, v: Variant) => `Use the Unison Library piece ${p.id}/${v.id} in this project`;

/** One icon per section (category), used in the sidebar and the Section filter. */
export const SECTION_ICON: Record<string, string> = {
  navigation: 'sidebar-left', data: 'bar-chart', forms: 'edit', feedback: 'bell', overlays: 'layers',
  layout: 'layout-columns', content: 'file', marketing: 'star', media: 'grid',
};
/** Pieces grouped by section, in the Library's section order. */
export const SECTIONS = CATEGORIES.map((id) => ({ id, label: cap(id), pieces: PIECES.filter((p) => p.category === id) })).filter((s) => s.pieces.length);

const DAY = 864e5;
const NEWEST = Math.max(...PIECES.flatMap((p) => p.variants.map((v) => Date.parse(v.created))));
/** New: the latest additions (less than 3 days older than the newest one), and only while that is under a month old. */
export const isNew = (v: Pick<Variant, 'created'>, now = Date.now()) => now - NEWEST < 30 * DAY && NEWEST - Date.parse(v.created) < 3 * DAY;

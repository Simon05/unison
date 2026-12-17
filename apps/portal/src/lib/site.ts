import config from '../../../../unison.config.json';

const trim = (s: string) => s.replace(/\/$/, '');
export const SITES = { storybook: trim(config.sites.storybook), library: trim(config.sites.library) };
/** The shared Figma file. Empty until it is published. */
export const FIGMA = (config as { figma?: string }).figma || null;
export const REPO = config.owner.startsWith('<') ? null : `https://github.com/${config.owner}/${config.repo}`;
/** An address on this site, with the base path in front. */
export const at = (path: string) => `${trim(import.meta.env.BASE_URL)}${path}`;

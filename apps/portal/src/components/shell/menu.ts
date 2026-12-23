// Reads Starlight's sidebar: the rows, the icon of each, and where the current page sits.
import { Books01Icon, Compass01Icon, ComponentIcon, File01Icon, Folder01Icon, HelpCircleIcon, PaintBoardIcon, Plug01Icon, Rocket01Icon, TokenCircleIcon } from '@hugeicons/core-free-icons';

export type Link = { type: 'link'; href: string; label: string; isCurrent: boolean };
export type Entry = Link | { type: 'group'; label: string; entries: Entry[] };

/** The group that sits apart, last. */
export const HELP = 'Help';
export const links = (e: Entry): Link[] => (e.type === 'link' ? [e] : e.entries.flatMap(links));

/** Group label of the current page, or null for a page on its own. */
export const groupOf = (menu: Entry[]) => {
  const e = menu.find((x) => links(x).some((l) => l.isCurrent));
  return e?.type === 'group' ? e.label : null;
};

const ICONS: [RegExp, typeof File01Icon][] = [
  [/\/getting-started\//, Rocket01Icon], [/\/projects\//, Folder01Icon], [/\/using-with-ai\//, Plug01Icon], [/\/making-a-kit\//, PaintBoardIcon],
  [/\/tokens\//, TokenCircleIcon], [/\/components\//, ComponentIcon],
];
const GROUP_ICONS: Record<string, typeof File01Icon> = { Guidelines: Compass01Icon, [HELP]: HelpCircleIcon };
export const iconFor = (e: Entry) => (e.type === 'group' ? GROUP_ICONS[e.label] ?? Books01Icon : ICONS.find(([re]) => re.test(e.href))?.[1] ?? File01Icon);

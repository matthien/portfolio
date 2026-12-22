export const site = {
  name: 'Matthew Thien',
  url: 'https://www.matthewthien.com',
  footer: 'Matthew Thien © 2026',
  /**
   * Thoughtscape's mini mat (no ruler or search), embedded on /thoughtscape.
   * It only allows itself to be framed by matthewthien.com and localhost:4321.
   */
  thoughtscapeUrl: 'https://thoughtscape-ecbw.vercel.app/embed',
  description:
    'Matthew Thien is a product designer who designs and builds products that make complicated things easier to understand.',
  bio: [
    'is a product designer who designs and builds products that make complicated things easier to understand.',
    'Currently working on Thoughtscape and solving problems at GMC Technologies. Previously, worked on products across Rocket Mortgage, Rocket Pro, and Hooked on Phonics.',
  ],
} as const;

export type NavItem = { label: string; href: string; sub?: boolean };

/**
 * `sub` links sit indented under the link before them (sidebar and menu
 * only), and only show while that link's section is open (see isSubOpen).
 */
export const nav: readonly NavItem[] = [
  { label: 'Work', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Thoughtscape', href: '/thoughtscape' },
  { label: 'Design System', href: '/thoughtscape/design-system', sub: true },
];

/** The nav with the case studies listed as subpage links under Work (the sidebar). */
export function navWithWork(work: readonly { label: string; href: string }[]): NavItem[] {
  const [first, ...rest] = nav;
  return [first, ...work.map((item) => ({ ...item, sub: true })), ...rest];
}

/**
 * "Work" stays active on case study pages (/work/[slug]). A link also stays
 * active on pages under it, so Thoughtscape is active on its Design System
 * page too, alongside the Design System link.
 */
export function isActive(href: string, pathname: string): boolean {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (href === '/') return path === '/' || path === '/work' || path.startsWith('/work/');
  return path === href || path.startsWith(`${href}/`);
}

/** The `sub` links that follow a link, which sit under it. */
function subsOf(href: string, items: readonly NavItem[]): readonly NavItem[] {
  const index = items.findIndex((item) => item.href === href && !item.sub);
  if (index < 0) return [];
  const end = items.findIndex((item, i) => i > index && !item.sub);
  return items.slice(index + 1, end < 0 ? undefined : end);
}

/**
 * The link for the page itself, for aria-current="page". Unlike isActive, a
 * parent isn't current on its subpages (Thoughtscape on its Design System,
 * Work on a case study).
 */
export function isCurrent(href: string, pathname: string, items: readonly NavItem[] = nav): boolean {
  if (!isActive(href, pathname)) return false;
  return !subsOf(href, items).some((item) => isActive(item.href, pathname));
}

/** A `sub` link shows while its parent link is active. */
export function isSubOpen(href: string, pathname: string, items: readonly NavItem[] = nav): boolean {
  const index = items.findIndex((item) => item.href === href);
  const parent = items.slice(0, index).findLast((item) => !item.sub);
  return parent ? isActive(parent.href, pathname) : false;
}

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

/**
 * `sub` links sit indented under the link before them (sidebar and menu
 * only), and only show while that link's section is open (see isSubOpen).
 */
export const nav: readonly { label: string; href: string; sub?: boolean }[] = [
  { label: 'Work', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Thoughtscape', href: '/thoughtscape' },
  { label: 'Design System', href: '/thoughtscape/design-system', sub: true },
];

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

/**
 * The link for the page itself, for aria-current="page". Unlike isActive, a
 * parent isn't current on its subpage (Thoughtscape on its Design System).
 */
export function isCurrent(href: string, pathname: string): boolean {
  if (!isActive(href, pathname)) return false;
  return !nav.some(
    (item) => item.href !== href && item.href.startsWith(`${href}/`) && isActive(item.href, pathname)
  );
}

/** A `sub` link shows while its parent's page, or a page under it, is open. */
export function isSubOpen(href: string, pathname: string): boolean {
  const index = nav.findIndex((item) => item.href === href);
  const parent = nav.slice(0, index).findLast((item) => !item.sub);
  if (!parent) return false;
  const path = pathname.replace(/\/+$/, '') || '/';
  return path === parent.href || path.startsWith(`${parent.href}/`);
}

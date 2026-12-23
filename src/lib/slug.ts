/** "Early Designs" -> "early-designs". Used for section anchors on case studies. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * The sections a case study's MDX lists in its "On this page" rail, in
 * order: every `<Eyebrow nav="...">`. The anchor comes from `nav`; the label
 * is the eyebrow's own text, as the reader sees it above the section, or
 * `rail` where that text says too little on its own ("Part 1"). Read
 * from the raw MDX so the rail and the anchors come from the same place.
 */
export function navSections(body: string): { id: string; label: string }[] {
  // Any attribute order, and nav="..." or nav={"..."} (the Keystatic editor may write either)
  const attr = (tag: string, name: string) =>
    tag.match(new RegExp(`\\s${name}=(?:"([^"]+)"|\\{"([^"]+)"\\})`))?.slice(1).find(Boolean);
  return [...body.matchAll(/<Eyebrow\b[^>]*?(?:\/>|>([^<]*)<\/Eyebrow>)/g)].flatMap(([tag, slot]) => {
    const nav = attr(tag, 'nav');
    if (!nav) return [];
    return [{ id: slugify(nav), label: attr(tag, 'rail') ?? attr(tag, 'text') ?? slot?.trim() ?? nav }];
  });
}

/** Rough word count of an MDX body, ignoring components, props and markup. */
export function countWords(body: string): number {
  const text = body
    .replace(/<[^>]*>/gs, ' ')
    .replace(/\{[^}]*\}/gs, ' ')
    .replace(/[#*_`>[\]()-]/g, ' ');
  return text.split(/\s+/).filter((word) => /[a-z0-9]/i.test(word)).length;
}

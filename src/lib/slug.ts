/** "Early Designs" -> "early-designs". Used for section anchors on case studies. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * The sections a case study's MDX lists in its section nav, in order:
 * every `<Eyebrow nav="...">`. Read from the raw MDX so the nav and the
 * anchors come from the same place.
 */
export function navSections(body: string): { id: string; label: string }[] {
  // Any attribute order, and nav="..." or nav={"..."} (the Keystatic editor may write either)
  const tags = body.matchAll(/<Eyebrow\b[^>]*?\snav=(?:"([^"]+)"|\{"([^"]+)"\})/g);
  return [...tags].map(([, plain, expr]) => plain ?? expr).map((label) => ({
    id: slugify(label),
    label,
  }));
}

/** Rough word count of an MDX body, ignoring components, props and markup. */
export function countWords(body: string): number {
  const text = body
    .replace(/<[^>]*>/gs, ' ')
    .replace(/\{[^}]*\}/gs, ' ')
    .replace(/[#*_`>[\]()-]/g, ' ');
  return text.split(/\s+/).filter((word) => /[a-z0-9]/i.test(word)).length;
}

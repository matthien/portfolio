/*
 * Ports a case study from the old Next.js portfolio into this site.
 *
 *   node scripts/port-case-study.mjs <old-slug> [replaces]
 *
 *   <old-slug>  The case study's name in the old site, e.g. rocket-pro-notifications.
 *               Reads content/<old-slug>.ts there and copies the files it uses
 *               from public/.
 *   [replaces]  Optional. An entry in src/content/work to take over, e.g.
 *               sample-project-1. Its title, tag, cover, hover video and order
 *               are kept, and that file is deleted. Without it, re-running on
 *               a case study that was already ported keeps those same fields
 *               from the existing .mdx.
 *
 * Writes src/content/work/<old-slug>.mdx and copies images and videos to
 * src/assets/work/<old-slug>/. The old site is read from ../portfolio, or from
 * the OLD_PORTFOLIO environment variable if it is set.
 *
 * The old site's data doesn't fully match Framer: it lacks the grey media
 * panels, captions, card icons and some sizes. Corrections measured on the
 * live Framer page go in scripts/case-study-fixes/<old-slug>.mjs (see the
 * README there), which this script applies on every run. Put corrections
 * there rather than in the MDX, because running the script again overwrites
 * the MDX.
 */
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oldRoot = path.resolve(process.env.OLD_PORTFOLIO ?? path.join(root, '..', 'portfolio'));
const [slug, replaces] = process.argv.slice(2);

if (!slug) {
  console.error('Usage: node scripts/port-case-study.mjs <old-slug> [replaces]');
  process.exit(1);
}

// Node 22.18+ runs the old .ts content files directly (types are stripped).
// The old repo's package.json has no "type", which Node warns about; it's harmless.
process.removeAllListeners('warning');
process.on('warning', (w) => w.code !== 'MODULE_TYPELESS_PACKAGE_JSON' && console.warn(w));
const mod = await import(pathToFileURL(path.join(oldRoot, 'content', `${slug}.ts`)).href);
const exports = Object.entries(mod);
const hero = exports.find(([name]) => name.endsWith('_HERO'))?.[1];
const sections = exports.find(
  ([name]) => name.endsWith('_SECTIONS') && !name.endsWith('_NAV_SECTIONS'),
)?.[1];
const navLabels = new Map(
  (exports.find(([name]) => name.endsWith('_NAV_SECTIONS'))?.[1] ?? []).map((s) => [s.id, s.label]),
);
if (!hero || !sections) throw new Error(`No *_HERO / *_SECTIONS exports in content/${slug}.ts`);

/* Corrections measured on the live Framer page, if this case study has any */
const fixesFile = path.join(root, 'scripts', 'case-study-fixes', `${slug}.mjs`);
const fixes = await import(pathToFileURL(fixesFile).href).then(
  (m) => m.default,
  (error) => {
    if (error.code === 'ERR_MODULE_NOT_FOUND' && error.url === pathToFileURL(fixesFile).href) return {};
    throw error;
  },
);
const mediaFixes = fixes.media ?? {};
const cardFixes = fixes.cards ?? {};
const used = new Set(); // fix keys that matched something, to flag stale ones

const workDir = path.join(root, 'src', 'content', 'work');
const assetDir = path.join(root, 'src', 'assets', 'work', slug);
const todos = [];

/* ---------- Assets ---------- */

const copied = new Map(); // old public path -> path relative to src/assets
const names = new Map(); // file name -> old public path, to catch collisions

/** Copies an old public/ file into src/assets/work/<slug>/ once, returns its new path. */
async function asset(src) {
  if (copied.has(src)) return copied.get(src);
  const name = path.basename(src);
  if (names.has(name) && names.get(name) !== src) {
    throw new Error(`Two assets are both named ${name}: ${names.get(name)} and ${src}`);
  }
  await mkdir(assetDir, { recursive: true });
  await copyFile(path.join(oldRoot, 'public', src), path.join(assetDir, name));
  names.set(name, src);
  copied.set(src, `work/${slug}/${name}`);
  return copied.get(src);
}

/* ---------- Text ---------- */

/** A string as a JS literal, for component props. */
const js = (value) => JSON.stringify(value);

/**
 * Straight quotes and apostrophes as curly ones, where the fixes ask
 * (`smartQuotes`), for pages whose Framer copy uses them.
 */
const curl = (value) =>
  !fixes.smartQuotes
    ? value
    : value
        .replace(/(\w)'/g, '$1’')
        .replace(/'(\w)/g, '‘$1')
        .replace(/"(?=\S)/g, '“')
        .replace(/"/g, '”');

/** Body copy, escaped for MDX. Keeps **bold**, the only inline style the old site used. */
const text = (value) =>
  curl(value)
    .replace(/[{}<>]/g, (char) => `\\${char}`)
    // A line that starts like a list or heading would turn into one.
    .replace(/^(\s*)(\d+)\. /gm, '$1$2\\. ')
    .replace(/^(\s*)([-+#>]) /gm, '$1\\$2 ');

/** "PROJECT OVERVIEW" -> "Project overview". The eyebrow style uppercases it anyway. */
const sentenceCase = (value) => value.charAt(0) + value.slice(1).toLowerCase();

/* ---------- Blocks ---------- */

/**
 * The props for one image or video: the old data, with any fix for that
 * file name laid over it. A fixed `height` replaces the ratio.
 */
async function mediaProps(media) {
  const name = path.basename(media.src);
  const fix = mediaFixes[name] ?? {};
  if (mediaFixes[name]) used.add(`media:${name}`);
  const props = { src: await asset(media.src), alt: media.label };
  const ratio = 'ratio' in fix ? fix.ratio : media.ratio; // a fix of null drops the old ratio
  if (fix.height) props.height = fix.height;
  else if (ratio) props.ratio = ratio;
  if (fix.tabletHeight) props.tabletHeight = fix.tabletHeight;
  const boxed = props.ratio || props.height || props.tabletHeight;
  if ((fix.fit ?? media.fit) === 'contain' && boxed) props.fit = 'contain';
  if (fix.caption ?? media.caption) props.caption = fix.caption ?? media.caption;
  if (fix.panel) props.panel = fix.panel;
  if (fix.radius) props.radius = fix.radius;
  if (fix.crop) props.crop = fix.crop;
  if (fix.max) props.max = fix.max;
  if (fix.labelCaption) props.labelCaption = true;
  return props;
}

async function figure(media, extra = {}) {
  if (!media.src) {
    todos.push(`missing asset: ${media.label}`);
    return `{/* TODO: no asset in the old site for "${media.label}" */}`;
  }
  const p = await mediaProps(media);
  const props = [`src=${js(p.src)}`, `alt={${js(p.alt)}}`];
  if (p.height) props.push(`height={${p.height}}`);
  if (p.ratio) props.push(`ratio={${p.ratio}}`);
  if (p.tabletHeight) props.push(`tabletHeight={${p.tabletHeight}}`);
  if (p.fit) props.push('fit="contain"');
  if (p.caption) props.push(`caption={${js(p.caption)}}`);
  if (p.labelCaption) props.push('labelCaption');
  if ((extra.width ?? media.width) === 'half') props.push('size="half"');
  if (p.radius) props.push(`radius={${p.radius}}`);
  if (p.crop) props.push(`crop={${js(p.crop)}}`);
  if (p.max) props.push(`max={${p.max}}`);
  if (p.panel === true) props.push('panel');
  else if (p.panel) props.push(`panel={${js(p.panel)}}`);
  return `<Figure ${props.join(' ')} />`;
}

async function block(b, section) {
  switch (b.kind) {
    case 'prose': {
      // A paragraph the fixes list as a note sits on a grey panel, in italics
      const note = fixes.notes?.find((start) => b.text.startsWith(start));
      if (note) {
        used.add(`notes:${note}`);
        return `<div class="cs-note">\n\n${text(b.text)}\n\n</div>`;
      }
      return text(b.text);
    }

    case 'media':
      return figure(b);

    case 'media-row': {
      const items = [];
      for (const item of b.items) {
        if (!item.src) {
          todos.push(`missing asset: ${item.label}`);
          continue;
        }
        items.push(await mediaProps(item));
      }
      return `<FigureRow items={${JSON.stringify(items, null, 2)}} />`;
    }

    case 'media-stack':
      return (await Promise.all(b.items.map((item) => figure(item)))).join('\n\n');

    case 'media-aside': {
      // With an `aside` fix: the first `lead` paragraphs run above, the rest
      // are quotes beside the image at the fixed size given.
      const aside = mediaFixes[path.basename(b.media.src ?? '')]?.aside;
      if (aside && b.media.src) {
        const p = await mediaProps(b.media);
        const lead = b.text.slice(0, aside.lead ?? 0).map(text);
        const quotes = b.text.slice(aside.lead ?? 0).map(curl);
        const props = [
          `src=${js(p.src)}`,
          `alt={${js(p.alt)}}`,
          `width={${aside.width}}`,
          `height={${aside.height}}`,
          `quotes={${js(quotes)}}`,
        ];
        return [...lead, `<MediaAside ${props.join(' ')} />`].join('\n\n');
      }
      return [await figure(b.media), ...b.text.map(text)].join('\n\n');
    }

    case 'code':
      return '```\n' + b.text + '\n```';

    case 'callout':
      return `<Callout>\n\n${text(b.text)}\n\n</Callout>`;

    case 'cards': {
      const items = b.items.map(({ label, title, body, tint }) => {
        const fix = cardFixes[title] ?? {};
        if (cardFixes[title]) used.add(`cards:${title}`);
        return {
          ...(label && { label }),
          title: curl(title),
          ...(body && { body: curl(body) }),
          ...(tint && { tint }),
          ...(fix.icon && { icon: fix.icon }),
        };
      });
      // A fix on any card in the row can set the row's stack, outline and gap.
      const rowFix = (key) => b.items.map((item) => cardFixes[item.title]?.[key]).find((v) => v !== undefined);
      const stack = rowFix('stack') ?? b.stack !== false;
      const props = [
        b.size !== 'lg' && 'size="sm"',
        !stack && 'stack={false}',
        b.bodyTone === 'secondary' && 'muted',
        rowFix('outline') && 'outline',
        rowFix('gap') && `gap={${rowFix('gap')}}`,
        rowFix('cols') && `cols={${js(rowFix('cols'))}}`,
        rowFix('max') && `max={${rowFix('max')}}`,
        rowFix('above') !== undefined && `above={${rowFix('above')}}`,
        rowFix('titleMin') && `titleMin={${rowFix('titleMin')}}`,
      ].filter(Boolean);
      return `<Cards${props.map((p) => ` ${p}`).join('')} items={${JSON.stringify(items, null, 2)}} />`;
    }

    case 'list': {
      const hasMedia = b.items.some((item) => item.media);
      const line = (item) =>
        item.term ? `**${text(item.term)}** ${text(item.description)}` : text(item.description);
      // Numbered: the term on its own line, the description below it.
      if (!hasMedia && b.ordered) {
        return b.items
          .map((item, i) =>
            item.term
              ? `${i + 1}. **${text(item.term)}**\n\n   ${text(item.description)}`
              : `${i + 1}. ${text(item.description)}`,
          )
          .join('\n\n');
      }
      if (!hasMedia && b.bulleted) {
        return b.items.map((item) => `- ${line(item)}`).join('\n');
      }
      // Plain list: a bold term on its own line, its description below.
      const parts = [];
      for (const item of b.items) {
        if (item.term) parts.push(`<p class="term">**${text(item.term)}**</p>`, text(item.description));
        else parts.push(text(item.description));
        if (item.media) parts.push(await figure(item.media));
      }
      return parts.join('\n\n');
    }

    // Three layouts, each wrapped so the group carries Framer's spacing (see global.css):
    //   items with media  -> feature rows, text beside the media (.features)
    //   fix says 'terms'  -> bold 16px terms, everything 16px apart (.terms)
    //   otherwise         -> headings with descriptions (.definitions)
    case 'definitions': {
      if (b.items.some((item) => item.media)) {
        const rows = [];
        for (const item of b.items) {
          if (!item.media?.src) {
            todos.push(`feature without media: ${item.term}`);
            continue;
          }
          const p = await mediaProps(item.media);
          const props = [`title={${js(item.term)}}`, `src=${js(p.src)}`, `alt={${js(p.alt)}}`];
          if (p.ratio) props.push(`ratio={${p.ratio}}`);
          if (p.fit) props.push('fit="contain"');
          if (p.radius) props.push(`radius={${p.radius}}`);
          rows.push(`<Feature ${props.join(' ')}>\n\n${text(item.description)}\n\n</Feature>`);
        }
        return `<div class="features">\n\n${rows.join('\n\n')}\n\n</div>`;
      }
      if (fixes.definitions?.[section.eyebrow] === 'terms') {
        used.add(`definitions:${section.eyebrow}`);
        const parts = b.items.flatMap((item) => [`<p class="term">**${text(item.term)}**</p>`, text(item.description)]);
        return `<div class="terms">\n\n${parts.join('\n\n')}\n\n</div>`;
      }
      const parts = [];
      for (const item of b.items) {
        parts.push(`### ${text(item.term)}`, text(item.description));
        if (item.media) parts.push(await figure(item.media));
      }
      return `<div class="definitions">\n\n${parts.join('\n\n')}\n\n</div>`;
    }

    case 'columns':
      return b.columns
        .map((col) => `### ${text(col.heading)}\n\n${col.items.map((i) => `- ${text(i)}`).join('\n')}`)
        .join('\n\n');

    case 'cta': {
      // Keyed by label; `above` is the space above it in px
      const fix = fixes.ctas?.[b.label];
      if (fix) used.add(`ctas:${b.label}`);
      const above = fix?.above !== undefined ? ` above={${fix.above}}` : '';
      return `<Cta href=${js(b.href)} label={${js(b.label)}}${above} />`;
    }

    // The case study page draws its own dividers and next-project link.
    case 'divider':
    case 'next-project':
      return '';

    default:
      todos.push(`unknown block kind: ${b.kind}`);
      return `{/* TODO: "${b.kind}" block not converted */}`;
  }
}

/* ---------- Body ---------- */

const body = [];


for (const section of sections) {
  // A card row whose fix says `merge` takes in the card rows straight after it,
  // so they can lay out as one grid.
  const sectionBlocks = [];
  for (const b of (section.blocks ?? []).filter((b) => !fixes.skipBlock?.(b, section))) {
    const prev = sectionBlocks.at(-1);
    if (b.kind === 'cards' && prev?.kind === 'cards' && prev.items.some((i) => cardFixes[i.title]?.merge)) {
      prev.items.push(...b.items);
      continue;
    }
    sectionBlocks.push(b.kind === 'cards' ? { ...b, items: [...b.items] } : b);
  }
  const blocks = (await Promise.all(sectionBlocks.map((b) => block(b, section)))).filter(Boolean);
  // Sections that only held a divider or next-project card have nothing left.
  if (!section.heading && !section.intro && blocks.length === 0) continue;

  const nav = section.id && navLabels.get(section.id);
  const navProp = nav ? ` nav=${js(nav)}` : '';
  // A section without an eyebrow (a lone callout, say) starts straight with its blocks.
  const parts = section.eyebrow
    ? [`<Eyebrow${navProp}>${text(sentenceCase(section.eyebrow))}</Eyebrow>`]
    : [];
  if (section.heading) parts.push(`## ${text(section.heading)}`);
  if (section.intro) parts.push(text(section.intro));
  // Padding and gap, [phone, tablet, desktop]: this section's fix, else the
  // page's defaults. Only values that differ from Section.astro's own
  // defaults are written out.
  const sectionFix = fixes.sections?.[section.eyebrow ?? ''] ?? {};
  if (fixes.sections?.[section.eyebrow ?? '']) used.add(`sections:${section.eyebrow ?? ''}`);
  const pad = sectionFix.pad ?? fixes.sectionDefaults?.pad;
  const gap = sectionFix.gap ?? fixes.sectionDefaults?.gap;
  const props = [
    pad && String(pad) !== '32,32,48' && `pad={${js(pad)}}`,
    gap && String(gap) !== '48,48,48' && `gap={${js(gap)}}`,
    ...['tabletMax', 'wideMax', 'textMax'].map((key) => {
      const value = sectionFix[key] ?? fixes.sectionDefaults?.[key];
      return value && `${key}={${value}}`;
    }),
  ].filter(Boolean);
  const open = `<Section${props.map((p) => ` ${p}`).join('')}>`;
  body.push([open, ...parts, ...blocks, '</Section>'].join('\n\n'));
}

/* ---------- Frontmatter ---------- */

/** Reads the simple `key: value` frontmatter of the entry being replaced. */
async function readFrontmatter(file) {
  const source = await readFile(file, 'utf8');
  const block = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const data = {};
  for (const line of block.split(/\r?\n/)) {
    const match = line.match(/^(\w+):\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if (/^".*"$/.test(value)) value = JSON.parse(value);
    else if (/^'.*'$/.test(value)) value = value.slice(1, -1);
    data[match[1]] = value;
  }
  return data;
}

const outFile = path.join(workDir, `${slug}.mdx`);
const keptFrom = replaces ? path.join(workDir, `${replaces}.md`) : outFile;
const kept = await readFrontmatter(keptFrom).catch(() => ({}));
const meta = Object.fromEntries(
  (hero.meta ?? []).map(({ label, values }) => [label.toLowerCase(), values.join(', ')]),
);

// The hero image, in its colored panel when the old site had one.
let heroImage;
if (hero.media?.src && !hero.media.src.endsWith('.mp4')) {
  heroImage = `../../assets/${await asset(hero.media.src)}`;
}
// A video hero plays edge to edge, sized by its ratio.
const heroVideo = hero.media?.src?.endsWith('.mp4') ? await asset(hero.media.src) : undefined;
const band = hero.media?.band;

const frontmatter = {
  title: kept.title ?? hero.title,
  heading: hero.title,
  tag: kept.tag ?? 'Case study',
  client: kept.client,
  cover: kept.cover ?? heroImage,
  hoverVideo: kept.hoverVideo,
  order: Number(kept.order ?? 99),
  readTime: hero.readTime,
  wordCount: hero.wordCount,
  heroImage,
  heroAlt: (heroImage || heroVideo) && hero.media.label,
  heroBand: heroImage && band?.color,
  heroBandHeight: heroImage && band?.height,
  // The old site's "desktop" is 1200px up; without it the height applies from 1440px
  heroBandFrom: heroImage && band?.height && band.from === 'desktop' ? 'desktop' : undefined,
  heroVideo,
  heroRatio: heroVideo && hero.media.ratio,
  heroCta: hero.cta && { label: hero.cta.label, href: hero.cta.href },
  heroEmbed: hero.videoEmbed?.src,
  heroEmbedTitle: hero.videoEmbed?.title,
  role: meta.role,
  tools: meta.tools,
  timeline: meta.timeline,
  team: meta.team,
  sectionGap: fixes.sectionDefaults?.gap,
  // Fields the old data doesn't have: column, client, cardTitle, tags, ...
  ...fixes.frontmatter,
};

const yaml = Object.entries(frontmatter)
  .filter(([, value]) => value !== undefined && value !== '')
  .map(([key, value]) => `${key}: ${typeof value === 'number' ? value : js(value)}`)
  .join('\n');

/* ---------- Copy fixes, and fixes that matched nothing ---------- */

let mdxBody = body.join('\n\n');
for (const [from, to] of fixes.text ?? []) {
  if (mdxBody.includes(from)) mdxBody = mdxBody.replaceAll(from, to);
  else todos.push(`text fix found nothing to replace: "${from.slice(0, 60)}"`);
}
for (const name of Object.keys(mediaFixes)) {
  if (!used.has(`media:${name}`)) todos.push(`media fix matches no asset: ${name}`);
}
for (const title of Object.keys(cardFixes)) {
  if (!used.has(`cards:${title}`)) todos.push(`card fix matches no card: ${title}`);
}
for (const eyebrow of Object.keys(fixes.definitions ?? {})) {
  if (!used.has(`definitions:${eyebrow}`)) todos.push(`definitions fix matches no section: ${eyebrow}`);
}
for (const label of Object.keys(fixes.ctas ?? {})) {
  if (!used.has(`ctas:${label}`)) todos.push(`cta fix matches no button: ${label}`);
}
for (const start of fixes.notes ?? []) {
  if (!used.has(`notes:${start}`)) todos.push(`note fix matches no paragraph: "${start}"`);
}
for (const eyebrow of Object.keys(fixes.sections ?? {})) {
  if (!used.has(`sections:${eyebrow}`)) todos.push(`section fix matches no section: ${eyebrow}`);
}

/* ---------- Write ---------- */

await writeFile(outFile, `---\n${yaml}\n---\n\n${mdxBody}\n`);
if (replaces && replaces !== slug) await rm(path.join(workDir, `${replaces}.md`));

console.log(`Wrote src/content/work/${slug}.mdx`);
console.log(`Copied ${copied.size} file(s) to src/assets/work/${slug}/`);
if (Object.keys(fixes).length) console.log(`Applied scripts/case-study-fixes/${slug}.mjs`);
if (replaces) console.log(`Replaced src/content/work/${replaces}.md`);
if (todos.length) console.log(`\nNeeds a look:\n${todos.map((t) => `  - ${t}`).join('\n')}`);

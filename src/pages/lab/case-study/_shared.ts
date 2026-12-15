/*
 * Shared data for the case study design prototypes in this folder. Each
 * variant renders the same real case study (Rocket Pro Notifications) with
 * the same body components as /work/[slug], so only the page frame differs.
 * Files starting with "_" are not routes.
 */
import { getCollection, render } from 'astro:content';
import Section from '../../../components/case-study/Section.astro';
import Figure from '../../../components/case-study/Figure.astro';
import FigureRow from '../../../components/case-study/FigureRow.astro';
import Cards from '../../../components/case-study/Cards.astro';
import Callout from '../../../components/case-study/Callout.astro';
import Eyebrow from '../../../components/case-study/Eyebrow.astro';
import Cta from '../../../components/case-study/Cta.astro';
import Feature from '../../../components/case-study/Feature.astro';
import MediaAside from '../../../components/case-study/MediaAside.astro';
import Steps from '../../../components/case-study/Steps.astro';
import Compare from '../../../components/case-study/Compare.astro';
import QuoteCards from '../../../components/case-study/QuoteCards.astro';
import Statement from '../../../components/case-study/Statement.astro';
import Carousel from '../../../components/case-study/Carousel.astro';
import BeforeAfter from '../../../components/case-study/BeforeAfter.astro';
import { countWords, navSections } from '../../../lib/slug';

export const components = {
  Section,
  Figure,
  FigureRow,
  Cards,
  Callout,
  Eyebrow,
  Cta,
  Feature,
  MediaAside,
  Steps,
  Compare,
  QuoteCards,
  Statement,
  Carousel,
  BeforeAfter,
};

export const variants = [
  {
    slug: 'steps',
    name: 'Story in steps',
    sidebar: false,
    summary:
      'Second round. The story as short steps beside a stage that stays put and changes with each step: red for the product, grey for the process.',
  },
  {
    slug: 'drawer',
    name: 'Drawer',
    sidebar: true,
    summary:
      "The site sidebar stays. On a case study, the Work link opens into the study's sections, so the section nav lives inside the main nav.",
  },
  {
    slug: 'margin',
    name: 'Margin rail',
    sidebar: true,
    summary:
      'Sidebar on the left, a sticky rail on the right with the project facts and a contents list whose line fills as you read.',
  },
  {
    slug: 'spec',
    name: 'Spec sheet',
    sidebar: true,
    summary:
      "Sidebar, then the page as one label / content table: every section's eyebrow hangs in a left gutter and sticks while you read it.",
  },
  {
    slug: 'handoff',
    name: 'Handoff',
    sidebar: true,
    summary:
      "The site sidebar, until the headline scrolls away: then its text animates out and the Margin rail's facts and contents take its place.",
  },
  {
    slug: 'cover',
    name: 'Cover',
    sidebar: false,
    summary:
      "A full-screen cover in the project's color with the hero image straddling its edge, a narrow reading column, and a floating section pill.",
  },
  {
    slug: 'split',
    name: 'Split',
    sidebar: false,
    summary:
      'Two panes: a tinted panel holding the title, facts and contents stays put on the left while the story scrolls on the right.',
  },
] as const;

export async function loadCaseStudy(id = 'rocket-pro-notifications') {
  const work = (await getCollection('work'))
    .filter((entry) => !entry.data.link)
    .sort((a, b) => a.data.order - b.data.order);
  const index = work.findIndex((entry) => entry.id === id);
  const entry = work[index];
  if (!entry) throw new Error(`No case study "${id}"`);
  const next = work.find((w) => w.id === entry.data.next) ?? work[(index + 1) % work.length];

  const data = entry.data;
  const { Content } = await render(entry);
  const words = countWords(entry.body ?? '');

  return {
    entry,
    data,
    Content,
    next,
    title: data.heading ?? data.title,
    readTime: data.readTime ?? `${Math.max(1, Math.round(words / 200))}m read`,
    wordCount: data.wordCount ?? `${words} words`,
    meta: [
      { label: 'Role', value: data.role },
      { label: 'Tools', value: data.tools },
      { label: 'Timeline', value: data.timeline },
      { label: 'Team', value: data.team },
    ].filter((item): item is { label: string; value: string } => Boolean(item.value)),
    sections: navSections(entry.body ?? ''),
    heroImage: data.heroImage ?? data.cover,
    heroAlt: data.heroImage ? (data.heroAlt ?? '') : (data.coverAlt ?? ''),
    /** The project's color, from its hero panel. */
    color: data.heroBand ?? '#f5f5f5',
  };
}

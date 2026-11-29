/*
 * Thoughtscape: where the old site's data differs from the live Framer page
 * (matthewthien.com/thoughtscape), measured 2026-11-27 at 390, 1000, 1300
 * and 1920px wide.
 *
 * Not copied: Framer's 1440–1599px breakpoint leaves out the Solution
 * paragraph ("Thoughtscape is a single canvas…"), so there everything below
 * it sits 88px higher. It shows at every other width, so this is a Framer
 * slip, not a design choice.
 */
export default {
  frontmatter: {
    // Live's "Next project" card here is Notifications, not the next by order
    next: 'rocket-pro-notifications',
    // ...and it narrows to 840px from 1440px while the body stays full width
    nextMax: 840,
    // Paragraphs here sit 20px apart, not the usual 16
    paragraphGap: 20,
  },

  // On tablets every body section is capped at 720px, left-aligned
  sectionDefaults: { tabletMax: 720 },
  sections: {
    // Everything in Next Steps sits 16px apart
    'NEXT STEPS': { gap: [16, 16, 16] },
  },
  definitions: { 'NEXT STEPS': 'terms' },

  media: {
    // 494px tall at every width, cropped
    '02-context-goodreads-and-letterboxd-app-screens-side-by-sid.png': { height: 494, radius: 4 },
    'thoughtscape-canvas.mp4': { radius: 4 },
    '05-design-decisions-canvas-layout-browsing-view.mp4': { radius: 4 },
    '06-design-decisions-admin-mode-dragging-entries.mp4': { radius: 4 },
    '07-design-decisions-review-detail.mp4': { radius: 4 },
  },
};

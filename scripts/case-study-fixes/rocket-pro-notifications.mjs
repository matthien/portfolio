/*
 * Rocket Pro Notifications: where the old site's data differs from the live
 * Framer page (matthewthien.com/rocket-pro-notifications), measured 2026-11-27.
 */
export default {
  // As the "Next project" card on Thoughtscape shows it
  frontmatter: {
    client: 'Rocket Mortgage',
    cardTitle: 'Designing a Notification System for Mortgage Brokers',
    tags: ['Web', 'Product design'],
  },

  text: [
    [
      'This notification system would live on their web portal that is accessible to 25,000+ mortgage brokers.',
      '**This notification system would be shipped and built with my explorations as the foundation.** It is accessible to 25,000+ mortgage brokers across America.',
    ],
  ],

  // On tablets (810-1199px) Framer caps the first four sections at 720px;
  // the rest run the full width
  sections: {
    'PROJECT OVERVIEW': { tabletMax: 720 },
    CONTEXT: { tabletMax: 720 },
    PROBLEM: { tabletMax: 720 },
    'GOING DEEPER': { tabletMax: 720 },
  },

  media: {
    // Project Overview and Final Design: the video sits on a grey panel
    'notification-panel-walkthrough.mp4': { panel: true },
    '05-going-deeper-a-broker-s-inbox-every-email-looking-alike.png': { panel: true },
    // 216px and 150px tall at every width, the image contained inside
    '08-design-justification-bucketed-view-and-full-view-side-by-side.png': { height: 216 },
    '11-test-results-participant-preference-across-the-five-sessions.png': { height: 150 },
    '09-testing-design-1-all-notifications.jpg': { caption: '**Design 1:** All notifications' },
    '10-testing-design-2-tabbed-notifications.png': { caption: '**Design 2:** Tabbed notifications' },
  },

  cards: {
    // The old data keeps the Ideation cards side by side on phones; live stacks them
    'Web Portal': { icon: 'yes', stack: true },
    Email: { icon: 'yes' },
    'SMS Messaging': { icon: 'no', stack: true },
    'Mobile App': { icon: 'no' },
  },
};

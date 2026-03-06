/**
 * Instagram DOM selectors for content hiding/locking.
 * Last verified: March 2026. Instagram changes DOM frequently; update as needed.
 * Strategy: use aria-label, role, and data-testid where possible; fallbacks for class patterns.
 */

const DFSelectors = {
  // Navigation: main bottom/side nav tabs
  nav: {
    home: [
      'a[href="/"]',
      'a[aria-label="Home"]',
      'span[aria-label="Home"]',
    ],
    reels: [
      'a[href="/reels/"]',
      'a[aria-label="Reels"]',
      'span[aria-label="Reels"]',
    ],
    messages: [
      'a[href="/direct/inbox/"]',
      'a[aria-label="Messenger"]',
      'a[aria-label="Messages"]',
      'span[aria-label="Messenger"]',
    ],
    explore: [
      'a[href="/explore/"]',
      'a[aria-label="Explore"]',
      'span[aria-label="Explore"]',
    ],
    profile: [
      'a[href*="/"][aria-label="Profile"]',
      'span[aria-label="Profile"]',
      'a[href="#"]', // fallback: last nav item is often profile
    ],
  },

  // Feed: post containers (articles)
  feedPosts: [
    'article[role="presentation"]',
    'article',
    'div[role="presentation"] div[class*="x1lliihq"]',
  ],

  // Reels: reel containers / video blocks
  reels: [
    'div[role="presentation"] video',
    'section video',
    'div[class*="reel"]',
  ],

  // Stories: story ring / story container at top
  storiesBar: [
    'div[role="menu"]',
    'div[aria-label="Stories"]',
    'section div[class*="story"]',
    'header + div div[role="button"]',
  ],

  // Single story viewer (when opened)
  storyViewer: [
    'div[role="presentation"] div[style*="border-radius: 50%"]',
    'section[aria-label="Story"]',
  ],

  // DM: media inside direct messages
  dmMedia: [
    'div[role="button"] img',
    'div[role="button"] video',
    'div[class*="message"] img',
    'div[class*="message"] video',
  ],

  // Helpers: try first selector that matches
  queryOne(selectorList, root = document) {
    for (const sel of selectorList) {
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (_) {}
    }
    return null;
  },

  queryAll(selectorList, root = document) {
    const out = new Set();
    for (const sel of selectorList) {
      try {
        root.querySelectorAll(sel).forEach((el) => out.add(el));
      } catch (_) {}
      if (out.size) return [...out];
    }
    return [];
  },

  // All nav link containers (to hide everything except Messages in DM Only mode)
  getAllNavLinks(root = document) {
    const links = [];
    const selectors = [
      ...this.nav.home,
      ...this.nav.reels,
      ...this.nav.explore,
      ...this.nav.profile,
    ];
    for (const sel of selectors) {
      try {
        root.querySelectorAll(sel).forEach((el) => links.push(el));
      } catch (_) {}
    }
    return [...new Set(links)];
  },

  getMessagesNavLink(root = document) {
    return this.queryOne(this.nav.messages, root);
  },
};

window.DFSelectors = DFSelectors;

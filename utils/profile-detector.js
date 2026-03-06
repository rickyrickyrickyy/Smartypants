/**
 * Detect current Instagram username from the page (DOM or meta).
 * Used to load the right profile and trigger onboarding for new users.
 */

const DFProfileDetector = {
  /** Try to get username from common DOM patterns */
  getUsernameFromDOM() {
    // Profile link in nav often contains username
    const profileLink = document.querySelector('a[href^="/"][href*="/"]');
    if (profileLink) {
      const href = profileLink.getAttribute('href') || '';
      const match = href.match(/^\/([^/]+)\/?/);
      if (match && match[1] && !['explore', 'reels', 'direct', 'accounts', 'stories'].includes(match[1])) {
        return match[1];
      }
    }
    // Meta property
    const meta = document.querySelector('meta[property="og:url"]');
    if (meta) {
      const url = meta.getAttribute('content') || '';
      const m = url.match(/instagram\.com\/([^/]+)/);
      if (m && m[1] && m[1] !== 'p' && m[1] !== 'reel' && m[1] !== 'stories') return m[1];
    }
    // SharedData in script tag (Instagram often embeds config)
    try {
      const scripts = document.querySelectorAll('script[type="application/json"]');
      for (const s of scripts) {
        const text = s.textContent || '';
        if (text.includes('viewer') || text.includes('username')) {
          const parsed = JSON.parse(text);
          const user = parsed?.viewer?.username || parsed?.config?.viewer?.username;
          if (user) return user;
        }
      }
    } catch (_) {}
    // Fallback: look for link with /username/ in sidebar or nav
    const links = document.querySelectorAll('a[href^="/"]');
    for (const a of links) {
      const h = (a.getAttribute('href') || '').replace(/^\//, '').split('/')[0];
      if (h && h.length > 1 && h.length < 30 && !/^[a-z-]+$/.test(h) === false) {
        const bad = ['explore', 'reels', 'direct', 'accounts', 'stories', 'p', 'reel'];
        if (!bad.includes(h)) return h;
      }
    }
    return null;
  },

  /** Poll until we have a username or give up (e.g. not logged in) */
  async detectWithRetry(maxWaitMs = 5000) {
    const start = Date.now();
    while (Date.now() - start < maxWaitMs) {
      const u = this.getUsernameFromDOM();
      if (u) return u;
      await new Promise((r) => setTimeout(r, 500));
    }
    return null;
  },
};

window.DFProfileDetector = DFProfileDetector;

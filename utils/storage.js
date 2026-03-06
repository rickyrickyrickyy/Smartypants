/**
 * Chrome storage wrappers for Distraction-Free Instagram.
 * Uses chrome.storage.sync for cross-device profile sync.
 */

const DFStorage = {
  /** Default profile shape for a new Instagram user */
  defaultProfile(username) {
    return {
      username,
      mode: 'normal',
      posts: { state: 'on', passwordHash: null },
      reels: { state: 'on', passwordHash: null },
      stories: { state: 'on', passwordHash: null },
      dmOnlyPasswordHash: null,
      resetCodeHash: null,
      dmSettings: {},
      onboardingComplete: false,
    };
  },

  /** Get entire storage object */
  async getAll() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(null, (data) => {
        if (chrome.runtime.lastError) {
          console.error('[DF-IG] storage get error:', chrome.runtime.lastError);
          resolve({ profiles: {}, currentProfile: null });
          return;
        }
        if (!data.profiles) data.profiles = {};
        resolve(data);
      });
    });
  },

  /** Get profiles object */
  async getProfiles() {
    const data = await this.getAll();
    return data.profiles || {};
  },

  /** Get profile for a username; returns null if not found */
  async getProfile(username) {
    const profiles = await this.getProfiles();
    return profiles[username] || null;
  },

  /** Get current profile username from storage */
  async getCurrentProfileUsername() {
    const data = await this.getAll();
    return data.currentProfile || null;
  },

  /** Set current profile (username string) */
  async setCurrentProfile(username) {
    return new Promise((resolve) => {
      chrome.storage.sync.set({ currentProfile: username }, resolve);
    });
  },

  /** Save or update a full profile */
  async saveProfile(profile) {
    const data = await this.getAll();
    data.profiles[profile.username] = profile;
    return new Promise((resolve) => {
      chrome.storage.sync.set({ profiles: data.profiles }, resolve);
    });
  },

  /** Update only specific fields for a profile */
  async updateProfile(username, updates) {
    const profile = (await this.getProfile(username)) || this.defaultProfile(username);
    const merged = { ...profile, ...updates };
    return this.saveProfile(merged);
  },

  /** Reset profile to defaults (keeps username) */
  async resetProfile(username) {
    const fresh = this.defaultProfile(username);
    return this.saveProfile(fresh);
  },

  /** Remove a profile */
  async removeProfile(username) {
    const data = await this.getAll();
    delete data.profiles[username];
    if (data.currentProfile === username) data.currentProfile = null;
    return new Promise((resolve) => {
      chrome.storage.sync.set(data, resolve);
    });
  },
};

// Export for use in content scripts (no module system in MV3 content scripts)
window.DFStorage = DFStorage;

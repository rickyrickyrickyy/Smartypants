/**
 * Popup UI: load current profile, show mode and content toggles, open settings/help.
 */

(function () {
  const profileNameEl = document.getElementById('profile-name');
  const modeLabel = document.getElementById('mode-label');
  const modeToggle = document.getElementById('mode-toggle');
  const btnSettings = document.getElementById('btn-settings');
  const btnHelp = document.getElementById('btn-help');

  let currentUsername = null;
  let currentProfile = null;

  async function loadState() {
    currentUsername = await DFStorage.getCurrentProfileUsername();
    if (!currentUsername) {
      profileNameEl.textContent = 'Not set (open Instagram)';
      modeToggle.disabled = true;
      document.querySelectorAll('.btn-group button').forEach((b) => (b.disabled = true));
      return;
    }
    profileNameEl.textContent = '@' + currentUsername;
    currentProfile = await DFStorage.getProfile(currentUsername);
    if (!currentProfile) {
      currentProfile = DFStorage.defaultProfile(currentUsername);
      await DFStorage.saveProfile(currentProfile);
      await DFStorage.setCurrentProfile(currentUsername);
    }
    modeToggle.disabled = false;
    document.querySelectorAll('.btn-group button').forEach((b) => (b.disabled = false));

    // Mode
    const isDMOnly = currentProfile.mode === 'dm-only';
    modeToggle.setAttribute('aria-pressed', isDMOnly ? 'true' : 'false');
    modeToggle.textContent = isDMOnly ? 'DM Only' : 'Normal';
    modeLabel.textContent = isDMOnly ? 'DM Only' : 'Normal';

    // Content toggles
    ['posts', 'reels', 'stories'].forEach((type) => {
      const state = currentProfile[type]?.state || 'on';
      const group = document.querySelector(`.btn-group[data-type="${type}"]`);
      group.querySelectorAll('button').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.state === state);
      });
    });
  }

  modeToggle.addEventListener('click', async () => {
    if (!currentUsername || !currentProfile) return;
    const willBeDMOnly = currentProfile.mode !== 'dm-only';
    if (willBeDMOnly) {
      await DFStorage.updateProfile(currentUsername, { mode: 'dm-only' });
      modeToggle.setAttribute('aria-pressed', 'true');
      modeToggle.textContent = 'DM Only';
      modeLabel.textContent = 'DM Only';
    } else {
      // Exiting DM Only requires password - must enter on Instagram page
      const tabs = await chrome.tabs.query({ url: 'https://www.instagram.com/*' });
      if (tabs.length) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'requestExitDMOnly' }).catch(() => {
          window.close();
        });
      }
      window.close();
      return;
    }
    notifyContentScript();
  });

  document.querySelectorAll('.btn-group').forEach((group) => {
    group.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!currentUsername || !currentProfile) return;
        const type = group.dataset.type;
        const state = btn.dataset.state;
        if (state === 'locked') {
          const hash = currentProfile[type]?.passwordHash;
          if (!hash) {
            chrome.tabs.query({ url: 'https://www.instagram.com/*' }, (tabs) => {
              if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: 'setPassword', contentType: type });
            });
            window.close();
            return;
          }
        }
        const updates = { [type]: { ...currentProfile[type], state } };
        if (state !== 'locked') updates[type].passwordHash = null;
        await DFStorage.updateProfile(currentUsername, updates);
        currentProfile = await DFStorage.getProfile(currentUsername);
        group.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.state === state));
        notifyContentScript();
      });
    });
  });

  function notifyContentScript() {
    chrome.tabs.query({ url: 'https://www.instagram.com/*' }, (tabs) => {
      tabs.forEach((tab) => chrome.tabs.sendMessage(tab.id, { action: 'reloadSettings' }).catch(() => {}));
    });
  }

  btnSettings.addEventListener('click', () => {
    chrome.tabs.query({ url: 'https://www.instagram.com/*' }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'openSettings' }).catch(() => {});
      }
      window.close();
    });
  });

  btnHelp.addEventListener('click', () => {
    window.open('https://github.com/', '_blank');
    window.close();
  });

  loadState();
})();

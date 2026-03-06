/**
 * Content script: apply hide/lock/DM Only from profile, show password modals, observe dynamic content.
 */

(function () {
  const LOCK_ICON_SVG =
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>';

  const SESSION_TTL_MS = 30 * 60 * 1000;
  let profile = null;
  let username = null;
  let sessionUnlocks = { posts: 0, reels: 0, stories: 0 };

  function getSessionKey(type) {
    return `df-ig-unlock-${type}-${username}`;
  }

  function isUnlockedForSession(type) {
    const t = sessionUnlocks[type];
    return t && Date.now() - t < SESSION_TTL_MS;
  }

  function setSessionUnlock(type) {
    sessionUnlocks[type] = Date.now();
  }

  async function loadProfile() {
    username = await DFProfileDetector.detectWithRetry(3000) || (await DFStorage.getCurrentProfileUsername());
    if (!username) return null;
    await DFStorage.setCurrentProfile(username);
    profile = await DFStorage.getProfile(username);
    if (!profile) {
      profile = DFStorage.defaultProfile(username);
      await DFStorage.saveProfile(profile);
    }
    return profile;
  }

  function applyDMOnlyMode() {
    if (!profile || profile.mode !== 'dm-only') return;
    const navLinks = DFSelectors.getAllNavLinks();
    const messagesLink = DFSelectors.getMessagesNavLink();
    navLinks.forEach((el) => {
      if (el === messagesLink) {
        el.classList.remove('df-ig-nav-hidden');
      } else {
        el.classList.add('df-ig-nav-hidden');
      }
    });
  }

  function applyContentState(type, state, elements) {
    elements.forEach((el) => {
      el.classList.remove('df-ig-hidden', 'df-ig-locked');
      if (state === 'off') {
        el.classList.add('df-ig-hidden');
      } else if (state === 'locked' && !isUnlockedForSession(type)) {
        el.classList.add('df-ig-locked');
        ensureLockOverlay(el, type);
      }
    });
  }

  function ensureLockOverlay(container, type) {
    let wrap = container.querySelector('.df-ig-media-wrap');
    let overlay = container.querySelector('.df-ig-lock-overlay');
    if (!wrap) {
      const media = container.querySelector('img, video') || container.querySelector('[role="presentation"]');
      if (media) {
        wrap = document.createElement('div');
        wrap.className = 'df-ig-media-wrap';
        media.parentNode.insertBefore(wrap, media);
        wrap.appendChild(media);
      }
    }
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'df-ig-lock-overlay';
      overlay.innerHTML = LOCK_ICON_SVG;
      overlay.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showPasswordModal(type);
      });
      container.appendChild(overlay);
    }
  }

  function showPasswordModal(contentType, options = {}) {
    const { isExitDMOnly, isSetPassword, isResetCode } = options;
    const existing = document.getElementById('df-ig-modal-root');
    if (existing) existing.remove();

    const root = document.createElement('div');
    root.id = 'df-ig-modal-root';
    const title =
      isExitDMOnly ? 'Exit DM Only mode' : isSetPassword ? `Set password for ${contentType}` : `Unlock ${contentType}`;
    const subtitle = isExitDMOnly
      ? "Are you sure? You're about to enable distracting features."
      : null;

    root.innerHTML = `
      <div class="df-ig-modal-backdrop" id="df-ig-modal-backdrop">
        <div class="df-ig-modal">
          <h3>${title}</h3>
          ${subtitle ? `<p style="color:#8e8e8e;margin-bottom:12px">${subtitle}</p>` : ''}
          <input type="password" id="df-ig-password-input" placeholder="Enter password" autocomplete="off" />
          <p class="error" id="df-ig-modal-error" style="display:none"></p>
          <div id="df-ig-forgot-area" style="display:none">
            <input type="text" id="df-ig-reset-code-input" placeholder="Enter reset code" />
          </div>
          <a class="forgot-link" id="df-ig-forgot-link">Forgot password?</a>
          <div class="modal-actions">
            <button type="button" id="df-ig-modal-cancel">Cancel</button>
            <button type="button" class="primary" id="df-ig-modal-submit">${isSetPassword ? 'Set password' : 'Unlock'}</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(root);
    const input = document.getElementById('df-ig-password-input');
    const errorEl = document.getElementById('df-ig-modal-error');
    const forgotArea = document.getElementById('df-ig-forgot-area');
    const forgotLink = document.getElementById('df-ig-forgot-link');
    const resetInput = document.getElementById('df-ig-reset-code-input');
    let forgotMode = false;

    function close() {
      root.remove();
    }

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
      document.querySelector('.df-ig-modal').classList.add('shake');
      setTimeout(() => document.querySelector('.df-ig-modal').classList.remove('shake'), 400);
    }

    async function submit() {
      const value = (forgotMode ? resetInput : input).value.trim();
      if (!value) return;

      if (isSetPassword) {
        if (value.length < 4) {
          showError('Use at least 4 characters');
          return;
        }
        const hash = await DFCrypto.hashPassword(value);
        if (isExitDMOnly) {
          await DFStorage.updateProfile(username, { dmOnlyPasswordHash: hash });
          profile = await DFStorage.getProfile(username);
          profile.mode = 'normal';
          await DFStorage.saveProfile(profile);
          close();
          applyAll();
          return;
        }
        await DFStorage.updateProfile(username, { [contentType]: { ...profile[contentType], state: 'locked', passwordHash: hash } });
        profile = await DFStorage.getProfile(username);
        close();
        applyAll();
        return;
      }

      if (forgotMode) {
        const ok = await DFCrypto.verifyResetCode(value, profile.resetCodeHash);
        if (!ok) {
          showError('Invalid reset code');
          return;
        }
        if (isExitDMOnly) {
          await DFStorage.updateProfile(username, { dmOnlyPasswordHash: null, mode: 'normal' });
          profile = await DFStorage.getProfile(username);
          close();
          applyAll();
          return;
        }
        await DFStorage.updateProfile(username, { [contentType]: { ...profile[contentType], passwordHash: null } });
        profile = await DFStorage.getProfile(username);
        close();
        applyAll();
        return;
      }

      if (isExitDMOnly) {
        const ok = await DFCrypto.verifyPassword(value, profile.dmOnlyPasswordHash || '');
        if (!ok) {
          showError('Incorrect password');
          return;
        }
        await DFStorage.updateProfile(username, { mode: 'normal' });
        profile = await DFStorage.getProfile(username);
        close();
        applyAll();
        return;
      }

      const hash = profile[contentType]?.passwordHash;
      if (!hash) {
        showError('No password set for this content type');
        return;
      }
      const ok = await DFCrypto.verifyPassword(value, hash);
      if (!ok) {
        showError('Incorrect password, try again');
        return;
      }
      setSessionUnlock(contentType);
      close();
      applyAll();
  }

    input.focus();
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
    forgotLink.addEventListener('click', () => {
      forgotMode = true;
      input.style.display = 'none';
      forgotArea.style.display = 'block';
      resetInput.focus();
      forgotLink.style.display = 'none';
    });
    document.getElementById('df-ig-modal-cancel').addEventListener('click', close);
    document.getElementById('df-ig-modal-submit').addEventListener('click', submit);
    document.getElementById('df-ig-modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'df-ig-modal-backdrop') close();
    });
  }

  function applyAll() {
    if (!profile) return;
    applyDMOnlyMode();

    const postEls = DFSelectors.queryAll(DFSelectors.feedPosts);
    applyContentState('posts', profile.posts?.state || 'on', postEls);

    const reelEls = DFSelectors.queryAll(DFSelectors.reels).map((v) => v.closest('div[role="presentation"]') || v.parentElement).filter(Boolean);
    applyContentState('reels', profile.reels?.state || 'on', reelEls);

    const storyEls = DFSelectors.queryAll(DFSelectors.storiesBar);
    applyContentState('stories', profile.stories?.state || 'on', storyEls);
  }

  const observer = new MutationObserver(() => {
    if (profile) applyAll();
  });

  function observe() {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  async function init() {
    profile = await loadProfile();
    if (!profile) return;
    applyAll();
    observe();
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.action === 'reloadSettings') {
      loadProfile().then(() => {
        applyAll();
        sendResponse({ ok: true });
      });
      return true;
    }
    if (msg.action === 'requestExitDMOnly') {
      if (profile?.dmOnlyPasswordHash) {
        showPasswordModal(null, { isExitDMOnly: true });
      } else {
        DFStorage.updateProfile(username, { mode: 'normal' }).then(() => {
          profile.mode = 'normal';
          applyAll();
        });
      }
      sendResponse({ ok: true });
      return true;
    }
    if (msg.action === 'setPassword') {
      showPasswordModal(msg.contentType || 'posts', { isSetPassword: true });
      sendResponse({ ok: true });
      return true;
    }
    if (msg.action === 'openSettings') {
      // Could open a settings overlay; for now just focus Instagram
      sendResponse({ ok: true });
      return true;
    }
    sendResponse({ ok: false });
    return true;
  });

  init();
})();

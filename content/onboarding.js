/**
 * Onboarding: show welcome and setup guide for new Instagram profiles.
 * Runs after content.js; checks profile onboardingComplete and shows overlay if needed.
 */

(function () {
  async function maybeShowOnboarding() {
    const username = window.DFProfileDetector?.getUsernameFromDOM?.() || await window.DFStorage?.getCurrentProfileUsername?.();
    if (!username) return;
    const profile = await window.DFStorage?.getProfile?.(username);
    if (profile?.onboardingComplete) return;

    const root = document.createElement('div');
    root.id = 'df-ig-onboarding-root';
    root.innerHTML = `
      <div class="df-ig-onboarding-backdrop">
        <div class="df-ig-onboarding-card">
          <h2>Welcome to Distraction-Free Instagram</h2>
          <p>This extension helps you control what you see on Instagram.</p>
          <p><strong>Set up profile: @${username}</strong></p>
          <div class="df-ig-onboarding-actions">
            <button type="button" id="df-ig-onboarding-skip">Skip (keep default Instagram)</button>
            <button type="button" id="df-ig-onboarding-later">Setup later</button>
            <button type="button" class="primary" id="df-ig-onboarding-go">Let's go</button>
          </div>
        </div>
      </div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      .df-ig-onboarding-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2147483645; display: flex; align-items: center; justify-content: center; }
      .df-ig-onboarding-card { background: #fff; border-radius: 16px; padding: 28px; max-width: 420px; box-shadow: 0 8px 32px rgba(0,0,0,0.2); }
      .df-ig-onboarding-card h2 { margin: 0 0 12px; font-size: 20px; }
      .df-ig-onboarding-card p { margin: 0 0 8px; color: #262626; }
      .df-ig-onboarding-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
      .df-ig-onboarding-actions button { padding: 10px 16px; border-radius: 8px; border: 1px solid #dbdbdb; background: #fff; cursor: pointer; font-size: 14px; }
      .df-ig-onboarding-actions button.primary { background: #0095f6; border-color: #0095f6; color: #fff; }
    `;
    document.head.appendChild(style);
    document.body.appendChild(root);

    function finish(skipSetup) {
      root.remove();
      if (!skipSetup) {
        window.DFStorage?.updateProfile?.(username, { onboardingComplete: true });
      }
    }

    document.getElementById('df-ig-onboarding-skip').addEventListener('click', () => finish(true));
    document.getElementById('df-ig-onboarding-later').addEventListener('click', () => finish(true));
    document.getElementById('df-ig-onboarding-go').addEventListener('click', () => {
      window.DFStorage?.updateProfile?.(username, { onboardingComplete: true });
      root.remove();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(maybeShowOnboarding, 1500));
  } else {
    setTimeout(maybeShowOnboarding, 1500);
  }
})();

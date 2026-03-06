/**
 * Service worker: optional messaging and install logic.
 * Content and popup do most work; background can handle cross-tab sync if needed.
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log('[DF-IG] Distraction-Free Instagram extension installed.');
});

# Distraction-Free Instagram

A Chrome browser extension (Manifest V3) that provides a distraction-free Instagram experience by letting you lock or hide **Posts**, **Reels**, and **Stories** behind passwords, and use a **DM Only** mode so you can use Instagram mainly for direct messages.

## Features

- **Multi-profile support** – Settings per Instagram account
- **Three states per content type** – OFF (hidden), LOCKED (blurred + password), ON (visible)
- **DM Only mode** – Hide all nav except Messages; exiting requires a password
- **Per-chat DM settings** – (UI placeholder; full list in `df_ig-description.md`)
- **Onboarding** – Welcome and quick setup for new profiles
- **Password hashing** – PBKDF2 via Web Crypto; no plaintext storage
- **Reset code** – Optional emergency reset (format like `TIGER-3849-MOON`)

## Installation (unpacked)

1. Clone or download this repo.
2. Open Chrome → **Extensions** → **Manage extensions** → enable **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json` (this repo root).
4. Go to [instagram.com](https://www.instagram.com) and log in; the extension will run on Instagram only.

## Usage

- **Popup**: Click the extension icon for the current profile, mode (DM Only / Normal), and quick toggles for Posts, Reels, Stories.
- **DM Only**: Turn on in the popup; all nav except Messages is hidden. To exit, use the same toggle; you'll be asked for the DM Only exit password.
- **LOCKED**: Set a content type to LOCKED and set a password when prompted. That content is blurred until you enter the password (stays unlocked for the session).
- **OFF**: Content is fully hidden (no placeholders).

## Terms of Service (ToS) disclaimer

**This extension is not affiliated with or endorsed by Instagram or Meta.** It modifies the Instagram website in your browser (injected CSS and scripts, added UI). That may violate Instagram's Terms of Use and related policies, which generally prohibit:

- Using automated means or unauthorized software to access or interact with the service
- Circumventing or interfering with the normal operation of the service
- Using modified or unofficial clients

**You use this extension at your own risk.** The developers are not responsible for any account restrictions, suspensions, or other action taken by Meta/Instagram. For personal use only; do not rely on it where compliance with Instagram's ToS is required.

---

## How Instagram could detect this (if they looked)

If you don't distribute the extension, Instagram still *could* detect it in principle, but they would have to look for it on their own page:

1. **DOM inspection** – The extension adds elements and classes to the page (e.g. `df-ig-hidden`, `df-ig-locked`, `#df-ig-modal-root`, `#df-ig-onboarding-root`). Instagram's own JavaScript could scan the DOM (e.g. `document.querySelectorAll('[class*="df-ig"]')` or `document.getElementById('df-ig-modal-root')`) and see that extra, non-Instagram UI is present. If they sent that signal to their servers, they could flag the session as "modified client."

2. **Stylesheet inspection** – Our content script injects a stylesheet. Their code could enumerate `document.styleSheets` and look for rules containing our class names or extension-specific strings. That would indicate the page had been altered by a third party.

3. **What we don't do** – We don't make network requests to our own servers, don't change how you log in (you use Instagram's real login), and don't scrape or post. So detection would be about "this page has been modified," not "this IP is running a bot."

4. **Do they actually do this?** – Unknown. Meta's detection efforts are typically aimed at bots, scrapers, fake accounts, and abuse. A local, personal-use extension that only hides/blurs UI is a different category. There's no public evidence they systematically detect or act against such extensions, but the *capability* exists if they chose to look.

**Bottom line:** The extension leaves detectable traces in the DOM and styles. If Instagram added checks for those, they could infer that a modified client was in use. Not distributing the extension only reduces the chance they'd target it by name; it doesn't make the page "invisible" to their own scripts.

---

## Development

- **File layout**: `manifest.json`, `popup/`, `content/`, `background/`, `utils/`, `assets/icons/`.
- **Content scripts**: Run on `https://www.instagram.com/*`; they inject CSS and use `DFSelectors` to find feed posts, reels, stories, and nav. Instagram's DOM changes often; selectors may need updates (see `utils/selectors.js`).
- **Icons**: Replace `assets/icons/icon16.png`, `icon48.png`, `icon128.png` with proper 16×16, 48×48, 128×128 PNGs if you want a custom icon (current placeholders are minimal).

## Troubleshooting

- **Nothing happens on Instagram** – Ensure you're on `https://www.instagram.com` and reload the tab after changing extension code.
- **Profile not detected** – The extension reads the current username from the page; if Instagram's DOM has changed, profile detection may fail (check console and `utils/profile-detector.js`).
- **Selectors break** – If posts/reels/stories or nav no longer hide/lock correctly, Instagram likely changed markup. Update `utils/selectors.js` and add fallbacks.

## Known limitations

- No external servers; all data stays in Chrome storage (sync if enabled).
- Per-chat DM settings and full onboarding steps are partially implemented; see `df_ig-description.md` for the full spec.

## Spec

Full product and technical spec: **`df_ig-description.md`** in this repo.

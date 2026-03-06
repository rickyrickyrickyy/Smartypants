Distraction-Free Instagram Browser Extension

A Chrome browser extension that provides a distraction-free Instagram experience by allowing users to selectively lock or hide content types (Posts, Reels, Stories) behind passwords, with a special "DM Only" mode that restricts access to only direct messages.

## Features

- Multi-profile support
- Three-tier content control system
- DM Only mode
- Per-chat DM settings

---

# COMPREHENSIVE PROMPT FOR AI AGENT: DISTRACTION-FREE INSTAGRAM BROWSER EXTENSION

## Project Overview
Create a Chrome browser extension that provides a distraction-free Instagram experience by allowing users to selectively lock or hide content types (Posts, Reels, Stories) behind passwords, with a special "DM Only" mode that restricts access to only direct messages.

---

## Core Technical Approach

### Architecture
- **Type**: Chrome Browser Extension (Manifest V3)
- **Implementation Method**: 
  - Use CSS injection to hide/modify Instagram's native UI elements
  - Use JavaScript content scripts to detect elements and inject overlays
  - Intercept user interactions with media to show password prompts
  - DO NOT attempt to rebuild Instagram's UI - modify the existing interface
  
### Why This Approach
- Instagram's UI updates automatically propagate to the extension
- Minimal maintenance required when Instagram changes their interface
- Users get authentic Instagram experience with added restrictions
- Legitimate authentication through Instagram's own login system

### Technology Stack
- Vanilla JavaScript (or minimal framework if needed)
- CSS for hiding/blurring elements
- Chrome Extension APIs (storage, tabs, scripting)
- No external dependencies if possible

---

## Feature Requirements

### 1. Multi-Profile Support

**Profile Detection**:
- Automatically detect which Instagram account is currently logged in
- Read username from Instagram's DOM/API
- Load appropriate settings for detected profile
- If new profile detected: trigger onboarding guide

**Profile Storage**:
- Each Instagram username gets its own settings profile
- Settings stored in `chrome.storage.sync` for cross-device sync
- Profile data includes:
  - Username
  - Current mode (DM Only / Normal)
  - Posts state (OFF / LOCKED / ON) + password
  - Reels state (OFF / LOCKED / ON) + password
  - Stories state (OFF / LOCKED / ON) + password
  - Password for exiting DM Only mode
  - Optional reset code
  - Per-chat DM settings
  - Per-chat notification preferences

---

### 2. Three-Tier Content Control System

**Global Toggles** (for Posts, Reels, Stories independently):

**OFF State**:
- Content type is completely hidden throughout entire Instagram
- CSS `display: none` on relevant elements
- No placeholders, no indication content exists
- Applies everywhere: Feed, Explore, Profile pages, DMs

**LOCKED State**:
- Content type is visible but blurred
- Apply blur filter (CSS `filter: blur(10px)`) + overlay with lock icon
- Username/caption visible but media blurred
- Clicking media triggers password prompt modal
- Correct password reveals content for that viewing session
- Each content type (Posts/Reels/Stories) has its own independent password
- Password prompt appears immediately when user switches to LOCKED

**ON State**:
- Content type is fully visible and accessible
- No restrictions, native Instagram behavior
- No passwords required

**Password Setup Flow**:
- When user changes toggle from OFF/ON → LOCKED: immediately show "Set password for [Posts/Reels/Stories]" modal
- Password requirements: minimum 4 characters, no maximum
- User can set different passwords for Posts, Reels, and Stories
- Option to "Use same password for all" checkbox during setup
- Passwords are hashed before storage (use bcrypt or similar)

---

### 3. DM Only Mode

**Purpose**: Ultra-restrictive mode showing ONLY direct messages

**Behavior in DM Only Mode**:
- Hide all navigation tabs EXCEPT Messages tab using CSS
- Home, Reels, Stories bar, Explore, Profile tabs completely hidden
- User can ONLY access their DM inbox and conversations
- Within DMs, the three-tier toggle system still applies:
  - If Posts = OFF: posts sent in DMs are hidden
  - If Posts = LOCKED: posts sent in DMs are blurred, need password
  - If Posts = ON: posts sent in DMs are visible

**Mode Switching**:
- **Entering DM Only Mode**: No password required (easy self-restriction)
- **Exiting DM Only Mode**: Requires dedicated password
  - This is a 4th separate password, independent from Posts/Reels/Stories
  - Set during initial profile setup or when first switching to DM Only
  - Password prompt should have friction: "Are you sure? You're about to enable distracting features"
  - Must enter password correctly to exit

**UI for Mode Toggle**:
- Prominent toggle in extension popup: "Current Mode: DM Only / Normal"
- Click to switch modes
- If switching from DM Only → Normal: show password prompt
- Mode selection persists per profile

---

### 4. Per-Chat DM Settings

**Show Media Toggle** (per conversation):
- **ON**: Media blocks appear in this chat (blur state determined by global Posts/Reels/Stories settings)
- **OFF**: All media blocks completely hidden in this specific chat only

**Notifications** (per conversation):
- **On**: All notifications from this chat
- **Text Only**: Notifications for text messages only, no notifications when media is sent
- **Muted**: No notifications from this chat

**Implementation**:
- Settings accessible via gear icon or right-click on conversation
- Store per-chat settings keyed by conversation ID or username
- Settings overlay appears on Instagram page, not extension popup

---

### 5. Password Management & Security

**Password Storage**:
- Hash all passwords using bcrypt or similar before storing
- Store hashes in `chrome.storage.sync` (encrypted by Chrome)
- Never store plaintext passwords

**Password Reset System** (Combination of Master Reset + Reset Code):

**Option 1 - Master Reset**:
- In extension settings, deep in the menu: "Reset This Profile" button
- Clicking shows warning: "This will delete ALL settings and passwords for @username"
- Requires user to type their Instagram username exactly to confirm
- Resets all settings for that profile to defaults
- Problem: If user forgot password AND can't access settings (locked out), this won't help

**Option 2 - Emergency Reset Code**:
- During initial profile setup, generate random reset code (format: "WORD-1234-WORD" like "TIGER-3849-MOON")
- Show modal: "Save this reset code somewhere safe. You'll need it if you forget your passwords."
- Provide "Download as text file" and "Copy to clipboard" buttons
- User can choose to skip saving reset code (checkbox: "I understand I may lose access")
- In password prompt modals, add small "Forgot password?" link
- Clicking shows: "Enter your reset code" input field
- Correct reset code → allows resetting just that specific password or all passwords for profile
- Store hash of reset code, not plaintext

**Recommendation to User**:
- During setup, strongly encourage saving reset code
- "Without this code, you'll need to delete the extension and lose all settings if you forget passwords"
- Make it easy to retrieve reset code later from settings (while authenticated)

**Complete Lockout Scenario**:
- If user forgets ALL passwords and lost reset code and can't access settings:
- Only option: Uninstall extension (loses ALL profiles' data)
- Chrome storage is cleared on uninstall
- Reinstalling extension starts fresh

---

### 6. First-Time Setup & Onboarding

**Trigger Conditions**:
- Show onboarding guide when NEW Instagram account is detected
- Even if extension was previously installed, each new Instagram profile gets guided setup
- Do not show guide for profiles already configured

**Onboarding Flow**:

**Welcome Screen** (overlay on Instagram):
```
"Welcome to Distraction-Free Instagram!
This extension helps you control what you see on Instagram.
Let's set up your profile: @username"

[Setup Later]  [Skip (Keep Default Instagram)]  [Let's Go →]
```

**Button Behaviors**:
- **Skip**: Extension remains installed but inactive, Instagram looks completely normal (all toggles ON, no restrictions)
- **Setup Later**: Extension inactive for now, can trigger setup from extension popup anytime
- **Let's Go**: Proceeds with interactive guide

**Interactive Guide Steps** (overlay tooltips on Instagram page):

1. **Explain Modes**:
   - Highlight extension icon in browser toolbar
   - "You can use Instagram in two modes: Normal or DM Only"
   - Show visual of what DM Only mode looks like

2. **Set DM Only Exit Password**:
   - "First, set a password for exiting DM Only mode"
   - Password input field in modal
   - "This prevents you from impulsively switching to unrestricted mode"

3. **Configure Posts**:
   - "How do you want to handle Posts?"
   - Three buttons: OFF (Hide) / LOCKED (Need Password) / ON (Always Show)
   - If LOCKED selected: immediately prompt for Posts password
   - Show preview of what blurred posts look like

4. **Configure Reels**:
   - Same as Posts step

5. **Configure Stories**:
   - Same as Posts step

6. **Generate Reset Code**:
   - "Here's your emergency reset code: TIGER-3849-MOON"
   - "Save this somewhere safe!"
   - [Download] [Copy] buttons
   - Checkbox: "I saved my reset code" (required to continue)
   - Small text: "You can skip, but you may lose access if you forget passwords"

7. **Per-Chat Settings Explanation**:
   - Point to a DM conversation
   - "You can customize settings for individual chats"
   - "Right-click any conversation to access options"

8. **Complete**:
   - "All set! Your settings are saved."
   - "Access settings anytime by clicking the extension icon"
   - [Start Using Instagram]

**Guide Features**:
- Can go back to previous step
- Progress indicator (Step 2 of 8)
- All overlays are dismissible with X button (saves partial progress)
- Can re-trigger guide from settings

---

### 7. Extension UI/UX

**Extension Popup** (clicking extension icon in browser toolbar):

```
┌─────────────────────────────────────┐
│  Distraction-Free Instagram         │
├─────────────────────────────────────┤
│  Profile: @username                 │
│                                     │
│  Mode: [DM Only ↔ Normal] Toggle   │
│                                     │
│  Quick Settings:                    │
│  Posts:   [OFF] [LOCKED] [ON]      │
│  Reels:   [OFF] [LOCKED] [ON]      │
│  Stories: [OFF] [LOCKED] [ON]      │
│                                     │
│  [⚙ Full Settings]                  │
│  [🔄 Switch Profile]                 │
│  [❓ Help & Report Issues]          │
└─────────────────────────────────────┘
```

**Full Settings Page** (opens in extension overlay on Instagram):

```
Settings

Profile Management:
- Current Profile: @username
- Add New Profile
- Switch Profile
- Reset This Profile (requires username confirmation)

Content Controls:
- Posts: [OFF / LOCKED / ON]
  └ Change Password
- Reels: [OFF / LOCKED / ON]
  └ Change Password  
- Stories: [OFF / LOCKED / ON]
  └ Change Password

Mode Settings:
- Current Mode: [DM Only / Normal]
- Change DM Only Exit Password

Security:
- View Reset Code (requires password)
- Generate New Reset Code

DM Settings:
- [List of conversations with per-chat toggles]

Help:
- Re-run Setup Guide
- Report Selector Issue
- About / Version
```

---

### 8. Instagram Element Selection Strategy

**CSS Selector Approach**:
- Use specific, tested selectors for Instagram elements
- Include fallback selectors based on Instagram's historical patterns
- Prioritize `aria-label`, `data-testid`, and stable class patterns

**Research Current Selectors**:
- Inspect Instagram's current DOM structure
- Identify elements for:
  - Navigation tabs (Home, Reels, Messages, Explore, Profile)
  - Post containers in feed
  - Reel video elements
  - Story rings/containers
  - Media in DMs
  - Story bar at top of feed

**Example Selector Patterns** (AI should research actual current selectors):
```javascript
const SELECTORS = {
  feedPosts: [
    'article[role="presentation"]',
    'div[class*="x1lliihq"]', // fallback
  ],
  reelsTab: [
    'a[href="/reels/"]',
    'a[aria-label*="Reels"]',
  ],
  storiesBar: [
    'div[role="menu"][class*="story"]',
    // multiple fallbacks
  ],
  dmMedia: [
    'div[role="button"] img',
    'div[class*="message"] video',
  ]
};
```

**Fallback Strategy**:
- Try primary selector first
- If not found, try fallback selectors in order
- If all fail: log error to console + show user notification
- Fail closed (restrictive): if can't identify posts, hide everything suspicious

**Selector Maintenance**:
- Include comments in code documenting when selectors were last verified
- User reporting system for broken functionality

**User Reporting**:
- "Report Issue" button in extension popup
- Clicking shows: "Which feature isn't working?" checkboxes
- Submits to GitHub Issues or email with:
  - Extension version
  - Browser version
  - Which feature broken
  - Screenshot (optional)

---

### 9. Content Blurring & Password Prompts

**Blur Implementation**:

For LOCKED content:
```css
.df-instagram-locked {
  filter: blur(10px);
  position: relative;
}

.df-instagram-locked::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}
```

- Add lock icon overlay (SVG or unicode 🔒)
- Username and caption remain visible (not blurred)
- Like/comment counts visible
- Media itself is blurred

**Password Prompt Modal**:

When user clicks locked content:
```
┌─────────────────────────────────┐
│  Unlock [Posts/Reels/Stories]   │
│                                 │
│  Enter your password:           │
│  [__________________]           │
│                                 │
│  [Forgot Password?]             │
│                                 │
│     [Cancel]  [Unlock]          │
└─────────────────────────────────┘
```

- Modal appears centered on screen
- Background dimmed (backdrop)
- Password input is type="password" (hidden characters)
- Enter key submits
- Correct password: remove blur, show content
- Incorrect password: shake animation + "Incorrect password, try again"
- "Forgot Password?" → shows reset code input option

**Session Behavior**:
- Once password entered correctly for a content type, stays unlocked for that session
- Session = until they close Instagram tab or 30 minutes of inactivity (whichever comes first)
- Can have different unlock sessions for Posts, Reels, Stories independently

---

### 10. Technical Implementation Details

**File Structure**:
```
distraction-free-instagram/
├── manifest.json
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── content/
│   ├── content.js (main content script)
│   ├── content.css (injected styles)
│   └── onboarding.js (setup guide)
├── background/
│   └── background.js (service worker)
├── utils/
│   ├── storage.js (chrome.storage wrappers)
│   ├── selectors.js (Instagram selector patterns)
│   ├── crypto.js (password hashing)
│   └── profile-detector.js (detect Instagram username)
├── assets/
│   ├── icons/ (16x16, 48x48, 128x128 PNG icons)
│   └── images/ (lock icon, etc.)
└── README.md
```

**Manifest.json** (V3):
```json
{
  "manifest_version": 3,
  "name": "Distraction-Free Instagram",
  "version": "1.0.0",
  "description": "Control your Instagram experience with selective content locking",
  "permissions": [
    "storage",
    "scripting",
    "activeTab"
  ],
  "host_permissions": [
    "https://www.instagram.com/*"
  ],
  "background": {
    "service_worker": "background/background.js"
  },
  "content_scripts": [
    {
      "matches": ["https://www.instagram.com/*"],
      "js": ["content/content.js", "content/onboarding.js"],
      "css": ["content/content.css"],
      "run_at": "document_end"
    }
  ],
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": {
      "16": "assets/icons/icon16.png",
      "48": "assets/icons/icon48.png",
      "128": "assets/icons/icon128.png"
    }
  },
  "icons": {
    "16": "assets/icons/icon16.png",
    "48": "assets/icons/icon48.png",
    "128": "assets/icons/icon128.png"
  }
}
```

**Content Script Logic Flow**:

1. **On Page Load**:
   - Detect if on Instagram
   - Extract current logged-in username
   - Load profile settings from chrome.storage
   - If profile not found: trigger onboarding
   - If profile found: apply settings

2. **Apply Settings**:
   - Read Posts/Reels/Stories states
   - If OFF: inject CSS to hide elements
   - If LOCKED: inject CSS to blur + add click listeners
   - If ON: do nothing
   - Check current mode (DM Only / Normal)
   - If DM Only: hide all tabs except Messages

3. **Monitor for New Content**:
   - Use MutationObserver to watch for dynamically loaded content
   - Apply blur/hide rules to new elements as they appear
   - Instagram loads content as you scroll (infinite scroll)

4. **Handle User Interactions**:
   - Click on locked media → show password prompt
   - Password correct → remove blur for session
   - Mode toggle click → check if needs password

**Storage Schema**:
```javascript
{
  profiles: {
    "username1": {
      mode: "dm-only" | "normal",
      posts: {
        state: "off" | "locked" | "on",
        passwordHash: "...",
      },
      reels: { /* same */ },
      stories: { /* same */ },
      dmOnlyPasswordHash: "...",
      resetCodeHash: "...",
      dmSettings: {
        "conversation_id_1": {
          showMedia: true | false,
          notifications: "on" | "text-only" | "muted"
        }
      }
    },
    "username2": { /* ... */ }
  },
  currentProfile: "username1"
}
```

---

### 11. Development & Testing Checklist

**Phase 1: Core Extension Setup**
- [ ] Create manifest.json with correct permissions
- [ ] Set up file structure
- [ ] Create basic popup HTML/CSS/JS
- [ ] Test extension loads in Chrome

**Phase 2: Profile Detection**
- [ ] Write code to extract Instagram username from DOM
- [ ] Handle case where user not logged in
- [ ] Test with multiple accounts

**Phase 3: Storage System**
- [ ] Implement chrome.storage wrapper functions
- [ ] Create profile data structure
- [ ] Test saving and loading profiles
- [ ] Test sync across devices (if possible)

**Phase 4: Content Hiding (OFF state)**
- [ ] Research current Instagram selectors for posts
- [ ] Inject CSS to hide posts when state=OFF
- [ ] Test on feed, profile pages, explore
- [ ] Repeat for Reels
- [ ] Repeat for Stories

**Phase 5: Content Locking (LOCKED state)**
- [ ] Implement blur CSS
- [ ] Add lock icon overlay
- [ ] Add click event listeners
- [ ] Create password prompt modal
- [ ] Implement password verification
- [ ] Handle session unlock (stays unlocked)
- [ ] Test with incorrect passwords

**Phase 6: Password Management**
- [ ] Implement bcrypt hashing
- [ ] Create password set/change UI
- [ ] Generate reset codes
- [ ] Implement reset code verification
- [ ] Test forgot password flow

**Phase 7: DM Only Mode**
- [ ] Hide all tabs except Messages
- [ ] Create mode toggle UI
- [ ] Implement DM Only exit password
- [ ] Test mode switching

**Phase 8: Per-Chat Settings**
- [ ] Detect DM conversations
- [ ] Create per-chat settings UI overlay
- [ ] Implement Show Media toggle
- [ ] Implement Notifications options
- [ ] Store and load per-chat settings

**Phase 9: Onboarding**
- [ ] Create interactive guide overlays
- [ ] Implement step-by-step flow
- [ ] Add Skip/Setup Later buttons
- [ ] Test with new profiles
- [ ] Handle partial completion (resuming)

**Phase 10: Polish & Edge Cases**
- [ ] Handle Instagram loading states
- [ ] Handle network errors
- [ ] MutationObserver for dynamic content
- [ ] Test infinite scroll
- [ ] Test with slow connections
- [ ] Add loading indicators
- [ ] Error handling and user feedback
- [ ] Report Issue functionality

**Phase 11: Documentation**
- [ ] README with installation instructions
- [ ] How to load unpacked extension
- [ ] Troubleshooting guide
- [ ] Screenshots

---

### 12. Important Considerations & Warnings

**Legal/ToS**:
- This extension modifies Instagram's interface, which may violate Instagram's Terms of Service
- Extension is for personal use only, not for distribution without legal review
- Instagram could block or ban accounts using modified clients
- Include disclaimer in extension description and README

**Security**:
- Password hashing is essential (use bcrypt with proper salt)
- Never log passwords to console
- Clear sensitive data from memory after use
- chrome.storage.sync is encrypted but not bulletproof

**Privacy**:
- Extension should not send any data externally
- All processing happens locally in browser
- No analytics, no tracking, no external API calls
- Make this clear in privacy policy

**Performance**:
- MutationObserver can be CPU-intensive
- Throttle/debounce observer callbacks
- Don't block main thread
- Test with slow devices

**Maintenance**:
- Instagram changes UI frequently (every few weeks)
- Selectors will break eventually
- Plan for selector updates
- Version control is essential
- Keep changelog of selector updates

---

### 13. Future Enhancements (Not for Initial Build)

These are ideas for future versions, do NOT implement in first version:

- Export/import settings to JSON file
- Statistics dashboard (time saved, content blocked)
- Scheduled restrictions (lock content during work hours)
- Custom messages when content is locked ("Is this really necessary?")
- Whitelist specific accounts (always show posts from close friends)
- Convert to Android app using WebView wrapper
- Firefox, Edge, Safari versions
- Dark mode for extension UI
- Keyboard shortcuts for quick mode toggle
- Progressive blur (more blur = longer locked)

---

### 14. AI Agent Instructions

**Your Task**:
Create a fully functional Chrome browser extension following all specifications above.

**Priorities**:
1. Core functionality first: Profile detection, storage, content hiding/locking
2. Security: Proper password hashing, no plaintext storage
3. User experience: Smooth interactions, clear feedback
4. Reliability: Handle Instagram's dynamic content loading

**Code Quality**:
- Write clean, commented code
- Use modern JavaScript (ES6+)
- Follow Chrome extension best practices
- Include error handling
- Add console logging for debugging (can be removed later)

**Testing Approach**:
- Test each feature individually before moving to next
- Provide instructions for loading unpacked extension
- Include test cases in README

**Deliverables**:
1. Complete extension source code (all files)
2. README.md with:
   - Installation instructions
   - How to use
   - Troubleshooting
   - Known limitations
3. Comments in code explaining complex logic
4. List of Instagram selectors used (for future maintenance)

**What to Avoid**:
- External dependencies unless absolutely necessary
- Overly complex abstractions
- Trying to rebuild Instagram's UI (modify existing only)
- Storing sensitive data insecurely
- Features not specified above (keep scope focused)

**Development Environment Setup**:
Provide clear instructions for:
1. Setting up development environment
2. Loading unpacked extension in Chrome
3. Testing with different Instagram accounts
4. Debugging tools and techniques

**Begin with**:
1. Creating the manifest.json file
2. Basic popup interface
3. Profile detection logic
4. Then build out features in the order listed in the checklist

Good luck! Focus on making something that works reliably for the core use case: helping users avoid Instagram distractions while still accessing DMs.

---

## Additional Context for AI Agent

**User's Goal**: 
The user wants to break social media addiction while maintaining communication with friends. They want frictionful access to distracting content (posts, reels, stories) but easy access to direct messages.

**Design Philosophy**:
- Restrictive by default (DM Only mode)
- Friction to unrestrict (passwords required)
- User is in control (can always disable extension entirely)
- Respectful of user's data and privacy
- Simple, not overwhelming

**Success Criteria**:
- User can browse Instagram DMs without seeing distracting content
- When they want to view media, it requires intentional action (password)
- Settings persist across sessions and devices
- Extension doesn't break Instagram's core functionality
- Works reliably with Instagram's current interface (as of March 2026)

---

END OF PROMPT

# The Hive — Chrome Extension

Submit tasks to your 33 AI agents from **any webpage**, **right-click menu**, or the popup.

## Install (Developer Mode)

1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select this folder: `the-hive/extensions/the-hive-chrome/`
5. The bee icon 🐝 appears in your toolbar

## How to Use

### Right-click menu (fastest)
- **Select any text** on any webpage → right-click → **Send to The Hive 🐝**
- Choose a team: Content, Dev, Research, Business, or Auto-route
- Special option: **"This is a job posting — write proposal"** → Forge writes a proposal automatically

### Popup (manual)
- Click the 🐝 icon in your toolbar
- Type a task title + optional description
- Choose which team to send to
- Hit **Send to The Hive**

### Settings
- Click the extension icon → Settings tab
- Set your **Hive URL** (default: `https://the-hive-iota.vercel.app`)
- If you have a custom domain, update it here

## First-time Setup

1. Go to Settings tab → Set your Hive URL
2. Make sure your Hive is deployed at that URL
3. Right-click any text → The Hive → test it!

## What It Does

- Submits tasks to `/api/tasks` on your Hive
- Hivemind auto-routes to the best agent (or you choose the team)
- Shows a toast notification on success
- Pre-fills task title from selected text on the page
- Job postings → automatically sent to Forge for proposal writing

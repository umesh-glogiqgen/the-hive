# 🎯 PitchForge Chrome Extension

**The game-changer for freelancers.** Generate winning proposals in 5 seconds, right from Upwork/Fiverr.

---

## ✨ Features

- **Right-click job description** → Generate proposal
- **Works on Upwork, Fiverr, Freelancer.com**
- **Auto-saves your bio** (enter once, use forever)
- **One-click copy** to clipboard
- **Credit tracking** in extension
- **Beautiful overlay** UI

---

## 🚀 Installation (Developer Mode)

1. **Open Chrome Extensions page:**
   - Go to `chrome://extensions/`
   - Or click Menu → More Tools → Extensions

2. **Enable Developer Mode:**
   - Toggle "Developer mode" in top-right corner

3. **Load the extension:**
   - Click "Load unpacked"
   - Select the `pitchforge-chrome` folder
   - Extension installed! 🎉

---

## 📖 How to Use

### Step 1: Add Credits

**Option A: From Web App**
1. Open http://localhost:3001/pitch
2. Add test credits (see web app instructions)
3. Click extension icon → "Sync Credits from Web"

**Option B: Manually (for testing)**
1. Open Chrome DevTools console
2. Run:
   ```javascript
   chrome.storage.local.set({
     pitch_credits: ["test-1", "test-2", "test-3"]
   });
   ```

### Step 2: Generate Proposal

1. **Go to Upwork/Fiverr**
   - Navigate to any job posting

2. **Select job description**
   - Highlight the job description text

3. **Right-click → "Generate Proposal with PitchForge 🎯"**
   - Overlay appears instantly

4. **Enter your bio** (first time only)
   - Paste your freelancer bio
   - It will be saved for future use

5. **Click "Generate Proposal 🚀"**
   - Proposal generated in ~3 seconds

6. **Copy to clipboard**
   - One-click copy
   - Paste into Upwork/Fiverr proposal form

---

## 🎨 What It Looks Like

### Context Menu
Right-click selected text:
```
┌──────────────────────────────┐
│ Copy                         │
│ Cut                          │
│ Paste                        │
├──────────────────────────────┤
│ Generate Proposal with       │
│ PitchForge 🎯                │
└──────────────────────────────┘
```

### Overlay
Beautiful dark-themed modal:
- Job description preview
- Bio textarea (auto-saves)
- Credits display
- Generated proposal
- One-click copy button

---

## 🔧 Configuration

### Change API Endpoint

Edit `background.js`, line 4:

```javascript
// Development
const API_BASE = "http://localhost:3001";

// Production
const API_BASE = "https://your-domain.vercel.app";
```

### Add More Platforms

Edit `manifest.json`, add to `host_permissions` and `content_scripts`:

```json
"https://*.guru.com/*",
"https://*.peopleperhour.com/*"
```

---

## 📂 File Structure

```
pitchforge-chrome/
├── manifest.json       # Extension config
├── background.js       # Service worker (context menu, API calls)
├── content.js          # Injected into Upwork/Fiverr pages
├── overlay.css         # Overlay styling
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic
├── icons/              # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # This file
```

---

## 🐛 Troubleshooting

### "Generate Proposal" not appearing in context menu
- Refresh the page after installing extension
- Make sure you're on Upwork/Fiverr/Freelancer.com
- Check that Developer Mode is enabled

### "Failed to generate proposal"
- Make sure dev server is running: `npm run dev`
- Check API endpoint in `background.js`
- Verify you have credits (check extension popup)

### Credits not syncing
- Open http://localhost:3001/pitch first
- Make sure you have credits there
- Click "Sync Credits from Web" in extension popup

### Overlay not showing
- Check browser console for errors (F12)
- Refresh the page
- Try reloading extension (chrome://extensions)

---

## 🚀 Next Steps

### V1.1 Features (Coming Soon)
- [ ] Auto-fill proposal form (no copy-paste needed)
- [ ] Multiple proposal variations
- [ ] Proposal history
- [ ] Win rate tracking
- [ ] Custom tone (formal/casual)
- [ ] Keyboard shortcut (Ctrl+Shift+P)

### V2.0 Features (Future)
- [ ] LinkedIn integration
- [ ] Indeed job applications
- [ ] Cover letter generation
- [ ] Resume tailoring
- [ ] Interview prep questions

---

## 💡 Why This Changes Everything

**Before:**
1. See job on Upwork
2. Copy job description
3. Open ChatGPT
4. Paste prompt template
5. Paste job description
6. Paste your bio
7. Wait for response
8. Copy proposal
9. Go back to Upwork
10. Paste into form

**Total: ~2 minutes, 10 steps**

**After (with extension):**
1. Select job description
2. Right-click → Generate Proposal
3. Click "Copy to Clipboard"
4. Paste into form

**Total: ~15 seconds, 4 steps**

**That's 8x faster.** If you apply to 10 jobs/day, you save 17 minutes daily = **8.5 hours/month**.

At $50/hr, that's **$425/month** in time saved.

Cost of extension: **$0.33/proposal = $10/month** for daily users.

**ROI: 4,150%** 🚀

---

## 📝 Development Notes

### Testing Locally

1. Start dev server:
   ```bash
   cd the-hive
   npm run dev
   ```

2. Open test page:
   - Any Upwork job posting
   - Or create a local HTML file with selectable text

3. Test workflow:
   - Select text
   - Right-click
   - Verify overlay appears
   - Test generation
   - Test copy button

### Publishing to Chrome Web Store

1. Create icons (16x16, 48x48, 128x128)
2. Update `manifest.json` with production API URL
3. Zip extension folder
4. Upload to Chrome Web Store
5. Submit for review (~1-3 days)

**Store listing:**
- Name: PitchForge - AI Proposal Generator
- Category: Productivity
- Price: Free (credit system on web app)

---

## 🎯 Success Metrics

Track these KPIs after launch:

1. **Install rate** (from landing page)
2. **Daily active users** (DAU)
3. **Proposals generated per user**
4. **Credit purchase rate**
5. **Retention** (7-day, 30-day)

Goal: **1,000 installs in first month**

---

## 📄 License

MIT License - Free to use, modify, distribute.

---

**Made with The Hive 🐝**

# YouTube Dual Subtitles

<p align="center">
  <img src="icon.png" width="128" height="128" alt="YouTube Dual Subtitles Icon">
</p>

<p align="center">
  <strong>A lightweight, 100% free Chrome extension that displays original and translated subtitles simultaneously on YouTube — no paid AI API keys required.</strong>
</p>

<p align="center">
  <img src="[https://img.shields.io/badge/Manifest-V3-orange.svg](https://img.shields.io/badge/Manifest-V3-orange.svg)" alt="Manifest V3">
  <img src="[https://img.shields.io/badge/License-MIT-blue.svg](https://img.shields.io/badge/License-MIT-blue.svg)" alt="MIT License">
  <img src="[https://img.shields.io/badge/Platform-Chrome%20%7C%20Edge%20%7C%20Brave-lightgrey.svg](https://img.shields.io/badge/Platform-Chrome%20%7C%20Edge%20%7C%20Brave-lightgrey.svg)" alt="Compatible Browsers">
  <img src="[https://img.shields.io/badge/Cost-100%25%20Free-green.svg](https://img.shields.io/badge/Cost-100%25%20Free-green.svg)" alt="Free">
</p>

---

## Why This Extension?

Most dual-subtitle extensions for YouTube require paid subscriptions or third-party AI API keys. **YouTube Dual Subtitles** is built with a zero-API-cost architecture: it retrieves YouTube’s native caption tracks directly from the player and translates them client-side for free. It is ideal for students, developers, and self-learners watching lectures (such as MIT OpenCourseWare) or technical tutorials.

---

## How It Works

1. **Caption Interception (`page-bridge.js`):** Runs in the page context to intercept YouTube's internal `timedtext` requests and capture valid, token-authorized caption URLs.
2. **Smart Sentence Merging (`content.js`):** YouTube captions are often split into short 2–3 second fragments, which leads to awkward translations. Before translating, the extension merges consecutive fragments into complete sentences based on punctuation and speech pauses.
3. **Free Translation & Caching:** Translates the merged sentences using a free translation endpoint with rate-safe batching and in-memory caching to avoid redundant requests.
4. **Custom Player Overlay:** Injects two independent, draggable subtitle containers onto the YouTube video player, synchronized directly with the `<video>` element's `timeupdate` event.

---

## Features

- **100% Free & Unlimited:** No subscriptions, sign-ups, or API keys.
- **Dual or Single Subtitle Mode:** Toggle the entire extension on/off, or control the original and translated tracks independently.
- **Independent Drag & Drop:** Move each subtitle box freely anywhere on the video player. Coordinates are saved as percentages so they scale properly in fullscreen mode.
- **Per-Track Customization:** Adjust font size (`14px`–`42px`) and text color separately for original and translated subtitles.
- **Minimalist Dark UI:** Clean, distraction-free popup panel with a warm dark-nude color palette.
- **Multilingual & RTL Support:** Supports Persian (with proper RTL alignment), English, Turkish, German, French, Arabic, and more.

---

## Installation

1. **Download the Extension:**
   - Clone the repository:
     ```bash
     git clone https://github.com/YOUR_USERNAME/youtube-dual-subtitles.git
     ```
   - Or download the latest `.zip` file from the **Releases** page and extract it.
2. **Open Chrome Extensions:**
   - Navigate to `chrome://extensions` in Chrome (or any Chromium-based browser like Edge or Brave).
3. **Enable Developer Mode:**
   - Turn on the **Developer mode** toggle in the top-right corner.
4. **Load Unpacked:**
   - Click **Load unpacked** and select the extracted project folder.
5. **Start Watching:**
   - Open any YouTube video with captions and make sure the native **CC** button on the YouTube player is turned **ON**.

---

## Project Structure

```text
youtube-dual-subtitles/
├── manifest.json     # Manifest V3 configuration and permissions
├── page-bridge.js    # Intercepts signed YouTube timedtext URLs in MAIN world
├── content.js        # Subtitle parsing, sentence merging, translation, sync & drag logic
├── style.css         # Custom subtitle overlay styling
├── popup.html        # Settings panel layout
├── popup.css         # Dark-nude minimalist styling
├── popup.js          # Settings state synced via chrome.storage.sync
└── icon.png          # 128x128 extension icon
```

---

## Troubleshooting

- **Subtitles are not showing:** Ensure YouTube's native **CC** button is enabled on the player. The extension relies on the player generating the initial caption request.
- **Subtitle box dragged off-screen:** Open the extension popup and click **Reset Subtitles Position** to restore default coordinates.

---

## License

This project is licensed under the [MIT License](LICENSE).

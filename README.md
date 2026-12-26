# YouTube Dual Subtitles | زیرنویس دوزبانه یوتیوب

<p align="center">
  <img src="icon.png" width="128" height="128" alt="YouTube Dual Subtitles Icon">
</p>

<p align="center">
  <strong>A lightweight, 100% free Chrome extension that displays original & translated subtitles simultaneously on YouTube — without paid AI API keys.</strong><br>
  <strong>یک اکستنشن سبک، مستقل و کاملاً رایگان برای کروم جهت نمایش همزمان زیرنویس اصلی و ترجمه در یوتیوب — بدون نیاز به کلیدهای پولی API هوش مصنوعی.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-orange.svg" alt="Manifest V3">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License">
  <img src="https://img.shields.io/badge/Platform-Chrome%20%7C%20Edge%20%7C%20Brave-lightgrey.svg" alt="Compatible Browsers">
  <img src="https://img.shields.io/badge/Cost-100%25%20Free-green.svg" alt="Free">
</p>

---

## Table of Contents / فهرست مطالب
* [English Documentation](#english-documentation)
  * [Why This Extension?](#why-this-extension)
  * [How It Works (Under the Hood)](#how-it-works-under-the-hood)
  * [Key Features](#key-features)
  * [Installation Guide](#installation-guide)
  * [Project Structure](#project-structure)
  * [Troubleshooting & Tips](#troubleshooting--tips)
* [راهنمای فارسی / Persian Documentation](#راهنمای-فارسی--persian-documentation)
  * [چرا این اکستنشن؟](#چرا-این-اکستنشن)
  * [نحوه کارکرد (پشت صحنه)](#نحوه-کارکرد-پشت-صحنه)
  * [قابلیت‌های کلیدی](#قابلیت‌های-کلیدی)
  * [راهنمای نصب قدم‌به‌قدم](#راهنمای-نصب-قدم‌به‌قدم)
  * [ساختار فایل‌های پروژه](#ساختار-فایل‌های-پروژه)
  * [نکات و حل مشکلات احتمالی](#نکات-و-حل-مشکلات-احتمالی)

---

# English Documentation

### Why This Extension?
Most dual-subtitle extensions for YouTube charge users or require paid AI API keys (like OpenAI or DeepL) to translate videos. This extension provides **unlimited, completely free dual subtitles** by directly retrieving YouTube’s built-in caption tracks and utilizing client-side, rate-safe translation fallbacks. It is specifically designed for learners, students, and educators (e.g., studying MIT OpenCourseWare, Stanford, or technical tutorials).

---

### How It Works (Under the Hood)
1. **Network Interception (`page-bridge.js`):** Intercepts YouTube's internal `timedtext` API requests in real-time, grabbing valid caption URLs along with their session security tokens (`pot`).
2. **Context-Aware Sentence Merging (`content.js`):** YouTube subtitles are usually split into tiny 2-3 second fragments, which makes direct translation disjointed. Our algorithm merges sequential fragments into full semantic sentences based on punctuation (`.`, `!`, `?`) and pause durations before translating.
3. **Smart Translation Delivery:** 
   - Attempts to request YouTube's free `tlang` translation directly.
   - If blocked or unavailable, seamlessly falls back to a batch-optimized, rate-safe free translator endpoint.
4. **Independent Drag & Drop Render:** Injects custom, hardware-accelerated subtitle boxes into the YouTube video player overlay. Each subtitle track runs on its own responsive percentage-based coordinate system so it stays consistent across full-screen transitions.

---

### Key Features
- **100% Free & Unlimited:** No subscription, no API keys, no sign-ups.
- **Dual & Single Mode Toggle:** Toggle the entire extension, or turn individual subtitle tracks (Original / Translation) on or off independently.
- **Independent Drag & Drop:** Move each subtitle box anywhere on the video player with your mouse. Positions are saved and scale dynamically in full-screen mode.
- **Individual Styling:** Customize font sizes (14px–42px) and text colors independently for both original and translated lines.
- **Dark Nude Aesthetic:** Clean, distraction-free settings panel inspired by dark espresso, sand, and cream palettes.
- **Multilingual Support:** Supports Persian (RTL text alignment & Vazirmatn font compatibility), English, Turkish, German, French, Arabic, and more.

---

### Installation Guide
1. **Download the Code:**
   - Clone this repository: `git clone https://github.com/YOUR_USERNAME/youtube-dual-subtitles.git`
   - Or download the `.zip` from the **Releases** tab and extract it.
2. **Open Extensions Page:**
   - Open Google Chrome (or Edge/Brave) and go to `chrome://extensions`.
3. **Enable Developer Mode:**
   - Toggle **Developer mode** in the top-right corner.
4. **Load the Extension:**
   - Click **Load unpacked** in the top-left corner.
   - Select the extracted `youtube-dual-subtitles` folder.
5. **Pin & Use:**
   - Pin the extension icon to your toolbar. Open any YouTube video, make sure the **CC** button on the YouTube player is turned ON, and enjoy dual subtitles!

---

### Project Structure
- `manifest.json`: Extension metadata, MV3 permissions, and content script registration.
- `page-bridge.js`: Injected into the page world to intercept player caption URLs and fetch token-authorized data.
- `content.js`: Captures subtitle cues, merges fragments into sentences, translates, syncs with `<video>`, and handles dragging.
- `style.css`: Subtitle overlay container styling and animations.
- `popup.html` & `popup.css`: Elegant, dark-nude settings interface.
- `popup.js`: Settings persistence via `chrome.storage.sync`.
- `icon.png`: 128x128 extension brand asset.

---

# راهنمای فارسی / Persian Documentation

### چرا این اکستنشن؟
اکثر اکستنشن‌های دوزیرنویسه موجود برای یوتیوب یا پولی هستند، یا برای ترجمه به کلیدهای API گران‌قیمت (مثل OpenAI یا DeepL) نیاز دارند. این اکستنشن **کاملاً رایگان و بدون محدودیت** است؛ چرا که فایل‌های زیرنویس را مستقیم از خود پلیر یوتیوب دریافت کرده و با استفاده از روش‌های امن کلاینت‌ساید، ترجمه می‌کند. این ابزار بهترین گزینه برای دانشجویان، برنامه‌نویسان و علاقه‌مندان به یادگیری دوره‌های بین‌المللی (مانند دوره‌های MIT، استنفورد و آموزش‌های یوتیوب) است.

---

### نحوه کارکرد (پشت صحنه)
۱. **رهگیری لینک‌های شبکه (`page-bridge.js`):** در لحظه لود ویدیو، درخواست‌های داخلی یوتیوب به `timedtext` را شنود کرده و لینک معتبر زیرنویس را به همراه توکن‌های امنیتی (`pot`) دریافت می‌کند.
۲. **ادغام هوشمند جملات (`content.js`):** زیرنویس‌های پیش‌فرض یوتیوب تکه‌تکه و ۲-۳ ثانیه‌ای هستند (که ترجمه آن‌ها را بی‌معنی می‌کند). این اکستنشن تکه‌ها را تا پایان هر جمله (بر اساس نقطه، علامت سؤال و مکث‌ها) به هم پیوند می‌دهد تا جمله کامل شود.
۳. **ترجمه بهینه:** ابتدا درخواست ترجمه رسمی خود یوتیوب را امتحان می‌کند؛ در صورت خالی بودن یا محدودیت، بلافاصله متن یکپارچه را به موتور ترجمه امن و رایگان می‌فرستد.
۴. **رندر و جابجایی مستقل:** دو باکس مجزا روی ویدیو تزریق می‌کند که با موقعیت درصدی کار می‌کنند تا در حالت تمام‌صفحه (Full Screen) هم کاملاً در جای خود باقی بمانند.

---

### قابلیت‌های کلیدی
- **۱۰۰٪ رایگان و بدون نیاز به کلید API:** بدون نیاز به ثبت‌نام، پرداخت یا اشتراک.
- **حالت تک‌زیرنویسه یا دوزیرنویسه:** امکان خاموش/روشن کردن کل اکستنشن یا کنترل مجزای هر یک از زیرنویس‌ها.
- **کشیدن و رها کردن (Drag & Drop):** جابجایی آسان هر زیرنویس با ماوس به هر بخش از پلیر (با ذخیره خودکار موقعیت).
- **تنظیمات ظاهری مجزا:** تغییر سایز فونت (۱۴ تا ۴۲ پیکسل) و رنگ متن برای زیرنویس اصلی و ترجمه به صورت جداگانه.
- **رابط کاربری کلاسیک و چشم‌نواز:** پنل تنظیمات مینیمال با پالت رنگی تیره و نود (اسپرسو، بژ، کرم و شنی).
- **راست‌چین استاندارد:** پشتیبانی کامل از زبان فارسی با فونت خوانای Vazirmatn و تراز راست‌به‌چپ.

---

### راهنمای نصب قدم‌به‌قدم
۱. **دانلود پروژه:**
   - مخزن را کلون کنید: `git clone https://github.com/YOUR_USERNAME/youtube-dual-subtitles.git`
   - یا از تب **Releases** فایل فشرده `.zip` را دانلود و استخراج کنید.
۲. **ورود به بخش اکستنشن‌ها:**
   - مرورگر کروم (یا Edge / Brave) را باز کرده و به آدرس `chrome://extensions` بروید.
۳. **فعال‌سازی حالت توسعه‌دهنده:**
   - تیک گزینه **Developer mode** را در بالا سمت راست روشن کنید.
۴. **بارگذاری اکستنشن:**
   - روی دکمه **Load unpacked** در بالا سمت چپ کلیک کنید.
   - پوشه استخراج‌شده `youtube-dual-subtitles` را انتخاب کنید.
۵. **فعال‌سازی در یوتیوب:**
   - اکستنشن را در نوار ابزار پین کنید. وارد یوتیوب شوید و مطمئن شوید دکمه **CC** (زیرنویس) خود پلیر یوتیوب روشن است.

---

### ساختار فایل‌های پروژه
- `manifest.json`: تنظیمات پایه، مجوزهای Manifest V3 و اسکریپت‌های تزریق‌شده.
- `page-bridge.js`: شنود درخواست‌های پلیر یوتیوب در محیط صفحه برای دریافت توکن‌های معتبر.
- `content.js`: دریافت زیرنویس‌ها، ادغام جملات، ترجمه، هماهنگ‌سازی با زمان ویدیو و مدیریت درگ.
- `style.css`: استایل‌دهی و انیمیشن‌های باکس زیرنویس‌ها روی ویدیو.
- `popup.html` و `popup.css`: پنل تنظیمات مینیمال با تم دارک نود.
- `popup.js`: ذخیره تنظیمات در `chrome.storage.sync`.
- `icon.png`: آیکون رسمی ۱۲۸×۱۲۸ اکستنشن.

---

### Troubleshooting & Tips / نکات و حل مشکلات احتمالی
- **Subtitles not showing? / زیرنویس نمایش داده نمی‌شود؟**
  Make sure the native **CC** button on YouTube's player is turned ON. The extension intercepts the URL generated by this button.
  مطمئن شوید دکمه **CC** در پلیر یوتیوب روشن است. اکستنشن برای شروع کار نیاز به فعال بودن زیرنویس خود یوتیوب دارد.
- **Subtitles out of screen? / زیرنویس‌ها خارج از صفحه رفته‌اند؟**
  Click the "Reset Subtitles Position" (بازگردانی موقعیت زیرنویس‌ها) button in the popup panel to return them to default locations.
  در پنل تنظیمات، روی دکمه «بازگردانی موقعیت زیرنویس‌ها» کلیک کنید تا به موقعیت اولیه برگردند.

---

## License / مجوز
This project is licensed under the **MIT License**. Feel free to use, modify, and contribute!  
این پروژه تحت مجوز **MIT** منتشر شده است؛ استفاده، تغییر و توسعه آن برای همگان آزاد است.
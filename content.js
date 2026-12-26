const DEFAULT_SETTINGS = {
  enabled: true,
  targetLang: "fa",
  origEnabled: true,
  origSize: 20,
  origColor: "#FFFFFF",
  origPos: { x: 50, y: 78 },
  transEnabled: true,
  transSize: 22,
  transColor: "#F5E6CA",
  transPos: { x: 50, y: 88 }
};

let settings = { ...DEFAULT_SETTINGS };
let origCues = [];
let transCues = [];
let currentVideoId = null;
const subtitleCache = new Map();

let origBox = null;
let transBox = null;
let videoEl = null;
let retryCount = 0;

chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
  settings = { ...DEFAULT_SETTINGS, ...stored };
  applyNativeCaptionVisibility();
  initForCurrentVideo();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  const langChanged = changes.targetLang && changes.targetLang.newValue !== settings.targetLang;

  for (const [key, { newValue }] of Object.entries(changes)) {
    settings[key] = newValue;
  }

  applyNativeCaptionVisibility();
  applyStylesAndPositions();

  if (langChanged && currentVideoId) {
    requestSubsFromPage(currentVideoId);
  } else {
    renderCurrentTime();
  }
});

function applyNativeCaptionVisibility() {
  document.documentElement.classList.toggle("yt-ds-hide-native", settings.enabled);
}

function getVideoIdFromUrl() {
  return new URLSearchParams(window.location.search).get("v");
}

function ensureOverlayBoxes() {
  const player = document.querySelector(".html5-video-player");
  if (!player) return false;

  if (!origBox || !player.contains(origBox)) {
    origBox = document.createElement("div");
    origBox.id = "yt-ds-orig-box";
    origBox.className = "yt-ds-box";
    origBox.dir = "auto";
    makeDraggable(origBox, "origPos");
    player.appendChild(origBox);
  }

  if (!transBox || !player.contains(transBox)) {
    transBox = document.createElement("div");
    transBox.id = "yt-ds-trans-box";
    transBox.className = "yt-ds-box";
    makeDraggable(transBox, "transPos");
    player.appendChild(transBox);
  }

  applyStylesAndPositions();
  return true;
}

function applyStylesAndPositions() {
  if (!origBox || !transBox) return;

  origBox.style.fontSize = `${settings.origSize}px`;
  origBox.style.color = settings.origColor;
  origBox.style.left = `${settings.origPos.x}%`;
  origBox.style.top = `${settings.origPos.y}%`;
  origBox.style.display = settings.enabled && settings.origEnabled && origBox.textContent ? "block" : "none";

  const isRtl = ["fa", "ar", "he", "ur"].includes(settings.targetLang);
  transBox.dir = isRtl ? "rtl" : "ltr";
  transBox.style.fontSize = `${settings.transSize}px`;
  transBox.style.color = settings.transColor;
  transBox.style.left = `${settings.transPos.x}%`;
  transBox.style.top = `${settings.transPos.y}%`;
  transBox.style.display = settings.enabled && settings.transEnabled && transBox.textContent ? "block" : "none";
}

function makeDraggable(el, posKey) {
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let initPos = { x: 50, y: 80 };
  let playerRect = null;

  el.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const player = document.querySelector(".html5-video-player");
    if (!player) return;

    isDragging = true;
    playerRect = player.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    initPos = { ...settings[posKey] };
    el.classList.add("yt-ds-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging || !playerRect) return;
    const dx = ((e.clientX - startX) / playerRect.width) * 100;
    const dy = ((e.clientY - startY) / playerRect.height) * 100;

    const newX = Math.max(5, Math.min(95, initPos.x + dx));
    const newY = Math.max(5, Math.min(95, initPos.y + dy));

    settings[posKey] = { x: Number(newX.toFixed(1)), y: Number(newY.toFixed(1)) };
    el.style.left = `${settings[posKey].x}%`;
    el.style.top = `${settings[posKey].y}%`;
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    el.classList.remove("yt-ds-dragging");
    chrome.storage.sync.set({ [posKey]: settings[posKey] });
  });

  el.addEventListener("click", (e) => e.stopPropagation());
}

function parseJson3(data) {
  if (!data?.events) return [];
  const cues = [];
  for (const ev of data.events) {
    if (!ev.segs) continue;
    const text = ev.segs.map((s) => s.utf8 || "").join("").replace(/\n+/g, " ").trim();
    if (!text) continue;
    const start = ev.tStartMs || 0;
    const end = start + (ev.dDurationMs || 2500);
    cues.push({ start, end, text });
  }
  return cues;
}

function findCueAtTime(cues, ms) {
  for (let i = cues.length - 1; i >= 0; i--) {
    if (ms >= cues[i].start && ms <= cues[i].end) {
      return cues[i].text;
    }
  }
  return "";
}

function renderCurrentTime() {
  if (!origBox || !transBox || !videoEl) return;

  if (!settings.enabled) {
    origBox.style.display = "none";
    transBox.style.display = "none";
    return;
  }

  const nowMs = videoEl.currentTime * 1000;
  const origText = settings.origEnabled ? findCueAtTime(origCues, nowMs) : "";
  const transText = settings.transEnabled ? findCueAtTime(transCues, nowMs) : "";

  origBox.textContent = origText;
  origBox.style.display = origText ? "block" : "none";

  transBox.textContent = transText;
  transBox.style.display = transText ? "block" : "none";
}

function requestSubsFromPage(videoId) {
  const cacheKey = `${videoId}_${settings.targetLang}`;
  if (subtitleCache.has(cacheKey)) {
    const cached = subtitleCache.get(cacheKey);
    origCues = cached.orig;
    transCues = cached.trans;
    renderCurrentTime();
    return;
  }

  window.postMessage({
    type: "YT_DS_FETCH_SUBS",
    videoId,
    targetLang: settings.targetLang
  }, "*");
}

function mergeCuesIntoSentences(cues) {
  if (!cues.length) return [];
  const merged = [];
  let current = { start: cues[0].start, end: cues[0].end, text: cues[0].text };

  for (let i = 1; i < cues.length; i++) {
    const next = cues[i];
    const gap = next.start - current.end;
    const endsSentence = /[.!?؟…]["']?$/.test(current.text);
    const tooLong = current.text.length + next.text.length > 170;

    if (endsSentence || gap > 1400 || tooLong) {
      merged.push(current);
      current = { start: next.start, end: next.end, text: next.text };
    } else {
      current.text = `${current.text} ${next.text}`;
      current.end = next.end;
    }
  }
  merged.push(current);
  return merged;
}

async function translateBatchFree(texts, targetLang) {
  const joined = texts.join("\n");
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  if (!Array.isArray(data?.[0])) return null;
  const translatedFull = data[0].map((part) => part[0] || "").join("");
  return translatedFull.split("\n");
}

async function translateCuesSmooth(origCuesList, targetLang, videoId) {
  const sentences = mergeCuesIntoSentences(origCuesList);
  const result = new Array(sentences.length);

  let i = 0;
  while (i < sentences.length) {
    if (getVideoIdFromUrl() !== videoId || settings.targetLang !== targetLang) return;

    const batchIndices = [];
    const batchTexts = [];
    let charCount = 0;

    while (i < sentences.length && batchTexts.length < 12) {
      const txt = sentences[i].text;
      if (batchTexts.length > 0 && charCount + txt.length > 1000) break;
      batchIndices.push(i);
      batchTexts.push(txt);
      charCount += txt.length + 1;
      i++;
    }

    try {
      const translated = await translateBatchFree(batchTexts, targetLang);
      if (translated) {
        for (let j = 0; j < batchIndices.length; j++) {
          const idx = batchIndices[j];
          result[idx] = {
            start: sentences[idx].start,
            end: sentences[idx].end,
            text: (translated[j] || "").trim()
          };
        }
        transCues = result.filter(Boolean);
        renderCurrentTime();
      }
    } catch (e) {
      console.warn("[YT-DS] Smooth translate error:", e);
    }

    await new Promise((r) => setTimeout(r, 220));
  }

  const finalTrans = result.filter(Boolean);
  if (finalTrans.length > 0) {
    transCues = finalTrans;
    subtitleCache.set(`${videoId}_${targetLang}`, {
      orig: origCuesList,
      trans: transCues
    });
    renderCurrentTime();
  }
}

window.addEventListener("message", (event) => {
  if (event.source !== window || event.data?.type !== "YT_DS_SUBS_RESULT") return;
  const expectedId = getVideoIdFromUrl();
  if (!expectedId || event.data.videoId !== expectedId) return;

  const parsedOrig = parseJson3(event.data.origData);

  if (parsedOrig.length === 0 && retryCount < 6) {
    retryCount++;
    setTimeout(() => requestSubsFromPage(expectedId), 1500);
    return;
  }

  currentVideoId = expectedId;
  origCues = parsedOrig;
  renderCurrentTime();

  if (origCues.length > 0) {
    translateCuesSmooth(origCues, event.data.targetLang, expectedId);
  }
});

function attachVideoListener() {
  const v = document.querySelector("video.html5-main-video");
  if (!v || v === videoEl) return;
  if (videoEl) videoEl.removeEventListener("timeupdate", renderCurrentTime);
  videoEl = v;
  videoEl.addEventListener("timeupdate", renderCurrentTime);
}

function initForCurrentVideo() {
  const vid = getVideoIdFromUrl();
  if (!vid) return;

  origCues = [];
  transCues = [];
  retryCount = 0;

  let attempts = 0;
  const timer = setInterval(() => {
    attempts++;
    attachVideoListener();
    const ready = ensureOverlayBoxes();
    if (ready && videoEl) {
      requestSubsFromPage(vid);
      clearInterval(timer);
    } else if (attempts > 25) {
      clearInterval(timer);
    }
  }, 400);
}

window.addEventListener("yt-navigate-finish", () => {
  currentVideoId = null;
  setTimeout(initForCurrentVideo, 600);
});
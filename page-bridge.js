(() => {
  const capturedUrls = new Map(); // videoId -> latest timedtext URL (with pot token)

  function recordIfTimedText(url) {
    if (typeof url === "string" && url.includes("/api/timedtext")) {
      try {
        const u = new URL(url, location.origin);
        const vid = u.searchParams.get("v");
        if (vid) {
          capturedUrls.set(vid, u.toString());
          console.log("[YT-DS] Captured signed timedtext URL for:", vid);
        }
      } catch {}
    }
  }

  // ۱. شنود XHR خود یوتیوب
  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    recordIfTimedText(url);
    return origOpen.call(this, method, url, ...rest);
  };

  // ۲. شنود Fetch خود یوتیوب
  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    const url = typeof input === "string" ? input : input?.url;
    recordIfTimedText(url);
    return origFetch.call(this, input, init);
  };

  async function fetchJsonSafe(url) {
    try {
      const res = await origFetch.call(window, url, { credentials: "include" });
      if (!res.ok) {
        console.warn("[YT-DS] HTTP error:", res.status);
        return null;
      }
      const text = await res.text();
      if (!text || !text.trim().startsWith("{")) {
        console.warn("[YT-DS] Empty or non-JSON response");
        return null;
      }
      return JSON.parse(text);
    } catch (e) {
      console.warn("[YT-DS] Fetch exception:", e);
      return null;
    }
  }

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  window.addEventListener("message", async (event) => {
    if (event.source !== window || event.data?.type !== "YT_DS_FETCH_SUBS") return;

    const { videoId, targetLang } = event.data;
    let baseUrl = capturedUrls.get(videoId);

    // اگر هنوز زیرنویس لود نشده، یک لحظه دکمه CC پلیر رو چک کن
    if (!baseUrl) {
      const perf = performance.getEntriesByType("resource");
      for (let i = perf.length - 1; i >= 0; i--) {
        if (perf[i].name.includes("/api/timedtext") && perf[i].name.includes(`v=${videoId}`)) {
          baseUrl = perf[i].name;
          break;
        }
      }
    }

    if (!baseUrl) {
      console.warn("[YT-DS] No timedtext URL captured yet. Make sure CC button is ON.");
      window.postMessage({ type: "YT_DS_SUBS_RESULT", videoId, targetLang, origData: null, transData: null }, "*");
      return;
    }

    const origUrl = new URL(baseUrl);
    origUrl.searchParams.set("fmt", "json3");
    origUrl.searchParams.delete("tlang");

    const transUrl = new URL(baseUrl);
    transUrl.searchParams.set("fmt", "json3");
    transUrl.searchParams.set("tlang", targetLang);

    const origData = await fetchJsonSafe(origUrl.toString());
    await delay(300);
    const transData = await fetchJsonSafe(transUrl.toString());

    console.log("[YT-DS] Loaded cues -> orig:", !!origData, "trans:", !!transData);

    window.postMessage({
      type: "YT_DS_SUBS_RESULT",
      videoId,
      targetLang,
      origData,
      transData
    }, "*");
  });
})();
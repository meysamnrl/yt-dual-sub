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

const els = {
  enabled: document.getElementById("enabled"),
  targetLang: document.getElementById("targetLang"),
  origEnabled: document.getElementById("origEnabled"),
  origSize: document.getElementById("origSize"),
  origSizeVal: document.getElementById("origSizeVal"),
  origColor: document.getElementById("origColor"),
  transEnabled: document.getElementById("transEnabled"),
  transSize: document.getElementById("transSize"),
  transSizeVal: document.getElementById("transSizeVal"),
  transColor: document.getElementById("transColor"),
  resetPos: document.getElementById("resetPos")
};

chrome.storage.sync.get(DEFAULT_SETTINGS, (s) => {
  els.enabled.checked = s.enabled;
  els.targetLang.value = s.targetLang;

  els.origEnabled.checked = s.origEnabled;
  els.origSize.value = s.origSize;
  els.origSizeVal.textContent = s.origSize;
  els.origColor.value = s.origColor;

  els.transEnabled.checked = s.transEnabled;
  els.transSize.value = s.transSize;
  els.transSizeVal.textContent = s.transSize;
  els.transColor.value = s.transColor;
});

function save(key, value) {
  chrome.storage.sync.set({ [key]: value });
}

els.enabled.addEventListener("change", () => save("enabled", els.enabled.checked));
els.targetLang.addEventListener("change", () => save("targetLang", els.targetLang.value));

els.origEnabled.addEventListener("change", () => save("origEnabled", els.origEnabled.checked));
els.origSize.addEventListener("input", () => {
  const val = Number(els.origSize.value);
  els.origSizeVal.textContent = val;
  save("origSize", val);
});
els.origColor.addEventListener("input", () => save("origColor", els.origColor.value));

els.transEnabled.addEventListener("change", () => save("transEnabled", els.transEnabled.checked));
els.transSize.addEventListener("input", () => {
  const val = Number(els.transSize.value);
  els.transSizeVal.textContent = val;
  save("transSize", val);
});
els.transColor.addEventListener("input", () => save("transColor", els.transColor.value));

els.resetPos.addEventListener("click", () => {
  chrome.storage.sync.set({
    origPos: DEFAULT_SETTINGS.origPos,
    transPos: DEFAULT_SETTINGS.transPos
  });
});
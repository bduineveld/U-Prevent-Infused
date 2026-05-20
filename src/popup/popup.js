// Toolbar popup. Reads the active tab to decide which locale to use, then
// passes any pasted text to the content script via the background worker.
(async function () {
  "use strict";

  const SUPPORTED = [
    "score2", "score2OP", "score2Diabetes",
    "smart2Score", "smartReach", "dial2Model", "lifeCvd2"
  ];
  const CALCULATOR_URL_RE = new RegExp(
    "^https:\\/\\/u-prevent\\.(nl|com)\\/calculators\\/(" +
      SUPPORTED.join("|") + ")(?:[\\/?#]|$)"
  );

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url || "";
  const isOnCalculator = CALCULATOR_URL_RE.test(url);
  const locale = url.includes("u-prevent.nl") ? "nl" : "en";

  const FALLBACK_NOT_CALC = {
    nl: "Open een ondersteunde calculator op u-prevent.nl of .com.",
    en: "Open a supported calculator on u-prevent.nl or .com."
  };

  let strings = null;
  try {
    const res = await fetch(chrome.runtime.getURL(`src/i18n/${locale}.json`));
    if (res.ok) strings = await res.json();
  } catch (_) { /* ignore */ }

  const t = (k, fallback) => {
    const parts = k.split(".");
    let v = strings;
    for (const p of parts) v = v?.[p];
    return v ?? fallback;
  };

  document.documentElement.lang = locale;

  const titleEl    = document.getElementById("popup-title");
  const subtitleEl = document.getElementById("popup-subtitle");
  const textareaEl = document.getElementById("popup-text");
  const pasteBtn   = document.getElementById("popup-paste");
  const fillBtn    = document.getElementById("popup-fill");
  const statusEl   = document.getElementById("popup-status");
  const linksEl    = document.getElementById("popup-links");
  const linkNlEl   = document.getElementById("popup-link-nl");
  const linkEnEl   = document.getElementById("popup-link-en");

  titleEl.textContent    = "U-Prevent Infused";
  subtitleEl.textContent = t("modalTitle", "Paste lab values");
  textareaEl.placeholder = t("placeholder", "");
  pasteBtn.textContent   = t("btnPasteClipboard", "Paste from clipboard");
  fillBtn.textContent    = t("btnFill", "Fill all");

  if (!isOnCalculator) {
    statusEl.textContent = FALLBACK_NOT_CALC[locale];
    pasteBtn.disabled = true;
    fillBtn.disabled = true;
    linksEl.hidden = false;
    if (locale === "nl") {
      linkNlEl.textContent = "Open NL calculators";
      linkEnEl.textContent = "Open EN calculators";
    } else {
      linkNlEl.textContent = "Open NL calculators";
      linkEnEl.textContent = "Open EN calculators";
    }
    return;
  }

  pasteBtn.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) textareaEl.value = text;
    } catch (err) {
      statusEl.textContent = String(err?.message || err);
      statusEl.classList.add("is-error");
    }
  });

  fillBtn.addEventListener("click", async () => {
    const text = (textareaEl.value || "").trim();
    if (!text) return;
    statusEl.textContent = "";
    statusEl.classList.remove("is-error", "is-ok");
    fillBtn.disabled = true;
    try {
      const response = await chrome.runtime.sendMessage({ type: "uprevent.fillFromPopup", text });
      if (response?.ok) {
        statusEl.textContent = t("filledToast", "Done.").replace("{n}", "?");
        statusEl.classList.add("is-ok");
        setTimeout(() => window.close(), 600);
      } else {
        statusEl.textContent = response?.error === "not-on-calculator"
          ? FALLBACK_NOT_CALC[locale]
          : (response?.error || "Error");
        statusEl.classList.add("is-error");
      }
    } catch (err) {
      statusEl.textContent = String(err?.message || err);
      statusEl.classList.add("is-error");
    } finally {
      fillBtn.disabled = false;
    }
  });
})();

// Routes "fill" requests from the popup to the active SCORE2 tab, and
// handles cross-extension requests (e.g. from Bricks Infused) to open a
// specific calculator tab and prefill it with a piece of text.
const SCORE2_URL_RE = /^https:\/\/u-prevent\.(nl|com)\/calculators\/score2/;

const SUPPORTED_CALCULATORS = new Set([
  "score2",
  "score2OP",
  "score2Diabetes",
  "smart2Score",
  "smartReach",
  "dial2Model",
  "lifeCvd2"
]);

const CALCULATOR_URL_RE = new RegExp(
  "^https:\\/\\/u-prevent\\.(nl|com)\\/calculators\\/(" +
    [...SUPPORTED_CALCULATORS].join("|") +
    ")(?:[\\/?#]|$)"
);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "uprevent.fillFromPopup") return false;

  (async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !SCORE2_URL_RE.test(tab.url || "")) {
        sendResponse({ ok: false, error: "not-on-score2" });
        return;
      }
      const response = await chrome.tabs.sendMessage(tab.id, {
        type: "uprevent.fillFromText",
        text: message.text || ""
      });
      sendResponse(response ?? { ok: true });
    } catch (err) {
      sendResponse({ ok: false, error: String(err?.message || err) });
    }
  })();

  return true;
});

// Cross-extension messaging: invoked by Bricks Infused (or any other
// extension whose ID is listed in manifest.json -> externally_connectable.ids).
chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== "string") return false;

  if (message.type === "uprevent.ping") {
    sendResponse({ ok: true, version: chrome.runtime.getManifest().version });
    return true;
  }

  if (message.type === "uprevent.openAndFill") {
    const calculatorPath = String(message.calculatorPath || "").trim();
    if (!SUPPORTED_CALCULATORS.has(calculatorPath)) {
      sendResponse({ ok: false, error: "unsupported-calculator" });
      return true;
    }
    const text = typeof message.text === "string" ? message.text : "";
    const url = `https://u-prevent.nl/calculators/${calculatorPath}`;

    chrome.tabs.create({ url }, (tab) => {
      if (chrome.runtime.lastError || !tab?.id) {
        sendResponse({ ok: false, error: chrome.runtime.lastError?.message || "tab-create-failed" });
        return;
      }
      const tabId = tab.id;
      let settled = false;

      const finish = (resp) => {
        if (settled) return;
        settled = true;
        chrome.tabs.onUpdated.removeListener(onUpdated);
        clearTimeout(timeoutHandle);
        sendResponse(resp);
      };

      const onUpdated = (updatedTabId, info, updatedTab) => {
        if (updatedTabId !== tabId) return;
        if (info.status !== "complete") return;
        const targetUrl = updatedTab?.url || "";
        if (!CALCULATOR_URL_RE.test(targetUrl)) return;
        // The content script runs at document_idle; give it a moment to register
        // its onMessage listener before we send the fill payload.
        setTimeout(() => {
          chrome.tabs.sendMessage(tabId, { type: "uprevent.fillFromText", text }, (resp) => {
            if (chrome.runtime.lastError) {
              finish({ ok: false, error: chrome.runtime.lastError.message });
            } else {
              finish(resp || { ok: true });
            }
          });
        }, 250);
      };

      chrome.tabs.onUpdated.addListener(onUpdated);
      const timeoutHandle = setTimeout(() => {
        finish({ ok: false, error: "timeout-waiting-for-tab-load" });
      }, 20000);
    });
    return true;
  }

  return false;
});

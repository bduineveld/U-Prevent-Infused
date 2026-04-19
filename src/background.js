// Routes "fill" requests from the popup to the active SCORE2 tab.
const SCORE2_URL_RE = /^https:\/\/u-prevent\.(nl|com)\/calculators\/score2/;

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

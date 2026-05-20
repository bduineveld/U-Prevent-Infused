// Injects the floating action button + paste/preview/fill modal on
// SCORE2 pages, and exposes a message handler so the toolbar popup can
// trigger the same flow with a piece of text.
(function () {
  "use strict";

  const LOCALE = location.hostname.endsWith(".nl") ? "nl" : "en";
  const ICON_URL = chrome.runtime.getURL("icons/48.png");

  const FALLBACK_STRINGS = {
    nl: {
      fabTitle: "U-Prevent Infused",
      modalTitle: "Plak labwaarden",
      intro: "Plak hier een stuk tekst.",
      placeholder: "",
      btnPasteClipboard: "Uit klembord plakken",
      btnAnalyse: "Analyseer",
      btnFill: "Vul alles in",
      btnClose: "Sluiten",
      btnCancel: "Annuleren",
      previewTitle: "Voorstel",
      previewHint: "",
      noResults: "Geen waarden gevonden.",
      outOfRange: "Buiten bereik",
      filledToast: "{n} velden ingevuld.",
      filledToastSingular: "{n} veld ingevuld.",
      filledToastPlural: "{n} velden ingevuld.",
      skippedToast: "Niet ingevuld: {fields}.",
      fields: { age: "Leeftijd", sex: "Geslacht", isSmoking: "Roken", sbp: "Systolische bloeddruk", cholUnit: "Eenheid", totalCholesterol: "Totaal", hdlCholesterol: "HDL", ldlCholesterol: "LDL" },
      values: { male: "Man", female: "Vrouw", smokerTrue: "Ja", smokerFalse: "Nee" }
    },
    en: {
      fabTitle: "U-Prevent Infused",
      modalTitle: "Paste lab values",
      intro: "Paste any text below.",
      placeholder: "",
      btnPasteClipboard: "Paste from clipboard",
      btnAnalyse: "Analyse",
      btnFill: "Fill all",
      btnClose: "Close",
      btnCancel: "Cancel",
      previewTitle: "Suggestions",
      previewHint: "",
      noResults: "No values found.",
      outOfRange: "Out of range",
      filledToast: "Filled {n} fields.",
      filledToastSingular: "Filled {n} field.",
      filledToastPlural: "Filled {n} fields.",
      skippedToast: "Not filled: {fields}.",
      fields: { age: "Age", sex: "Sex", isSmoking: "Smoking", sbp: "Systolic blood pressure", cholUnit: "Unit", totalCholesterol: "Total chol", hdlCholesterol: "HDL", ldlCholesterol: "LDL" },
      values: { male: "Male", female: "Female", smokerTrue: "Yes", smokerFalse: "No" }
    }
  };

  let strings = FALLBACK_STRINGS[LOCALE];

  async function loadStrings() {
    try {
      const url = chrome.runtime.getURL(`src/i18n/${LOCALE}.json`);
      const res = await fetch(url);
      if (res.ok) strings = await res.json();
    } catch (_) { /* keep fallback */ }
  }

  function t(key) {
    return key.split(".").reduce((obj, k) => (obj && obj[k] != null ? obj[k] : null), strings) ?? key;
  }

  // Fields rendered as a Ja/Nee label. Add new boolean fields here only.
  const BOOL_FIELDS = new Set([
    "isSmoking", "usingMediterraneanDiet", "diabetesDiagnosis",
    "heartFailure", "atrialFibrillation",
    "usingEze", "usingBemp", "usingEPA", "usingGlp1", "usingSglt2",
    "usingColchicine", "retinopathy", "insulin"
  ]);

  const bool = (v) => t(v ? "values.smokerTrue" : "values.smokerFalse");
  const lookup = (prefix) => (v) => t(`values.${prefix}${v}`) || String(v);

  // Field-specific renderers; everything else falls back to BOOL_FIELDS or String(v).
  const VALUE_RENDERERS = {
    riskRegion:             (v) => t(`values.${v}`),
    sex:                    (v) => t(`values.${v}`),
    region:                 lookup("region_"),
    cholUnit:               (v) => v,
    hba1cUnit:              (v) => v,
    creatininUnit:          (v) => v,
    cardiovascularDiseases: (v) => Array.isArray(v) ? v.map((x) => t(`values.${x}`)).join(", ") : String(v),
    statinType:             lookup("statin_"),
    statinDose:             (v) => `${v} mg`,
    pcsk9:                  lookup("pcsk9_"),
    dial2Version:           lookup("dial2_"),
    bmiChoice:              lookup("bmiChoice_"),
    albuminuria:            lookup("albuminuria_"),
    usingAnticoag:          (v) => typeof v === "boolean" ? bool(v) : (t(`values.anticoag_${v}`) || String(v))
  };

  function renderValue(field, value) {
    const r = VALUE_RENDERERS[field];
    if (r) return r(value);
    if (BOOL_FIELDS.has(field)) return bool(value);
    return String(value);
  }

  function getActiveFields() {
    const calc = window.UPreventFill?.detectCalculator?.();
    return window.UPreventParser.getFields(calc);
  }

  // ---------- DOM helpers ----------

  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v !== false && v != null) {
        node.setAttribute(k, v);
      }
    }
    for (const c of children) {
      if (c == null) continue;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return node;
  }

  // ---------- FAB ----------

  let fabEl = null;
  function ensureFab() {
    if (fabEl && document.body.contains(fabEl)) return;
    fabEl = el("button", {
      class: "uprevent-fab",
      title: t("fabTitle"),
      "aria-label": t("fabTitle"),
      onclick: () => openModal()
    }, el("img", { src: ICON_URL, alt: "" }));
    document.body.appendChild(fabEl);
  }

  // ---------- Modal ----------

  let overlayEl = null;
  let textareaEl = null;
  let previewEl = null;
  let fillBtn = null;
  let lastSuggestions = null;

  function openModal(prefillText = "") {
    if (overlayEl) {
      if (prefillText) {
        textareaEl.value = prefillText;
        analyse();
      }
      return;
    }

    textareaEl = el("textarea", {
      class: "uprevent-modal__textarea",
      placeholder: t("placeholder"),
      "aria-label": t("modalTitle")
    });
    if (prefillText) textareaEl.value = prefillText;

    previewEl = el("div", { class: "uprevent-preview-host" });

    fillBtn = el("button", {
      class: "uprevent-btn uprevent-btn--primary",
      disabled: "true",
      onclick: applySelection
    }, t("btnFill"));

    const modal = el("div", { class: "uprevent-modal", role: "dialog", "aria-modal": "true" },
      el("div", { class: "uprevent-modal__header" },
        el("img", { src: ICON_URL, alt: "" }),
        el("h2", {}, t("modalTitle")),
        el("button", { class: "uprevent-modal__close", "aria-label": t("btnClose"), onclick: closeModal }, "\u2715")
      ),
      el("div", { class: "uprevent-modal__body" },
        el("p", { class: "uprevent-modal__intro" }, t("intro")),
        textareaEl,
        el("div", { class: "uprevent-modal__row" },
          el("button", { class: "uprevent-btn uprevent-btn--ghost", onclick: pasteFromClipboard }, t("btnPasteClipboard")),
          el("button", { class: "uprevent-btn uprevent-btn--ghost", onclick: analyse }, t("btnAnalyse"))
        ),
        previewEl
      ),
      el("div", { class: "uprevent-modal__footer" },
        el("button", { class: "uprevent-btn uprevent-btn--ghost", onclick: closeModal }, t("btnCancel")),
        fillBtn
      )
    );

    overlayEl = el("div", { class: "uprevent-overlay", onclick: (e) => { if (e.target === overlayEl) closeModal(); } }, modal);
    document.body.appendChild(overlayEl);
    document.addEventListener("keydown", onKeyDown);
    if (prefillText) analyse(); else textareaEl.focus();
  }

  function closeModal() {
    if (!overlayEl) return;
    document.removeEventListener("keydown", onKeyDown);
    overlayEl.remove();
    overlayEl = null;
    textareaEl = null;
    previewEl = null;
    fillBtn = null;
    lastSuggestions = null;
  }

  function onKeyDown(e) {
    if (e.key === "Escape") closeModal();
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      if (lastSuggestions) applySelection(); else analyse();
    }
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        textareaEl.value = text;
        analyse();
      }
    } catch (err) {
      console.warn("[U-Prevent Infused] clipboard read failed", err);
    }
  }

  function analyse() {
    const text = (textareaEl?.value || "").trim();
    const calc = window.UPreventFill?.detectCalculator?.();
    lastSuggestions = window.UPreventParser.extractValues(text, calc);
    renderPreview();
  }

  function renderPreview() {
    if (!previewEl) return;
    previewEl.innerHTML = "";

    const items = getActiveFields()
      .map((field) => ({ field, suggestion: lastSuggestions?.[field] }))
      .filter((x) => x.suggestion);

    if (!items.length) {
      previewEl.appendChild(el("div", { class: "uprevent-empty" }, t("noResults")));
      fillBtn.disabled = true;
      return;
    }

    const list = el("ul", { class: "uprevent-preview__list" });
    for (const { field, suggestion } of items) {
      const checkbox = el("input", {
        type: "checkbox",
        "data-field": field,
        onchange: updateFillButton
      });
      checkbox.checked = !suggestion.outOfRange;

      const labelText = t(`fields.${field}`);
      const valueText = renderValue(field, suggestion.value);

      const labelEl = el("div", { class: "uprevent-preview__label" },
        el("strong", {}, labelText),
        suggestion.sourceSnippet ? el("span", { class: "uprevent-preview__source" }, `"${suggestion.sourceSnippet}"`) : null
      );

      if (suggestion.outOfRange) {
        labelEl.appendChild(el("span", { class: "uprevent-preview__warn" }, t("outOfRange")));
      }

      list.appendChild(el("li", { class: "uprevent-preview__item" },
        checkbox,
        labelEl,
        el("div", { class: "uprevent-preview__value" }, valueText)
      ));
    }

    previewEl.appendChild(el("div", { class: "uprevent-preview" },
      el("div", { class: "uprevent-preview__head" },
        el("h3", {}, t("previewTitle")),
        el("span", { class: "uprevent-preview__hint" }, t("previewHint"))
      ),
      list
    ));

    updateFillButton();
  }

  function updateFillButton() {
    if (!previewEl || !fillBtn) return;
    const anyChecked = !!previewEl.querySelector('input[type="checkbox"]:checked');
    fillBtn.disabled = !anyChecked;
  }

  async function applySelection() {
    if (!lastSuggestions) return;
    const selected = {};
    previewEl.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
      const field = cb.getAttribute("data-field");
      const sug = lastSuggestions[field];
      if (sug) selected[field] = sug.value;
    });
    if (!Object.keys(selected).length) return;

    const { filled, skipped } = await window.UPreventFill.applyAll(selected);
    closeModal();
    showToast(filled, skipped);
  }

  function showToast(filled, skipped) {
    const count = filled.length;
    const key = count === 1 ? "filledToastSingular" : "filledToastPlural";
    const rawMain = t(key) !== key ? t(key) : t("filledToast");
    const main = rawMain.replace("{n}", String(count));
    const skippedMsg = skipped.length
      ? " " + t("skippedToast").replace("{fields}", skipped.map((f) => t(`fields.${f}`)).join(", "))
      : "";
    const toast = el("div", { class: "uprevent-toast" }, main + skippedMsg);
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4500);
  }

  // ---------- Boot ----------

  // The SCORE2 page uses `data-cy` attributes on its inputs; we use them as
  // a quick "form is hydrated" signal. Other calculators may not expose the
  // exact same selectors, so we also fall back to a generic "any input
  // rendered" check so the FAB still appears (and the parser still works).
  function isFormReady() {
    return !!document.querySelector(
      'input[data-cy="ageField"], input[data-cy="sbpField"], form input, form select'
    );
  }

  function waitForForm(onReady) {
    if (isFormReady()) {
      onReady();
      return;
    }
    const observer = new MutationObserver(() => {
      if (isFormReady()) {
        observer.disconnect();
        onReady();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 30000);
  }

  // Listen for popup-driven fills.
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "uprevent.fillFromText") {
      ensureFab();
      openModal(msg.text || "");
      sendResponse({ ok: true });
      return true;
    }
    return false;
  });

  loadStrings().then(() => {
    waitForForm(ensureFab);
  });
})();

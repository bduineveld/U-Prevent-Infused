// Angular/Formly-friendly form-fill helpers.
// SCORE2 inputs are bound to Angular reactive forms, so we must invoke the
// native value setter and dispatch input/change/blur events for the framework
// to register the new value.
//
// =============================================================================
// PER-CALCULATOR FILLERS
// =============================================================================
// SCORE2 is fully wired via the data-cy attributes below. The other six
// calculators (score2OP, score2Diabetes, smart2Score, smartReach, dial2Model,
// lifeCvd2) have not yet been mapped. To add a new one:
//
//   1. Open the calculator page (https://u-prevent.nl/calculators/<name>) and
//      inspect each input/radio/switch to find its `data-cy` attribute.
//   2. Add an entry to CALCULATOR_FILLERS below with the same shape as
//      `score2`, replacing the data-cy values with the ones for that page.
//   3. Optionally re-use the helpers (fillNumber/clickRadio/setSwitch) or add
//      new helpers for unusual widgets (dropdowns, multi-step forms, etc.).
//
// Until a calculator has its own entry, applyAll() falls back to the SCORE2
// fillers (graceful degradation: same field shapes, often partial matches).
// The modal will still parse the text and show the values so the user can
// type them in manually.
// =============================================================================
(function () {
  "use strict";

  function setNativeValue(el, value) {
    if (!el) return false;
    const proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) {
      desc.set.call(el, String(value));
    } else {
      el.value = String(value);
    }
    el.dispatchEvent(new Event("input",  { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur",   { bubbles: true }));
    return true;
  }

  function fillNumber(dataCy, value) {
    const el = document.querySelector(`input[data-cy="${dataCy}"]`);
    if (!el) return false;
    const numeric = typeof value === "number" ? value : parseFloat(String(value).replace(",", "."));
    if (!Number.isFinite(numeric)) return false;
    return setNativeValue(el, numeric);
  }

  function clickRadio(dataCy) {
    const el = document.querySelector(`input[data-cy="${dataCy}"]`);
    if (!el) return false;
    if (el.checked) return true;
    el.click();
    return true;
  }

  function setSwitch(dataCy, desired) {
    const el = document.querySelector(`input[data-cy="${dataCy}"]`);
    if (!el) return false;
    const want = !!desired;
    if (el.checked === want) return true;
    el.click();
    return true;
  }

  // SCORE2 field-level fillers (verified working).
  const SCORE2_FILLERS = {
    riskRegion:       (v) => clickRadio(v === "veryHigh" ? "vhighInput" : v === "high" ? "highInput" : v === "moderate" ? "modInput" : "lowInput"),
    age:              (v) => fillNumber("ageField", v),
    sbp:              (v) => fillNumber("sbpField", v),
    totalCholesterol: (v) => fillNumber("totalCholesterolField", v),
    hdlCholesterol:   (v) => fillNumber("hdlCholesterolField", v),
    ldlCholesterol:   (v) => fillNumber("ldlCholesterolField", v),
    isSmoking:        (v) => setSwitch("isSmokingField", v),
    sex:              (v) => clickRadio(v === "male" ? "MInput" : "FInput"),
    cholUnit:         (v) => clickRadio(v === "mg/dL" ? "mg/dLInput" : "mmol/LInput")
  };

  // Per-calculator filler maps. Add new ones here as their data-cy attributes
  // are mapped (see header comment for instructions).
  const CALCULATOR_FILLERS = {
    score2: SCORE2_FILLERS
    // TODO: score2OP, score2Diabetes, smart2Score, smartReach, dial2Model, lifeCvd2
  };

  // Detect which calculator the current page is for.
  function detectCalculator() {
    const m = location.pathname.match(/\/calculators\/([^/?#]+)/);
    return m ? m[1] : null;
  }

  // Apply suggestions in the right order. The cholesterol unit must be set
  // before the cholesterol values so that Angular's unit-bound validators see
  // the correct unit when the values come in.
  const ORDER = [
    "riskRegion",
    "sex",
    "age",
    "isSmoking",
    "sbp",
    "cholUnit",
    "totalCholesterol",
    "hdlCholesterol",
    "ldlCholesterol"
  ];

  async function applyAll(selected) {
    const calculator = detectCalculator();
    // Use the calculator-specific fillers when known; otherwise fall back to
    // the SCORE2 fillers. Many calculators reuse the same data-cy values, so
    // the fallback often works for at least a subset of the fields.
    const fillers = (calculator && CALCULATOR_FILLERS[calculator]) || SCORE2_FILLERS;

    const filled = [];
    const skipped = [];
    for (const key of ORDER) {
      if (!(key in selected)) continue;
      const value = selected[key];
      if (value == null) continue;
      const filler = fillers[key];
      if (!filler) { skipped.push(key); continue; }
      const ok = filler(value);
      if (ok) filled.push(key); else skipped.push(key);
      // Yield a tick between fields to let Angular settle.
      await new Promise((r) => setTimeout(r, 30));
    }
    return { filled, skipped, calculator };
  }

  window.UPreventFill = {
    setNativeValue,
    fillNumber,
    clickRadio,
    setSwitch,
    applyAll,
    Fillers: SCORE2_FILLERS,
    CALCULATOR_FILLERS,
    detectCalculator
  };
})();

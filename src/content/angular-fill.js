// Angular/Formly-friendly form-fill helpers.
// SCORE2 inputs are bound to Angular reactive forms, so we must invoke the
// native value setter and dispatch input/change/blur events for the framework
// to register the new value.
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

  // Field-level fillers used by content.js.
  const Fillers = {
    age:              (v) => fillNumber("ageField", v),
    sbp:              (v) => fillNumber("sbpField", v),
    totalCholesterol: (v) => fillNumber("totalCholesterolField", v),
    hdlCholesterol:   (v) => fillNumber("hdlCholesterolField", v),
    ldlCholesterol:   (v) => fillNumber("ldlCholesterolField", v),
    isSmoking:        (v) => setSwitch("isSmokingField", v),
    sex:              (v) => clickRadio(v === "male" ? "MInput" : "FInput"),
    cholUnit:         (v) => clickRadio(v === "mg/dL" ? "mg/dLInput" : "mmol/LInput")
  };

  // Apply suggestions in the right order. The cholesterol unit must be set
  // before the cholesterol values so that Angular's unit-bound validators see
  // the correct unit when the values come in.
  const ORDER = [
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
    const filled = [];
    const skipped = [];
    for (const key of ORDER) {
      if (!(key in selected)) continue;
      const value = selected[key];
      if (value == null) continue;
      const filler = Fillers[key];
      if (!filler) { skipped.push(key); continue; }
      const ok = filler(value);
      if (ok) filled.push(key); else skipped.push(key);
      // Yield a tick between fields to let Angular settle.
      await new Promise((r) => setTimeout(r, 30));
    }
    return { filled, skipped };
  }

  window.UPreventFill = { setNativeValue, fillNumber, clickRadio, setSwitch, applyAll, Fillers };
})();

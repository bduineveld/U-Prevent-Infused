// Angular/Formly-friendly form-fill helpers.
// Each calculator maps logical field keys to data-cy selectors on the page.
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

  function toggleCheckbox(dataCy, desired) {
    const el = document.querySelector(`input[data-cy="${dataCy}"]`);
    if (!el) return false;
    const want = !!desired;
    if (el.checked === want) return true;
    el.click();
    return true;
  }

  function fillSelect(dataCy, value) {
    const el = document.querySelector(`select[data-cy="${dataCy}"]`);
    if (!el) return false;
    el.value = String(value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  const RISK_REGION_CY = {
    veryHigh: "vhighInput",
    high: "highInput",
    moderate: "modInput",
    low: "lowInput"
  };

  const RISK_REGION_DIAL2_CY = {
    low: "lowInput",
    moderate: "modInput"
  };

  const DIAL2_VERSION_CY = {
    core: "CoreInput",
    extended: "ExtendedInput"
  };

  const ALBUMINURIA_CY = {
    none: "NoneInput",
    micro: "MicroInput",
    macro: "MacroInput"
  };

  const CVD_CHECKBOX_CY = {
    coronaryArteryDisease: "coronaryArteryDiseaseInput",
    cerebrovascularDisease: "cerebrovascularDiseaseInput",
    peripheralArteryDisease: "peripheralArteryDiseaseInput",
    aorticAneurysm: "aorticAneurysmInput"
  };

  const CVD_REACH_CHECKBOX_CY = {
    coronaryArteryDisease: "coronaryArteryDiseaseInput",
    cerebrovascularDisease: "cerebrovascularDiseaseInput",
    peripheralArteryDisease: "peripheralArteryDiseaseInput"
  };

  const REGION_CY = {
    westernEurope: "Western EuropeInput",
    netherlands: "NetherlandsInput",
    northAmerica: "North AmericaInput",
    other: "OtherInput"
  };

  function setCvdCheckboxes(checkboxMap, list) {
    const selected = Array.isArray(list) ? list : [list];
    let ok = true;
    for (const [key, dataCy] of Object.entries(checkboxMap)) {
      if (!toggleCheckbox(dataCy, selected.includes(key))) ok = false;
    }
    return ok;
  }

  const STATIN_TYPE_CY = {
    none: "No statinInput",
    atorvastatin: "AtorvastatinInput",
    fluvastatin: "FluvastatinInput",
    lovastatin: "LovastatinInput",
    pravastatin: "PravastatinInput",
    rosuvastatin: "RosuvastatinInput",
    simvastatin: "SimvastatinInput"
  };

  const STATIN_DOSE_CY = {
    5: "5 mgInput",
    10: "10 mgInput",
    20: "20 mgInput",
    40: "40 mgInput",
    80: "80 mgInput"
  };

  const PCSK9_CY = {
    none: "No PCSK9 inhibitorInput",
    mab: "Evolocumab/AlirocumabInput",
    inclisiran: "InclisiranInput"
  };

  const ANTICOAG_CY = {
    0: "0Input",
    1: "1Input",
    2: "2Input",
    3: "3Input"
  };

  const sharedFillers = {
    riskRegion:       (v) => clickRadio(RISK_REGION_CY[v] || RISK_REGION_CY.low),
    age:              (v) => fillNumber("ageField", v),
    sbp:              (v) => fillNumber("sbpField", v),
    totalCholesterol: (v) => fillNumber("totalCholesterolField", v),
    hdlCholesterol:   (v) => fillNumber("hdlCholesterolField", v),
    ldlCholesterol:   (v) => fillNumber("ldlCholesterolField", v),
    isSmoking:        (v) => setSwitch("isSmokingField", v),
    sex:              (v) => clickRadio(v === "male" ? "MInput" : "FInput"),
    cholUnit:         (v) => clickRadio(v === "mg/dL" ? "mg/dLInput" : "mmol/LInput")
  };

  const SCORE2_FILLERS = { ...sharedFillers };

  const SCORE2_OP_FILLERS = {
    ...sharedFillers,
    usingMediterraneanDiet: (v) => setSwitch("usingMediterraneanDietField", v),
    stepCount: (v) => fillNumber("stepCountField", v),
    diabetesDiagnosis: (v) => setSwitch("diabetesDiagnosisField", v),
    statinType: (v) => clickRadio(STATIN_TYPE_CY[v] || STATIN_TYPE_CY.none),
    statinDose: (v) => clickRadio(STATIN_DOSE_CY[v] || STATIN_DOSE_CY[Number(v)])
  };

  const LIFE_CVD2_FILLERS = {
    ...SCORE2_OP_FILLERS,
    usingEze: (v) => setSwitch("usingEzeField", v),
    usingBemp: (v) => setSwitch("usingBempField", v),
    usingAnticoag: (v) => setSwitch("usingAnticoagField", v)
  };

  const SCORE2_DIABETES_FILLERS = {
    ...sharedFillers,
    ageDiabetes: (v) => fillNumber("ageDiabetesField", v),
    usingMediterraneanDiet: (v) => setSwitch("usingMediterraneanDietField", v),
    stepCount: (v) => fillNumber("stepCountField", v),
    egfr: (v) => fillNumber("egfrField", v),
    hba1c: (v) => fillNumber("hba1cField", v),
    hba1cUnit: (v) => fillSelect("hba1cUnit", v),
    statinType: (v) => clickRadio(STATIN_TYPE_CY[v] || STATIN_TYPE_CY.none),
    statinDose: (v) => clickRadio(STATIN_DOSE_CY[v] || STATIN_DOSE_CY[Number(v)]),
    usingEze: (v) => setSwitch("usingEzeField", v),
    usingBemp: (v) => setSwitch("usingBempField", v),
    pcsk9: (v) => clickRadio(PCSK9_CY[v] || PCSK9_CY.none),
    usingAnticoag: (v) => setSwitch("usingAnticoagField", v),
    usingGlp1: (v) => setSwitch("usingGlp1Field", v),
    usingSglt2: (v) => setSwitch("usingSglt2Field", v)
  };

  const DIAL2_FILLERS = {
    ...SCORE2_DIABETES_FILLERS,
    riskRegion: (v) => clickRadio(RISK_REGION_DIAL2_CY[v] || RISK_REGION_DIAL2_CY.low),
    dial2Version: (v) => clickRadio(DIAL2_VERSION_CY[v] || DIAL2_VERSION_CY.core),
    retinopathy: (v) => setSwitch("retinopathyField", v),
    insulin: (v) => setSwitch("insulinField", v),
    albuminuria: (v) => clickRadio(ALBUMINURIA_CY[v] || ALBUMINURIA_CY.none),
    bmiChoice: (v) => clickRadio(v === "calculate" ? "calculateInput" : "directInput"),
    bmiHeight: (v) => fillNumber("bmiHeightField", v),
    bmiWeight: (v) => fillNumber("bmiWeightField", v),
    bmi: (v) => fillNumber("bmiField", v)
  };

  const SMART2_FILLERS = {
    ...sharedFillers,
    usingMediterraneanDiet: (v) => setSwitch("usingMediterraneanDietField", v),
    stepCount:              (v) => fillNumber("stepCountField", v),
    yearsSinceFirstDiagnosis: (v) => fillNumber("yearsSinceFirstDiagnosisField", v),
    cardiovascularDiseases: (v) => setCvdCheckboxes(CVD_CHECKBOX_CY, v),
    diabetesDiagnosis: (v) => setSwitch("diabetesDiagnosisField", v),
    egfr: (v) => fillNumber("egfrField", v),
    crp: (v) => fillNumber("crpField", v),
    hba1c: (v) => fillNumber("hba1cField", v),
    hba1cUnit: (v) => fillSelect("hba1cUnit", v),
    statinType: (v) => clickRadio(STATIN_TYPE_CY[v] || STATIN_TYPE_CY.none),
    statinDose: (v) => clickRadio(STATIN_DOSE_CY[v] || STATIN_DOSE_CY[Number(v)]),
    usingEze: (v) => setSwitch("usingEzeField", v),
    usingBemp: (v) => setSwitch("usingBempField", v),
    pcsk9: (v) => clickRadio(PCSK9_CY[v] || PCSK9_CY.none),
    usingAnticoag: (v) => clickRadio(ANTICOAG_CY[v] ?? ANTICOAG_CY[0]),
    usingColchicine: (v) => setSwitch("usingColchicineField", v),
    usingEPA: (v) => setSwitch("usingEPAField", v)
  };

  const SMART_REACH_FILLERS = {
    sex:              (v) => clickRadio(v === "male" ? "MInput" : "FInput"),
    age:              (v) => fillNumber("ageField", v),
    region:           (v) => clickRadio(REGION_CY[v] || REGION_CY.other),
    isSmoking:        (v) => setSwitch("isSmokingField", v),
    usingMediterraneanDiet: (v) => setSwitch("usingMediterraneanDietField", v),
    stepCount:              (v) => fillNumber("stepCountField", v),
    cardiovascularDiseases: (v) => setCvdCheckboxes(CVD_REACH_CHECKBOX_CY, v),
    diabetesDiagnosis: (v) => setSwitch("diabetesDiagnosisField", v),
    heartFailure: (v) => setSwitch("heartFailureField", v),
    atrialFibrillation: (v) => setSwitch("atrialFibrillationField", v),
    sbp:              (v) => fillNumber("sbpField", v),
    creatinin:        (v) => fillNumber("creatininField", v),
    creatininUnit:    (v) => fillSelect("creatininUnit", v),
    hba1c:            (v) => fillNumber("hba1cField", v),
    hba1cUnit:        (v) => fillSelect("hba1cUnit", v),
    cholUnit:         (v) => clickRadio(v === "mg/dL" ? "mg/dLInput" : "mmol/LInput"),
    totalCholesterol: (v) => fillNumber("totalCholesterolField", v),
    ldlCholesterol:   (v) => fillNumber("ldlCholesterolField", v),
    statinType: (v) => clickRadio(STATIN_TYPE_CY[v] || STATIN_TYPE_CY.none),
    statinDose: (v) => clickRadio(STATIN_DOSE_CY[v] || STATIN_DOSE_CY[Number(v)]),
    usingEze: (v) => setSwitch("usingEzeField", v),
    usingBemp: (v) => setSwitch("usingBempField", v),
    pcsk9: (v) => clickRadio(PCSK9_CY[v] || PCSK9_CY.none),
    usingAnticoag: (v) => clickRadio(ANTICOAG_CY[v] ?? ANTICOAG_CY[0]),
    usingEPA: (v) => setSwitch("usingEPAField", v)
  };

  const CALCULATOR_FILLERS = {
    score2: SCORE2_FILLERS,
    score2OP: SCORE2_OP_FILLERS,
    lifeCvd2: LIFE_CVD2_FILLERS,
    score2Diabetes: SCORE2_DIABETES_FILLERS,
    dial2Model: DIAL2_FILLERS,
    smart2Score: SMART2_FILLERS,
    smartReach: SMART_REACH_FILLERS
  };

  const ORDER_SCORE2 = [
    "riskRegion", "sex", "age", "isSmoking", "sbp",
    "cholUnit", "totalCholesterol", "hdlCholesterol", "ldlCholesterol"
  ];

  const ORDER_SCORE2_OP = [
    "riskRegion", "sex", "age", "isSmoking",
    "usingMediterraneanDiet", "stepCount", "diabetesDiagnosis",
    "sbp",
    "cholUnit", "totalCholesterol", "hdlCholesterol", "ldlCholesterol",
    "statinType", "statinDose"
  ];

  const ORDER_LIFE_CVD2 = [
    "riskRegion", "sex", "age", "isSmoking",
    "usingMediterraneanDiet", "stepCount", "diabetesDiagnosis",
    "sbp",
    "cholUnit", "totalCholesterol", "hdlCholesterol", "ldlCholesterol",
    "statinType", "statinDose",
    "usingEze", "usingBemp", "usingAnticoag"
  ];

  const ORDER_SCORE2_DIABETES = [
    "riskRegion", "sex", "age", "ageDiabetes", "isSmoking",
    "usingMediterraneanDiet", "stepCount",
    "sbp", "hba1cUnit", "hba1c", "egfr",
    "cholUnit", "totalCholesterol", "hdlCholesterol", "ldlCholesterol",
    "statinType", "statinDose",
    "usingEze", "usingBemp", "pcsk9", "usingAnticoag", "usingGlp1", "usingSglt2"
  ];

  const ORDER_DIAL2 = [
    "dial2Version",
    "riskRegion", "sex", "age", "ageDiabetes", "isSmoking",
    "usingMediterraneanDiet", "stepCount",
    "sbp", "hba1cUnit", "hba1c", "egfr",
    "cholUnit", "totalCholesterol", "hdlCholesterol", "ldlCholesterol",
    "statinType", "statinDose",
    "usingEze", "usingBemp", "pcsk9", "usingAnticoag", "usingGlp1", "usingSglt2",
    "retinopathy", "insulin", "albuminuria",
    "bmiChoice", "bmiHeight", "bmiWeight", "bmi"
  ];

  const ORDER_SMART2 = [
    "riskRegion", "sex", "age", "isSmoking",
    "usingMediterraneanDiet", "stepCount",
    "yearsSinceFirstDiagnosis", "cardiovascularDiseases",
    "diabetesDiagnosis", "sbp", "egfr", "crp",
    "hba1cUnit", "hba1c",
    "cholUnit", "totalCholesterol", "hdlCholesterol", "ldlCholesterol",
    "statinType", "statinDose",
    "usingEze", "usingBemp", "pcsk9", "usingAnticoag", "usingColchicine", "usingEPA"
  ];

  const ORDER_SMART_REACH = [
    "sex", "age", "region", "isSmoking",
    "usingMediterraneanDiet", "stepCount", "cardiovascularDiseases",
    "diabetesDiagnosis", "heartFailure", "atrialFibrillation",
    "sbp", "creatininUnit", "creatinin",
    "hba1cUnit", "hba1c",
    "cholUnit", "totalCholesterol", "ldlCholesterol",
    "statinType", "statinDose",
    "usingEze", "usingBemp", "pcsk9", "usingAnticoag", "usingEPA"
  ];

  const CALCULATOR_ORDER = {
    score2: ORDER_SCORE2,
    score2OP: ORDER_SCORE2_OP,
    lifeCvd2: ORDER_LIFE_CVD2,
    score2Diabetes: ORDER_SCORE2_DIABETES,
    dial2Model: ORDER_DIAL2,
    smart2Score: ORDER_SMART2,
    smartReach: ORDER_SMART_REACH
  };

  const DELAY_AFTER = {
    diabetesDiagnosis: 80,
    dial2Version: 250,
    bmiChoice: 120,
    statinType: 120,
    statinDose: 80
  };

  function detectCalculator() {
    const m = location.pathname.match(/\/calculators\/([^/?#]+)/);
    return m ? m[1] : null;
  }

  async function applyAll(selected) {
    const calculator = detectCalculator();
    const fillers = (calculator && CALCULATOR_FILLERS[calculator]) || SCORE2_FILLERS;
    const order = (calculator && CALCULATOR_ORDER[calculator]) || ORDER_SCORE2;

    const filled = [];
    const skipped = [];
    for (const key of order) {
      if (!(key in selected)) continue;
      const value = selected[key];
      if (value == null) continue;
      const filler = fillers[key];
      if (!filler) { skipped.push(key); continue; }
      const ok = filler(value);
      if (ok) filled.push(key); else skipped.push(key);
      const delay = DELAY_AFTER[key] || 30;
      await new Promise((r) => setTimeout(r, delay));
    }
    return { filled, skipped, calculator };
  }

  window.UPreventFill = {
    setNativeValue,
    fillNumber,
    clickRadio,
    setSwitch,
    toggleCheckbox,
    fillSelect,
    applyAll,
    Fillers: SCORE2_FILLERS,
    CALCULATOR_FILLERS,
    detectCalculator
  };
})();

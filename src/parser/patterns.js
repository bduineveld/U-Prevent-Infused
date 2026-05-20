// Bilingual (NL/EN) regex patterns + small helpers used by parser.js.
// Loaded as a classic content script, so we attach to window.UPreventPatterns.
(function () {
  "use strict";

  const MONTHS = {
    jan: 1, januari: 1, january: 1,
    feb: 2, februari: 2, february: 2,
    mrt: 3, maart: 3, mar: 3, march: 3,
    apr: 4, april: 4,
    mei: 5, may: 5,
    jun: 6, juni: 6, june: 6,
    jul: 7, juli: 7, july: 7,
    aug: 8, augustus: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    okt: 10, oktober: 10, oct: 10, october: 10,
    nov: 11, november: 11,
    dec: 12, december: 12
  };

  const RANGES_SCORE2_OP = {
    age:               { min: 70,  max: 90  },
    sbp:               { min: 100, max: 200 },
    totalCholMmol:     { min: 3,   max: 9   },
    totalCholMg:       { min: 116, max: 348 },
    hdlCholMmol:       { min: 0.7, max: 2.5 },
    hdlCholMg:         { min: 27,  max: 97  },
    ldlCholMmol:       { min: 0.1, max: 8.3 },
    ldlCholMg:         { min: 4,   max: 321 },
    stepCount:         { min: 1500, max: 30000 }
  };

  const RANGES_SCORE2 = {
    age:               { min: 40,  max: 69  },
    sbp:               { min: 100, max: 200 },
    totalCholMmol:     { min: 3,   max: 9   },
    totalCholMg:       { min: 116, max: 348 },
    hdlCholMmol:       { min: 0.7, max: 2.5 },
    hdlCholMg:         { min: 27,  max: 97  },
    ldlCholMmol:       { min: 0.1, max: 8.3 },
    ldlCholMg:         { min: 4,   max: 321 }
  };

  const RANGES_SMART2 = {
    age:               { min: 40,  max: 80  },
    sbp:               { min: 70,  max: 200 },
    totalCholMmol:     { min: 2.5, max: 8   },
    totalCholMg:       { min: 97,  max: 310 },
    hdlCholMmol:       { min: 0.6, max: 2.5 },
    hdlCholMg:         { min: 23,  max: 97  },
    ldlCholMmol:       { min: 0.1, max: 7.4 },
    ldlCholMg:         { min: 4,   max: 286 },
    stepCount:         { min: 1500, max: 30000 },
    yearsSinceFirstDiagnosis: { min: 0, max: 30 },
    egfr:              { min: 30,  max: 200 },
    crp:               { min: 0.1, max: 15  },
    hba1cMmol:         { min: 33,  max: 108 },
    hba1cPct:          { min: 5.2, max: 12 }
  };

  const RANGES_SMART_REACH = {
    age:               { min: 45,  max: 80  },
    sbp:               { min: 100, max: 200 },
    totalCholMmol:     { min: 3,   max: 10  },
    totalCholMg:       { min: 116, max: 387 },
    ldlCholMmol:       { min: 0,   max: 8   },
    ldlCholMg:         { min: 0,   max: 309 },
    stepCount:         { min: 1500, max: 30000 },
    creatininUmol:     { min: 30,  max: 500 },
    creatininMg:       { min: 0.3, max: 5.6 },
    hba1cMmol:         { min: 33,  max: 108 },
    hba1cPct:          { min: 5.2, max: 12 }
  };

  const RANGES_SCORE2_DIABETES = {
    age:               { min: 55,  max: 90  },
    ageDiabetes:       { min: 0,   max: 90  },
    sbp:               { min: 60,  max: 300 },
    totalCholMmol:     { min: 0,   max: 15  },
    totalCholMg:       { min: 0,   max: 580 },
    hdlCholMmol:       { min: 0,   max: 3   },
    hdlCholMg:         { min: 0,   max: 116 },
    ldlCholMmol:       { min: 0,   max: 10  },
    ldlCholMg:         { min: 0,   max: 387 },
    stepCount:         { min: 1500, max: 30000 },
    egfr:              { min: 30,  max: 200 },
    hba1cMmol:         { min: 9,   max: 200 },
    hba1cPct:          { min: 5.2, max: 12  }
  };

  const RANGES_DIAL2 = {
    age:               { min: 30,  max: 85  },
    ageDiabetes:       { min: 0,   max: 85  },
    sbp:               { min: 100, max: 200 },
    totalCholMmol:     { min: 0,   max: 10  },
    totalCholMg:       { min: 0,   max: 387 },
    hdlCholMmol:       { min: 0,   max: 3   },
    hdlCholMg:         { min: 0,   max: 116 },
    ldlCholMmol:       { min: 0,   max: 8   },
    ldlCholMg:         { min: 0,   max: 309 },
    stepCount:         { min: 1500, max: 30000 },
    egfr:              { min: 30,  max: 200 },
    hba1cMmol:         { min: 33,  max: 108 },
    hba1cPct:          { min: 5.2, max: 12  },
    bmi:               { min: 18,  max: 46  },
    bmiHeight:         { min: 100, max: 220 },
    bmiWeight:         { min: 50,  max: 160 }
  };

  const RANGES_LIFE_CVD2 = {
    age:               { min: 35,  max: 89  },
    sbp:               { min: 85,  max: 200 },
    totalCholMmol:     { min: 3,   max: 8   },
    totalCholMg:       { min: 116, max: 310 },
    hdlCholMmol:       { min: 0.7, max: 2.5 },
    hdlCholMg:         { min: 27,  max: 97  },
    ldlCholMmol:       { min: 1,   max: 6   },
    ldlCholMg:         { min: 39,  max: 232 },
    stepCount:         { min: 1500, max: 30000 }
  };

  const RANGES_BY_CALC = {
    score2: RANGES_SCORE2,
    score2OP: RANGES_SCORE2_OP,
    score2Diabetes: RANGES_SCORE2_DIABETES,
    smart2Score: RANGES_SMART2,
    smartReach: RANGES_SMART_REACH,
    dial2Model: RANGES_DIAL2,
    lifeCvd2: RANGES_LIFE_CVD2
  };

  const RANGES = RANGES_SCORE2;

  function getRanges(calculator) {
    return RANGES_BY_CALC[calculator] || RANGES_SCORE2;
  }

  // -------- date helpers --------

  // Returns Date or null.
  function parseDate(str) {
    if (!str) return null;
    const s = str.trim().toLowerCase();

    // dd-mm-yyyy / dd/mm/yyyy / dd.mm.yyyy
    let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
    if (m) {
      let [_, d, mo, y] = m;
      d = +d; mo = +mo; y = +y;
      if (y < 100) y += y < 30 ? 2000 : 1900;
      return safeDate(y, mo, d);
    }
    // yyyy-mm-dd
    m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
    if (m) return safeDate(+m[1], +m[2], +m[3]);

    // 1 jan 1965 / 1 januari 1965 / jan 1 1965
    m = s.match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{2,4})$/);
    if (m && MONTHS[m[2]]) {
      let y = +m[3]; if (y < 100) y += y < 30 ? 2000 : 1900;
      return safeDate(y, MONTHS[m[2]], +m[1]);
    }
    m = s.match(/^([a-z]+)\.?\s+(\d{1,2}),?\s+(\d{2,4})$/);
    if (m && MONTHS[m[1]]) {
      let y = +m[3]; if (y < 100) y += y < 30 ? 2000 : 1900;
      return safeDate(y, MONTHS[m[1]], +m[2]);
    }
    return null;
  }

  function safeDate(y, m, d) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return dt;
  }

  function ageFromDate(dob, today = new Date()) {
    if (!dob) return null;
    let age = today.getUTCFullYear() - dob.getUTCFullYear();
    const mDiff = today.getUTCMonth() - dob.getUTCMonth();
    if (mDiff < 0 || (mDiff === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
    return age;
  }

  function toNumber(str) {
    if (str == null) return null;
    const n = parseFloat(String(str).replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }

  // -------- regex sources --------
  // Patterns are case-insensitive and tolerant of common label punctuation.

  // Date of birth labels.
  const RX_DOB = new RegExp(
    "(?:geboortedatum|geboortedat|gebdat|geb\\.?\\s*datum|geb\\.?|date\\s*of\\s*birth|d\\.?o\\.?b\\.?|born)" +
    "[^\\dA-Za-z]{0,8}" +
    "(\\d{1,2}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{2,4}" +
      "|\\d{4}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{1,2}" +
      "|\\d{1,2}\\s+[A-Za-z]+\\.?\\s+\\d{2,4}" +
      "|[A-Za-z]+\\.?\\s+\\d{1,2},?\\s+\\d{2,4})",
    "i"
  );

  // Standalone date (when no label found) – pick the first plausible birth-like date.
  const RX_LOOSE_DATE = /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.](?:19|20)\d{2}|(?:19|20)\d{2}[\/\-.]\d{1,2}[\/\-.]\d{1,2})\b/;

  // Explicit age.
  const RX_AGE_LABEL = /(?:leeftijd|age)\s*[:=]?\s*(\d{1,3})\b/i;
  const RX_AGE_UNIT = /\b(\d{1,3})\s*(?:jaar|jr|years?\b|yrs?\b|y\/?o)\b/i;

  // Sex.
  const RX_SEX_LABEL = /(?:geslacht|sex|gender)\s*[:=]?\s*(man|male|m|vrouw|female|f|v)\b/i;
  const RX_SEX_WORD_M = /\b(?:man|male|heer|mr\.?)\b/i;
  const RX_SEX_WORD_F = /\b(?:vrouw|female|mevr\.?|mevrouw|mrs\.?|ms\.?)\b/i;

  // Smoking.
  const RX_SMOKER_POS = /\b(?:rookt|roker|smoker|smoking|sigaretten\s*\/?\s*dag|pack[-\s]?years?|py\b)\b/i;
  const RX_SMOKER_NEG = /\b(?:niet[-\s]?roker|niet[-\s]?rookt|nooit\s+gerookt|non[-\s]?smoker|never\s+smoked|ex[-\s]?roker|ex[-\s]?smoker|gestopt\s+met\s+roken|stopped\s+smoking)\b/i;

  // Blood pressure: sys/dia, optional preceded by labels.
  const RX_BP_PAIR = /(?:RR|bloeddruk|tensie|BP|blood\s*pressure|SBP\/DBP)?\s*[:=]?\s*(\d{2,3})\s*\/\s*(\d{2,3})\s*(?:mmHg)?/i;
  const RX_SBP_LABEL = /\b(?:systolisch[e]?(?:\s*bloeddruk)?|systolic(?:\s*blood\s*pressure)?|SBP)\s*[:=]?\s*(\d{2,3})\b/i;

  // Cholesterol values. We capture number + optional unit.
  // Total cholesterol – avoid matching HDL/LDL by requiring "totaal" or "total" qualifier OR bare "cholesterol" not preceded by HDL/LDL.
  const RX_TOTAL_CHOL = /(?:totaal[-\s]*cholesterol|total[-\s]*cholesterol|cholesterol[-\s]*totaal|cholesterol[-\s]*total|TC\b|chol\.?\s*(?:totaal|total)?)\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(mmol\/?l|mg\/?dl)?/i;
  const RX_HDL = /\bHDL(?:[-\s]*c(?:holesterol)?)?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(mmol\/?l|mg\/?dl)?/i;
  const RX_LDL = /\bLDL(?:[-\s]*c(?:holesterol)?)?(?:\s*(?:berekend|calculated))?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(mmol\/?l|mg\/?dl)?/i;

  // SMART2-specific labels.
  const RX_MED_DIET_POS = /\b(?:mediterraan\s+dieet|mediterranean\s+diet)\b/i;
  const RX_STEP_COUNT = /\b(?:stappenaantal|stappen\s*(?:per\s*dag)?|steps?\s*(?:per\s*day)?|daily\s*steps?)\s*[:=]?\s*(\d{3,5})\b/i;
  const RX_YEARS_SINCE_EVENT = /\b(\d{1,2})\s*(?:jaar|years?)\s*(?:sinds|since)\s*(?:het\s+)?(?:eerste\s+)?(?:vasculaire\s+)?(?:event|infarct|hartinfarct|MI|CVA|beroerte|stroke)\b/i;
  const RX_YEARS_SINCE_EVENT_REV = /\b(?:sinds|since)\s*(\d{1,2})\s*(?:jaar|years?)\s*(?:na|after)?\s*(?:het\s+)?(?:eerste\s+)?(?:vasculaire\s+)?(?:event|infarct|hartinfarct|MI|CVA|beroerte|stroke)\b/i;
  const RX_EGFR = /\b(?:e?GFR|MDRD|CKD-EPI)\s*[:=]?\s*(\d{1,3}(?:[.,]\d+)?)\b/i;
  const RX_CRP = /\b(?:hs[-\s]?CRP|CRP|C[-\s]?reactief\s+prote[iï]ne|high\s+sensitivity\s+CRP)\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(?:mg\/?l)?\b/i;
  const RX_HBA1C = /\bHbA1c\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(%|mmol\/?mol)?\b/i;
  const RX_DIABETES_POS = /\b(?:diabetes\s*mellitus|type\s*2\s*diabetes|DM\s*2|DM2|T2DM|diabetisch)\b/i;
  const RX_DIABETES_NEG = /\b(?:geen\s+diabetes|no\s+diabetes|non[-\s]?diabetic)\b/i;
  const RX_CORONARY = /\b(?:coronairlijden|coronary\s+artery\s+disease|CAD|myocardinfarct|hartinfarct|NSTEMI|STEMI|PCI|CABG|AMI)\b/i;
  const RX_CEREBRO = /\b(?:cerebrovasculair(?:\s+vaatlijden)?|CVA|TIA|beroerte|stroke|herseninfarct|hersenbloeding)\b/i;
  const RX_PERIPHERAL = /\b(?:perifeer\s+(?:arterieel\s+)?vaatlijden|peripheral\s+artery\s+disease|PAV|etalagebenen|claudicatio\s+intermittens|claudicatio)\b/i;
  const RX_REGION_NL = /\b(?:nederland|netherlands|holland)\b/i;
  const RX_REGION_NA = /\b(?:noord[-\s]?amerika|north\s+america|verenigde\s+staten|united\s+states|\bUSA\b|\bUS\b|canada)\b/i;
  const RX_REGION_WE = /\b(?:west[-\s]?europa|western\s+europe)\b/i;
  const RX_HEART_FAILURE = /\b(?:hartfalen|heart\s+failure|HFrEF|HFpEF|NYHA)\b/i;
  const RX_AFIB = /\b(?:atriumfibrilleren|boezemfibrilleren|atrial\s+fibrillation|auriculaire\s+fibrillatie|\bAF\b|VHF)\b/i;
  const RX_CREATININ = /\b(?:creatinine|kreatinine)\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(µ?mol\/l|umol\/l|mg\/dl)?\b/i;
  const RX_AORTIC = /\b(?:aneurysma\s+aorta|AAA|aortic\s+aneurysm)\b/i;
  const RX_STATIN_NONE = /\b(?:geen\s+statine|no\s+statin)\b/i;
  const RX_STATIN_DRUG = /\b(atorvastatine?|fluvastatine?|lovastatine?|pravastatine?|rosuvastatine?|simvastatine?)\b/i;
  const RX_STATIN_DOSE = /\b(\d{1,3})\s*mg\s*(?:atorvastatine?|fluvastatine?|lovastatine?|pravastatine?|rosuvastatine?|simvastatine?)\b/i;
  const RX_EZE = /\b(?:ezetimibe|ezetrol)\b/i;
  const RX_BEMP = /\b(?:bempedo[iï]nezuur|bempedoic\s+acid|nexletol)\b/i;
  const RX_PCSK9_MAB = /\b(?:evolocumab|alirocumab|repatha|praluent)\b/i;
  const RX_PCSK9_INCL = /\binclisiran\b/i;
  const RX_PCSK9_NONE = /\b(?:geen\s+PCSK9|no\s+PCSK9)\b/i;
  const RX_ASPIRIN = /\b(?:ascal|aspirine|aspirin|antiplaatjes?\s*monotherapie)\b/i;
  const RX_DAPT = /\b(?:duale\s+antiplaatjes|DAPT|dual\s+antiplatelet)\b/i;
  const RX_ASPIRIN_DOAC = /\b(?:ascal\s*\+\s*(?:DOAC|antistolling)|aspirin\s*\+\s*low[-\s]?dose\s+DOAC)\b/i;
  const RX_EPA = /\b(?:icosapent|vascepa|EPA)\b/i;
  const RX_AGE_DIABETES_LABEL = /(?:leeftijd\s+bij\s+diabetes(?:\s+diagnose)?|age\s+at\s+diabetes\s+diagnosis)\s*[:=]?\s*(\d{1,2})\b/i;
  const RX_DIABETES_AT_AGE = /(?:diabetes\s+(?:sinds(?:\s+de\s+leeftijd\s+van)?|ontdekt\s+op|diagnose(?:e)?\s+op\s+leeftijd)|diagnosed\s+(?:with\s+)?diabetes\s+at)\s*(\d{1,2})\b/i;
  const RX_GLP1 = /\b(?:GLP[-\s]?1|semaglutide|ozempic|wegovy|liraglutide|victoza|trulicity|dulaglutide)\b/i;
  const RX_SGLT2 = /\b(?:SGLT2|SGLT-2|empagliflozine|jardiance|dapagliflozine|forxiga|canagliflozine|invokana)\b/i;
  const RX_ANTICOAG_SWITCH_NEG = /\b(?:geen\s+bloedverdunner|geen\s+antistolling|no\s+antithrombotic)\b/i;
  const RX_ANTICOAG_SWITCH_POS = /\b(?:antistolling|anticoagulant|bloedverdunner|DOAC|ACO|warfarine|marcoumar|edoxaban|rivaroxaban|apixaban|dabigatran|asc(?:al|pirine)?)\b/i;
  const RX_RETINOPATHY = /\b(?:retinopathie|diabetische\s+retinopathie|diabetic\s+retinopathy)\b/i;
  const RX_INSULIN = /\b(?:insuline|insulin)\b/i;
  const RX_ALBUMINURIA_NONE = /\b(?:geen\s+albuminurie|no\s+albuminuria)\b/i;
  const RX_ALBUMINURIA_MACRO = /\b(?:macroalbuminurie|macro[-\s]?albuminuria|ernstig\s+verhoogde\s+albuminurie)\b/i;
  const RX_ALBUMINURIA_MICRO = /\b(?:microalbuminurie|micro[-\s]?albuminuria|matig\s+verhoogde\s+albuminurie|ACR\s*>\s*30)\b/i;
  const RX_BMI_LABEL = /\bBMI\s*[:=]?\s*(\d+(?:[.,]\d+)?)\b/i;
  const RX_DIAL2_EXTENDED = /\b(?:uitgebreid|extended|DIAL2\s+extended)\b/i;
  const RX_DIAL2_CORE = /\b(?:basis|core|DIAL2\s+core)\b/i;

  function normaliseUnit(u) {
    if (!u) return null;
    const s = u.toLowerCase().replace(/\s/g, "");
    if (s.startsWith("mmol")) return "mmol/L";
    if (s.startsWith("mg"))   return "mg/dL";
    return null;
  }

  // Detect default cholesterol unit when individual values are unitless.
  function detectDefaultUnit(text) {
    const counts = { mmol: 0, mg: 0 };
    const re = /\b(mmol\/?l|mg\/?dl)\b/gi;
    let m;
    while ((m = re.exec(text)) !== null) {
      const u = normaliseUnit(m[1]);
      if (u === "mmol/L") counts.mmol++;
      else if (u === "mg/dL") counts.mg++;
    }
    if (counts.mmol > counts.mg) return "mmol/L";
    if (counts.mg > counts.mmol) return "mg/dL";
    return null;
  }

  window.UPreventPatterns = {
    RANGES,
    RANGES_SCORE2,
    RANGES_SCORE2_OP,
    RANGES_LIFE_CVD2,
    RANGES_SMART2,
    RANGES_SMART_REACH,
    RANGES_SCORE2_DIABETES,
    RANGES_DIAL2,
    RANGES_BY_CALC,
    getRanges,
    parseDate,
    ageFromDate,
    toNumber,
    normaliseUnit,
    detectDefaultUnit,
    RX_DOB,
    RX_LOOSE_DATE,
    RX_AGE_LABEL,
    RX_AGE_UNIT,
    RX_SEX_LABEL,
    RX_SEX_WORD_M,
    RX_SEX_WORD_F,
    RX_SMOKER_POS,
    RX_SMOKER_NEG,
    RX_BP_PAIR,
    RX_SBP_LABEL,
    RX_TOTAL_CHOL,
    RX_HDL,
    RX_LDL,
    RX_MED_DIET_POS,
    RX_STEP_COUNT,
    RX_YEARS_SINCE_EVENT,
    RX_YEARS_SINCE_EVENT_REV,
    RX_EGFR,
    RX_CRP,
    RX_HBA1C,
    RX_DIABETES_POS,
    RX_DIABETES_NEG,
    RX_CORONARY,
    RX_CEREBRO,
    RX_PERIPHERAL,
    RX_AORTIC,
    RX_REGION_NL,
    RX_REGION_NA,
    RX_REGION_WE,
    RX_HEART_FAILURE,
    RX_AFIB,
    RX_CREATININ,
    RX_STATIN_NONE,
    RX_STATIN_DRUG,
    RX_STATIN_DOSE,
    RX_EZE,
    RX_BEMP,
    RX_PCSK9_MAB,
    RX_PCSK9_INCL,
    RX_PCSK9_NONE,
    RX_ASPIRIN,
    RX_DAPT,
    RX_ASPIRIN_DOAC,
    RX_EPA,
    RX_AGE_DIABETES_LABEL,
    RX_DIABETES_AT_AGE,
    RX_GLP1,
    RX_SGLT2,
    RX_ANTICOAG_SWITCH_NEG,
    RX_ANTICOAG_SWITCH_POS,
    RX_RETINOPATHY,
    RX_INSULIN,
    RX_ALBUMINURIA_NONE,
    RX_ALBUMINURIA_MACRO,
    RX_ALBUMINURIA_MICRO,
    RX_BMI_LABEL,
    RX_DIAL2_EXTENDED,
    RX_DIAL2_CORE
  };
})();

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

  // SCORE2 form ranges (from the page HTML attributes).
  const RANGES = {
    age:               { min: 40,  max: 69  },
    sbp:               { min: 100, max: 200 },
    totalCholMmol:     { min: 3,   max: 9   },
    totalCholMg:       { min: 116, max: 348 },
    hdlCholMmol:       { min: 0.7, max: 2.5 },
    hdlCholMg:         { min: 27,  max: 97  },
    ldlCholMmol:       { min: 0.1, max: 8.3 },
    ldlCholMg:         { min: 4,   max: 321 }
  };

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
    RX_LDL
  };
})();

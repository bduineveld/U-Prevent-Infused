// Heuristic local parser. Returns one suggestion per supported field.
// All matches are strictly local; no network calls.
(function () {
  "use strict";

  const P = window.UPreventPatterns;

  const FIELDS = [
    "age",
    "sex",
    "isSmoking",
    "sbp",
    "cholUnit",
    "totalCholesterol",
    "hdlCholesterol",
    "ldlCholesterol"
  ];

  function snippetAround(text, index, length, pad = 24) {
    const start = Math.max(0, index - pad);
    const end = Math.min(text.length, index + length + pad);
    return text.slice(start, end).replace(/\s+/g, " ").trim();
  }

  function inRange(value, range) {
    return value >= range.min && value <= range.max;
  }

  function makeSuggestion(value, sourceSnippet, confidence, range) {
    const out = { value, sourceSnippet, confidence };
    if (range && typeof value === "number") {
      out.outOfRange = !inRange(value, range);
    }
    return out;
  }

  function findAge(text) {
    // Prefer date of birth (more precise than spoken age).
    const dobMatch = text.match(P.RX_DOB);
    if (dobMatch) {
      const dt = P.parseDate(dobMatch[1]);
      const age = P.ageFromDate(dt);
      if (age != null) {
        return makeSuggestion(
          age,
          snippetAround(text, dobMatch.index, dobMatch[0].length),
          0.95,
          P.RANGES.age
        );
      }
    }

    const labelMatch = text.match(P.RX_AGE_LABEL);
    if (labelMatch) {
      return makeSuggestion(
        +labelMatch[1],
        snippetAround(text, labelMatch.index, labelMatch[0].length),
        0.85,
        P.RANGES.age
      );
    }

    const unitMatch = text.match(P.RX_AGE_UNIT);
    if (unitMatch) {
      return makeSuggestion(
        +unitMatch[1],
        snippetAround(text, unitMatch.index, unitMatch[0].length),
        0.7,
        P.RANGES.age
      );
    }

    // Fall back to a loose date – only if it produces a plausible age.
    const loose = text.match(P.RX_LOOSE_DATE);
    if (loose) {
      const dt = P.parseDate(loose[1]);
      const age = P.ageFromDate(dt);
      if (age != null && age >= 18 && age <= 110) {
        return makeSuggestion(
          age,
          snippetAround(text, loose.index, loose[0].length),
          0.55,
          P.RANGES.age
        );
      }
    }

    return null;
  }

  function findSex(text) {
    const lab = text.match(P.RX_SEX_LABEL);
    if (lab) {
      const s = lab[1].toLowerCase();
      const isMale = s === "man" || s === "male" || s === "m";
      return {
        value: isMale ? "male" : "female",
        sourceSnippet: snippetAround(text, lab.index, lab[0].length),
        confidence: 0.95
      };
    }
    const m = text.match(P.RX_SEX_WORD_M);
    const f = text.match(P.RX_SEX_WORD_F);
    if (m && !f) {
      return {
        value: "male",
        sourceSnippet: snippetAround(text, m.index, m[0].length),
        confidence: 0.6
      };
    }
    if (f && !m) {
      return {
        value: "female",
        sourceSnippet: snippetAround(text, f.index, f[0].length),
        confidence: 0.6
      };
    }
    if (m && f) {
      // Both present – take the first one, but lower the confidence.
      const first = m.index < f.index ? m : f;
      const value = first === m ? "male" : "female";
      return {
        value,
        sourceSnippet: snippetAround(text, first.index, first[0].length),
        confidence: 0.4
      };
    }
    return null;
  }

  function findSmoking(text) {
    const neg = text.match(P.RX_SMOKER_NEG);
    if (neg) {
      return {
        value: false,
        sourceSnippet: snippetAround(text, neg.index, neg[0].length),
        confidence: 0.9
      };
    }
    const pos = text.match(P.RX_SMOKER_POS);
    if (pos) {
      return {
        value: true,
        sourceSnippet: snippetAround(text, pos.index, pos[0].length),
        confidence: 0.85
      };
    }
    return null;
  }

  function findSbp(text) {
    const lab = text.match(P.RX_SBP_LABEL);
    if (lab) {
      return makeSuggestion(
        +lab[1],
        snippetAround(text, lab.index, lab[0].length),
        0.9,
        P.RANGES.sbp
      );
    }
    // Look for a sys/dia pair, ideally near a BP-like label.
    const bp = text.match(P.RX_BP_PAIR);
    if (bp) {
      const sys = +bp[1];
      const dia = +bp[2];
      // Sanity: sys must be > dia and within human plausible range.
      if (sys > dia && sys >= 70 && sys <= 260) {
        return makeSuggestion(
          sys,
          snippetAround(text, bp.index, bp[0].length),
          0.85,
          P.RANGES.sbp
        );
      }
    }
    return null;
  }

  // Cholesterol pickers always return both number + unit (when found).
  function findChol(text, regex, mmolRange, mgRange, defaultUnit) {
    const m = text.match(regex);
    if (!m) return { value: null, unit: null };
    const value = P.toNumber(m[1]);
    const unit = P.normaliseUnit(m[2]) || defaultUnit;
    if (value == null) return { value: null, unit: null };
    const range = unit === "mg/dL" ? mgRange : mmolRange;
    return {
      value,
      unit,
      suggestion: makeSuggestion(
        value,
        snippetAround(text, m.index, m[0].length),
        m[2] ? 0.95 : 0.8,
        range
      )
    };
  }

  function extractValues(text) {
    const result = Object.fromEntries(FIELDS.map((f) => [f, null]));
    if (!text || !text.trim()) return result;

    result.age = findAge(text);
    result.sex = findSex(text);
    result.isSmoking = findSmoking(text);
    result.sbp = findSbp(text);

    // Decide cholesterol unit: prefer explicit unit, otherwise majority in text, else mmol/L.
    const defaultUnit = P.detectDefaultUnit(text) || "mmol/L";

    const total = findChol(text, P.RX_TOTAL_CHOL, P.RANGES.totalCholMmol, P.RANGES.totalCholMg, defaultUnit);
    const hdl   = findChol(text, P.RX_HDL,        P.RANGES.hdlCholMmol,   P.RANGES.hdlCholMg,   defaultUnit);
    const ldl   = findChol(text, P.RX_LDL,        P.RANGES.ldlCholMmol,   P.RANGES.ldlCholMg,   defaultUnit);

    // Reconcile units: if any explicit unit was found, use that as the form-wide unit.
    const explicitUnit = [total, hdl, ldl].map((x) => x && x.unit && (text.match(/(mmol\/?l|mg\/?dl)/i) ? x.unit : null)).find(Boolean);
    const formUnit = explicitUnit || defaultUnit;

    if (total.suggestion) result.totalCholesterol = total.suggestion;
    if (hdl.suggestion)   result.hdlCholesterol   = hdl.suggestion;
    if (ldl.suggestion)   result.ldlCholesterol   = ldl.suggestion;

    if (result.totalCholesterol || result.hdlCholesterol || result.ldlCholesterol) {
      result.cholUnit = {
        value: formUnit,
        sourceSnippet: explicitUnit ? `eenheid: ${formUnit}` : `aanname: ${formUnit}`,
        confidence: explicitUnit ? 0.95 : 0.5
      };
    }

    return result;
  }

  window.UPreventParser = { extractValues, FIELDS };
})();

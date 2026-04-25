// Heuristic local parser. Returns one suggestion per supported field.
// All matches are strictly local; no network calls.
(function () {
  "use strict";

  const P = window.UPreventPatterns;

  const FIELDS = [
    "riskRegion",
    "age",
    "sex",
    "isSmoking",
    "sbp",
    "cholUnit",
    "totalCholesterol",
    "hdlCholesterol",
    "ldlCholesterol"
  ];

  const RISK_REGION_COUNTRIES = {
    low: [
      "belgie", "belgië", "belgian", "belgisch",
      "denemarken", "denmark", "deens", "danish",
      "frankrijk", "france", "frans", "french",
      "israel", "israël", "israeli", "israelisch",
      "luxemburg", "luxembourg", "luxemburgs", "luxembourgish",
      "nederland", "netherlands", "holland", "nederlands", "dutch",
      "noorwegen", "norway", "noors", "norwegian",
      "spanje", "spain", "spaans", "spanish",
      "verenigd koninkrijk", "united kingdom", "uk", "brits", "british", "engels", "english",
      "zwitserland", "switzerland", "zwitsers", "swiss"
    ],
    moderate: [
      "cyprus", "cypriotisch", "cypriot",
      "duitsland", "germany", "duits", "german",
      "finland", "fins", "finnish",
      "griekenland", "greece", "grieks", "greek",
      "ierland", "ireland", "iers", "irish",
      "ijsland", "iceland", "ijslands", "icelandic",
      "italie", "italië", "italy", "italiaans", "italian",
      "malta", "maltese", "maltees",
      "oostenrijk", "austria", "oostenrijks", "austrian",
      "portugal", "portugees", "portuguese",
      "san marino", "sanmarinees",
      "slovenie", "slovenië", "slovenia", "sloveens", "slovenian",
      "zweden", "sweden", "zweeds", "swedish"
    ],
    high: [
      "albanie", "albanië", "albania", "albanian", "albanees",
      "bosnie-herzegovina", "bosnië-herzegovina", "bosnia-herzegovina", "bosnian",
      "estland", "estonia", "estisch", "estonian",
      "hongarije", "hungary", "hongaars", "hungarian",
      "kazachstan", "kazakhstan", "kazachs", "kazakh",
      "kroatie", "kroatië", "croatia", "kroatisch", "croatian",
      "polen", "poland", "pools", "polish",
      "slowakije", "slovakia", "slowaaks", "slovak",
      "tsjechie", "tsjechië", "czech republic", "czechia", "tsjechisch", "czech",
      "turkije", "turkey", "turks", "turkish"
    ],
    veryHigh: [
      "algerije", "algeria", "algerijns", "algerian",
      "armenie", "armenië", "armenia", "armeens", "armenian",
      "azerbeidzjan", "azerbaijan", "azerbeidzjaans", "azerbaijani",
      "bulgarije", "bulgaria", "bulgaars", "bulgarian",
      "egypte", "egypt", "egyptisch", "egyptian",
      "georgie", "georgië", "georgia", "georgisch", "georgian",
      "kirgizie", "kirgizië", "kyrgyzstan", "kyrgyz",
      "letland", "latvia", "lets", "latvian",
      "libanon", "lebanon", "libanees", "lebanese",
      "libie", "libië", "libya", "libisch", "libyan",
      "litouwen", "lithuania", "litouws", "lithuanian",
      "macedonie", "macedonië", "north macedonia", "macedonian",
      "marokko", "morocco", "marokkaans", "moroccan",
      "moldavie", "moldavië", "moldova", "moldovan",
      "montenegro", "montenegrijns", "montenegrin",
      "oekraine", "oekraïne", "ukraine", "oekraïens", "ukrainian",
      "oezbekistan", "uzbekistan", "oezbeeks", "uzbek",
      "roemenie", "roemenië", "romania", "roemeens", "romanian",
      "russische federatie", "rusland", "russia", "russian",
      "servie", "servië", "serbia", "servisch", "serbian",
      "syrie", "syrië", "syria", "syrisch", "syrian",
      "tunesie", "tunesië", "tunisia", "tunesisch", "tunisian",
      "wit-rusland", "witrusland", "belarus", "belarussian"
    ]
  };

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

  function normalizeText(raw) {
    return raw
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function findRiskRegion(text) {
    const normalized = normalizeText(text);
    const all = [];
    for (const [region, aliases] of Object.entries(RISK_REGION_COUNTRIES)) {
      for (const alias of aliases) {
        const needle = normalizeText(alias);
        const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(`\\b${escaped}\\b`, "i");
        const match = re.exec(normalized);
        if (!match) continue;
        all.push({
          region,
          alias: alias,
          index: match.index
        });
      }
    }
    if (!all.length) return null;
    all.sort((a, b) => a.index - b.index);
    const best = all[0];
    return {
      value: best.region,
      sourceSnippet: best.alias,
      confidence: 0.92
    };
  }

  function parseCholLine(line, labelRe, mmolRange, mgRange, defaultUnit) {
    const labelMatch = line.match(labelRe);
    if (!labelMatch) return { value: null, unit: null, explicitUnit: false, suggestion: null };

    const tail = line.slice(labelMatch[0].length);
    const valMatch = tail.match(/([-+]?\d+(?:[.,]\d+)?)(?:\s*(mmol\/?l|mg\/?dl))?/i);
    if (!valMatch) return { value: null, unit: null, explicitUnit: false, suggestion: null };

    const value = P.toNumber(valMatch[1]);
    if (value == null) return { value: null, unit: null, explicitUnit: false, suggestion: null };

    const explicitUnit = !!valMatch[2];
    const unit = P.normaliseUnit(valMatch[2]) || defaultUnit;
    const range = unit === "mg/dL" ? mgRange : mmolRange;

    return {
      value,
      unit,
      explicitUnit,
      suggestion: makeSuggestion(
        value,
        line.trim(),
        explicitUnit ? 0.98 : 0.9,
        range
      )
    };
  }

  function findCholFromLabLines(text, defaultUnit) {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

    // Anchored labels prevent false positives like "non-HDL" for HDL
    // and "Chol/HDL" ratios for total cholesterol.
    const totalRe = /^(?:cholesterol|chol\.?|tot(?:aal)?\.?\s*chol(?:esterol)?|total[-\s]*chol(?:esterol)?|chol(?:esterol)?[-\s]*(?:totaal|total)|totaal[-\s]*chol(?:esterol)?|tc(?:[-\s]*chol(?:esterol)?)?)\b/i;
    const hdlRe = /^(?:hdl(?:[-\s]*c(?:hol)?\.?)?(?:[-\s]*chol(?:esterol)?\.?)?|hdl[-\s]*cholesterol)\b/i;
    const ldlRe = /^(?:ldl(?:[-\s]*c(?:hol)?\.?)?(?:[-\s]*chol(?:esterol)?\.?)?|ldl[-\s]*cholesterol)(?:\s*(?:berekend|calculated|calc))?\b/i;

    let total = { value: null, unit: null, explicitUnit: false, suggestion: null };
    let hdl = { value: null, unit: null, explicitUnit: false, suggestion: null };
    let ldl = { value: null, unit: null, explicitUnit: false, suggestion: null };

    for (const line of lines) {
      // Skip ratio lines that are not actual total cholesterol values.
      if (/^chol\s*\/\s*hdl/i.test(line)) continue;

      if (!total.suggestion) {
        total = parseCholLine(line, totalRe, P.RANGES.totalCholMmol, P.RANGES.totalCholMg, defaultUnit);
      }
      if (!hdl.suggestion) {
        hdl = parseCholLine(line, hdlRe, P.RANGES.hdlCholMmol, P.RANGES.hdlCholMg, defaultUnit);
      }
      if (!ldl.suggestion) {
        ldl = parseCholLine(line, ldlRe, P.RANGES.ldlCholMmol, P.RANGES.ldlCholMg, defaultUnit);
      }
      if (total.suggestion && hdl.suggestion && ldl.suggestion) break;
    }

    return { total, hdl, ldl };
  }

  // Cholesterol pickers always return both number + unit (when found).
  function findChol(text, regex, mmolRange, mgRange, defaultUnit) {
    const m = text.match(regex);
    if (!m) return { value: null, unit: null, explicitUnit: false, suggestion: null };
    const value = P.toNumber(m[1]);
    const unit = P.normaliseUnit(m[2]) || defaultUnit;
    if (value == null) return { value: null, unit: null, explicitUnit: false, suggestion: null };
    const range = unit === "mg/dL" ? mgRange : mmolRange;
    return {
      value,
      unit,
      explicitUnit: !!m[2],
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

    result.riskRegion = findRiskRegion(text);
    result.age = findAge(text);
    result.sex = findSex(text);
    result.isSmoking = findSmoking(text);
    result.sbp = findSbp(text);

    // Decide cholesterol unit: prefer explicit unit, otherwise majority in text, else mmol/L.
    const defaultUnit = P.detectDefaultUnit(text) || "mmol/L";

    // Try line-based parsing first because many lab exports are table-like:
    // "<label> <value> <unit> [*] <ref-min> <ref-max>".
    const lineParsed = findCholFromLabLines(text, defaultUnit);
    const total = lineParsed.total.suggestion
      ? lineParsed.total
      : findChol(text, P.RX_TOTAL_CHOL, P.RANGES.totalCholMmol, P.RANGES.totalCholMg, defaultUnit);
    const hdl = lineParsed.hdl.suggestion
      ? lineParsed.hdl
      : findChol(text, P.RX_HDL, P.RANGES.hdlCholMmol, P.RANGES.hdlCholMg, defaultUnit);
    const ldl = lineParsed.ldl.suggestion
      ? lineParsed.ldl
      : findChol(text, P.RX_LDL, P.RANGES.ldlCholMmol, P.RANGES.ldlCholMg, defaultUnit);

    // Reconcile units: if any explicit unit was found, use that as the form-wide unit.
    const explicitUnit = [total, hdl, ldl].find((x) => x && x.explicitUnit && x.unit)?.unit || null;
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

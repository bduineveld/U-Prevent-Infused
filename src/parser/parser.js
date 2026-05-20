// Heuristic local parser. Returns one suggestion per supported field.
// All matches are strictly local; no network calls.
(function () {
  "use strict";

  const P = window.UPreventPatterns;

  const BASE_FIELDS = [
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

  const SMART2_FIELDS = [
    ...BASE_FIELDS,
    "usingMediterraneanDiet",
    "stepCount",
    "yearsSinceFirstDiagnosis",
    "cardiovascularDiseases",
    "diabetesDiagnosis",
    "egfr",
    "crp",
    "hba1c",
    "hba1cUnit",
    "statinType",
    "statinDose",
    "usingEze",
    "usingBemp",
    "pcsk9",
    "usingAnticoag",
    "usingColchicine",
    "usingEPA"
  ];

  const LIFE_CVD2_FIELDS = [
    "riskRegion",
    "sex",
    "age",
    "isSmoking",
    "usingMediterraneanDiet",
    "stepCount",
    "diabetesDiagnosis",
    "sbp",
    "cholUnit",
    "totalCholesterol",
    "hdlCholesterol",
    "ldlCholesterol",
    "statinType",
    "statinDose",
    "usingEze",
    "usingBemp",
    "usingAnticoag"
  ];

  const SCORE2_OP_FIELDS = [
    "riskRegion",
    "sex",
    "age",
    "isSmoking",
    "usingMediterraneanDiet",
    "stepCount",
    "diabetesDiagnosis",
    "sbp",
    "cholUnit",
    "totalCholesterol",
    "hdlCholesterol",
    "ldlCholesterol",
    "statinType",
    "statinDose"
  ];

  const SCORE2_DIABETES_FIELDS = [
    "riskRegion",
    "sex",
    "age",
    "ageDiabetes",
    "isSmoking",
    "usingMediterraneanDiet",
    "stepCount",
    "sbp",
    "hba1c",
    "hba1cUnit",
    "egfr",
    "cholUnit",
    "totalCholesterol",
    "hdlCholesterol",
    "ldlCholesterol",
    "statinType",
    "statinDose",
    "usingEze",
    "usingBemp",
    "pcsk9",
    "usingAnticoag",
    "usingGlp1",
    "usingSglt2"
  ];

  const SMART_REACH_FIELDS = [
    "sex",
    "age",
    "region",
    "isSmoking",
    "usingMediterraneanDiet",
    "stepCount",
    "cardiovascularDiseases",
    "diabetesDiagnosis",
    "heartFailure",
    "atrialFibrillation",
    "sbp",
    "creatinin",
    "creatininUnit",
    "hba1c",
    "hba1cUnit",
    "cholUnit",
    "totalCholesterol",
    "ldlCholesterol",
    "statinType",
    "statinDose",
    "usingEze",
    "usingBemp",
    "pcsk9",
    "usingAnticoag",
    "usingGlp1",
    "usingSglt2",
    "usingEPA"
  ];

  const DIAL2_FIELDS = [
    ...SCORE2_DIABETES_FIELDS,
    "dial2Version",
    "retinopathy",
    "insulin",
    "albuminuria",
    "bmiChoice",
    "bmiHeight",
    "bmiWeight",
    "bmi"
  ];

  const FIELDS_BY_CALC = {
    score2OP: SCORE2_OP_FIELDS,
    lifeCvd2: LIFE_CVD2_FIELDS,
    score2Diabetes: SCORE2_DIABETES_FIELDS,
    dial2Model: DIAL2_FIELDS,
    smart2Score: SMART2_FIELDS,
    smartReach: SMART_REACH_FIELDS
  };

  const DIAL2_RISK_REGION_MAP = {
    high: "moderate",
    veryHigh: "moderate"
  };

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

  const STATIN_DRUG_MAP = {
    atorvastatine: "atorvastatin",
    atorvastatin: "atorvastatin",
    fluvastatine: "fluvastatin",
    fluvastatin: "fluvastatin",
    lovastatine: "lovastatin",
    lovastatin: "lovastatin",
    pravastatine: "pravastatin",
    pravastatin: "pravastatin",
    rosuvastatine: "rosuvastatin",
    rosuvastatin: "rosuvastatin",
    simvastatine: "simvastatin",
    simvastatin: "simvastatin"
  };

  function getFields(calculator) {
    return FIELDS_BY_CALC[calculator] || BASE_FIELDS;
  }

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

  function findAge(text, ranges) {
    const dobMatch = text.match(P.RX_DOB);
    if (dobMatch) {
      const dt = P.parseDate(dobMatch[1]);
      const age = P.ageFromDate(dt);
      if (age != null) {
        return makeSuggestion(
          age,
          snippetAround(text, dobMatch.index, dobMatch[0].length),
          0.95,
          ranges.age
        );
      }
    }

    const labelMatch = text.match(P.RX_AGE_LABEL);
    if (labelMatch) {
      return makeSuggestion(
        +labelMatch[1],
        snippetAround(text, labelMatch.index, labelMatch[0].length),
        0.85,
        ranges.age
      );
    }

    const unitMatch = text.match(P.RX_AGE_UNIT);
    if (unitMatch) {
      return makeSuggestion(
        +unitMatch[1],
        snippetAround(text, unitMatch.index, unitMatch[0].length),
        0.7,
        ranges.age
      );
    }

    const loose = text.match(P.RX_LOOSE_DATE);
    if (loose) {
      const dt = P.parseDate(loose[1]);
      const age = P.ageFromDate(dt);
      if (age != null && age >= 18 && age <= 110) {
        return makeSuggestion(
          age,
          snippetAround(text, loose.index, loose[0].length),
          0.55,
          ranges.age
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
    const lab = text.match(P.RX_SMOKER_LABEL);
    if (lab) {
      const verdict = lab[1].toLowerCase();
      const isPositive = ["ja", "wel", "positief", "yes", "+"].includes(verdict);
      return {
        value: isPositive,
        sourceSnippet: snippetAround(text, lab.index, lab[0].length),
        confidence: 0.95
      };
    }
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

  function findSbp(text, ranges) {
    const lab = text.match(P.RX_SBP_LABEL);
    if (lab) {
      return makeSuggestion(
        +lab[1],
        snippetAround(text, lab.index, lab[0].length),
        0.9,
        ranges.sbp
      );
    }
    const bp = text.match(P.RX_BP_PAIR);
    if (bp) {
      const sys = +bp[1];
      const dia = +bp[2];
      if (sys > dia && sys >= 70 && sys <= 260) {
        return makeSuggestion(
          sys,
          snippetAround(text, bp.index, bp[0].length),
          0.85,
          ranges.sbp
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

  // Pre-compile country regexes once at module init; ~100 aliases × every
  // analyse call gets reduced to a single Array.prototype.forEach.
  const RISK_REGION_PATTERNS = (() => {
    const out = [];
    for (const [region, aliases] of Object.entries(RISK_REGION_COUNTRIES)) {
      for (const alias of aliases) {
        const needle = normalizeText(alias);
        const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out.push({ region, alias, re: new RegExp(`\\b${escaped}\\b`, "i") });
      }
    }
    return out;
  })();

  function findRiskRegion(text) {
    const normalized = normalizeText(text);
    const all = [];
    for (const { region, alias, re } of RISK_REGION_PATTERNS) {
      const match = re.exec(normalized);
      if (!match) continue;
      all.push({ region, alias, index: match.index });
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

  function findRiskRegionForDial2(text) {
    const base = findRiskRegion(text);
    if (!base) return null;
    const mapped = DIAL2_RISK_REGION_MAP[base.value] || base.value;
    if (mapped !== "low" && mapped !== "moderate") return null;
    return {
      value: mapped,
      sourceSnippet: base.sourceSnippet,
      confidence: DIAL2_RISK_REGION_MAP[base.value] ? 0.75 : base.confidence
    };
  }

  function findAlbuminuria(text) {
    const none = text.match(P.RX_ALBUMINURIA_NONE);
    if (none) {
      return {
        value: "none",
        sourceSnippet: snippetAround(text, none.index, none[0].length),
        confidence: 0.9
      };
    }
    const macro = text.match(P.RX_ALBUMINURIA_MACRO);
    if (macro) {
      return {
        value: "macro",
        sourceSnippet: snippetAround(text, macro.index, macro[0].length),
        confidence: 0.88
      };
    }
    const micro = text.match(P.RX_ALBUMINURIA_MICRO);
    if (micro) {
      return {
        value: "micro",
        sourceSnippet: snippetAround(text, micro.index, micro[0].length),
        confidence: 0.85
      };
    }
    const acr = text.match(P.RX_ACR_VALUE);
    if (acr) {
      const raw = P.toNumber(acr[1]);
      if (raw != null) {
        const unitRaw = (acr[2] || "").toLowerCase().replace(/\s/g, "");
        // Resolve unit. Order: explicit > magnitude heuristic > NL default.
        // Magnitude heuristic: ACR values ≥ ~50 are almost always mg/g.
        let unit;
        if (unitRaw.includes("mmol")) unit = "mg/mmol";
        else if (unitRaw.includes("g")) unit = "mg/g";
        else if (raw >= 50) unit = "mg/g";
        else unit = "mg/mmol";
        // Drempels per U-Prevent tooltip (niet via ×8.84 converteren — die
        // grenzen wijken af: 30 mg/g ≠ 3 mg/mmol, 300 mg/g ≠ 30 mg/mmol).
        // Geen: <30 mg/g of <3 mg/mmol | Matig: 30–300 mg/g of 3–30 mg/mmol
        // | Ernstig: >300 mg/g of >30 mg/mmol
        let value = "none";
        if (unit === "mg/mmol") {
          if (raw > 30) value = "macro";
          else if (raw >= 3) value = "micro";
        } else {
          if (raw > 300) value = "macro";
          else if (raw >= 30) value = "micro";
        }
        return {
          value,
          sourceSnippet: snippetAround(text, acr.index, acr[0].length),
          confidence: unitRaw ? 0.85 : 0.7
        };
      }
    }
    return null;
  }

  function findRetinopathy(text) {
    const neg = text.match(P.RX_RETINOPATHY_NEG);
    if (neg) {
      return {
        value: false,
        sourceSnippet: snippetAround(text, neg.index, neg[0].length),
        confidence: 0.9
      };
    }
    const lab = text.match(P.RX_RETINOPATHY_LABEL);
    if (lab) {
      const verdict = lab[1].toLowerCase();
      const isPositive = ["ja", "wel", "positief", "yes", "+"].includes(verdict);
      return {
        value: isPositive,
        sourceSnippet: snippetAround(text, lab.index, lab[0].length),
        confidence: 0.95
      };
    }
    const pos = text.match(P.RX_RETINOPATHY_POS);
    if (pos) {
      return {
        value: true,
        sourceSnippet: snippetAround(text, pos.index, pos[0].length),
        confidence: 0.85
      };
    }
    return null;
  }

  function findInsulin(text) {
    const neg = text.match(P.RX_INSULIN_NEG);
    if (neg) {
      return {
        value: false,
        sourceSnippet: snippetAround(text, neg.index, neg[0].length),
        confidence: 0.9
      };
    }
    const pos = text.match(P.RX_INSULIN_POS);
    if (pos) {
      return {
        value: true,
        sourceSnippet: snippetAround(text, pos.index, pos[0].length),
        confidence: 0.85
      };
    }
    return null;
  }

  function findHeight(text, ranges) {
    const m = text.match(P.RX_HEIGHT);
    if (!m) return null;
    return makeSuggestion(
      P.toNumber(m[1]),
      snippetAround(text, m.index, m[0].length),
      0.88,
      ranges.bmiHeight
    );
  }

  function findWeight(text, ranges) {
    const m = text.match(P.RX_WEIGHT);
    if (!m) return null;
    return makeSuggestion(
      P.toNumber(m[1]),
      snippetAround(text, m.index, m[0].length),
      0.88,
      ranges.bmiWeight
    );
  }

  function findBmiBundle(text, ranges) {
    const height = findHeight(text, ranges);
    const weight = findWeight(text, ranges);
    const direct = (() => {
      const m = text.match(P.RX_BMI_LABEL);
      if (!m) return null;
      return makeSuggestion(
        P.toNumber(m[1]),
        snippetAround(text, m.index, m[0].length),
        0.88,
        ranges.bmi
      );
    })();

    if (height && weight) {
      const h = height.value / 100;
      const bmiCalc = Math.round((weight.value / (h * h)) * 10) / 10;
      const bmiSuggestion = makeSuggestion(
        bmiCalc,
        `berekend: ${weight.value} kg / (${height.value} cm)²`,
        0.75,
        ranges.bmi
      );
      return {
        bmiChoice: {
          value: "calculate",
          sourceSnippet: "lengte + gewicht",
          confidence: 0.85
        },
        bmiHeight: height,
        bmiWeight: weight,
        bmi: bmiSuggestion
      };
    }

    if (direct) {
      return {
        bmiChoice: {
          value: "direct",
          sourceSnippet: direct.sourceSnippet,
          confidence: 0.9
        },
        bmi: direct
      };
    }

    return {};
  }

  function findDial2Version(text, partialResult) {
    if (text.match(P.RX_DIAL2_EXTENDED)) {
      return { value: "extended", sourceSnippet: "uitgebreid", confidence: 0.9 };
    }
    if (text.match(P.RX_DIAL2_CORE)) {
      return { value: "core", sourceSnippet: "basis", confidence: 0.9 };
    }
    const hasExtended =
      partialResult?.retinopathy ||
      partialResult?.insulin ||
      partialResult?.albuminuria ||
      partialResult?.bmi ||
      partialResult?.bmiHeight ||
      partialResult?.bmiWeight;
    if (hasExtended) {
      return {
        value: "extended",
        sourceSnippet: "afgeleid uit uitgebreide velden",
        confidence: 0.65
      };
    }
    return null;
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

  function findCholFromLabLines(text, defaultUnit, ranges) {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

    const totalRe = /^(?:cholesterol|chol\.?|tot(?:aal)?\.?\s*chol(?:esterol)?|total[-\s]*chol(?:esterol)?|chol(?:esterol)?[-\s]*(?:totaal|total)|totaal[-\s]*chol(?:esterol)?|tc(?:[-\s]*chol(?:esterol)?)?)\b/i;
    const hdlRe = /^(?:hdl(?:[-\s]*c(?:hol)?\.?)?(?:[-\s]*chol(?:esterol)?\.?)?|hdl[-\s]*cholesterol)\b/i;
    const ldlRe = /^(?:ldl(?:[-\s]*c(?:hol)?\.?)?(?:[-\s]*chol(?:esterol)?\.?)?|ldl[-\s]*cholesterol)(?:\s*(?:berekend|calculated|calc))?\b/i;

    let total = { value: null, unit: null, explicitUnit: false, suggestion: null };
    let hdl = { value: null, unit: null, explicitUnit: false, suggestion: null };
    let ldl = { value: null, unit: null, explicitUnit: false, suggestion: null };

    for (const line of lines) {
      if (/^chol\s*\/\s*hdl/i.test(line)) continue;

      if (!total.suggestion) {
        total = parseCholLine(line, totalRe, ranges.totalCholMmol, ranges.totalCholMg, defaultUnit);
      }
      if (!hdl.suggestion) {
        hdl = parseCholLine(line, hdlRe, ranges.hdlCholMmol, ranges.hdlCholMg, defaultUnit);
      }
      if (!ldl.suggestion) {
        ldl = parseCholLine(line, ldlRe, ranges.ldlCholMmol, ranges.ldlCholMg, defaultUnit);
      }
      if (total.suggestion && hdl.suggestion && ldl.suggestion) break;
    }

    return { total, hdl, ldl };
  }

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

  // ---------- SMART2-specific extractors ----------

  function findMediterraneanDiet(text) {
    const lab = text.match(P.RX_MED_DIET_LABEL);
    if (lab) {
      const verdict = lab[1].toLowerCase();
      const isPositive = ["ja", "wel", "positief", "yes", "+"].includes(verdict);
      return {
        value: isPositive,
        sourceSnippet: snippetAround(text, lab.index, lab[0].length),
        confidence: 0.95
      };
    }
    const m = text.match(P.RX_MED_DIET_POS);
    if (!m) return null;
    return {
      value: true,
      sourceSnippet: snippetAround(text, m.index, m[0].length),
      confidence: 0.85
    };
  }

  function findStepCount(text, ranges) {
    const m = text.match(P.RX_STEP_COUNT);
    if (!m) return null;
    return makeSuggestion(
      +m[1],
      snippetAround(text, m.index, m[0].length),
      0.8,
      ranges.stepCount
    );
  }

  function findYearsSinceEvent(text, ranges) {
    let m = text.match(P.RX_YEARS_SINCE_EVENT);
    if (!m) m = text.match(P.RX_YEARS_SINCE_EVENT_REV);
    if (!m) return null;
    return makeSuggestion(
      +m[1],
      snippetAround(text, m.index, m[0].length),
      0.75,
      ranges.yearsSinceFirstDiagnosis
    );
  }

  function findCardiovascularDiseases(text, { includeAortic = true } = {}) {
    const found = [];
    const snippets = [];
    const checks = [
      { key: "coronaryArteryDisease", rx: P.RX_CORONARY },
      { key: "cerebrovascularDisease", rx: P.RX_CEREBRO },
      { key: "peripheralArteryDisease", rx: P.RX_PERIPHERAL }
    ];
    for (const { key, rx } of checks) {
      const m = text.match(rx);
      if (m) {
        found.push(key);
        snippets.push(m[0]);
      }
    }
    if (includeAortic && !text.match(P.RX_AORTIC_NEG)) {
      const aortic = text.match(P.RX_AORTIC_POS);
      if (aortic) {
        found.push("aorticAneurysm");
        snippets.push(aortic[0]);
      }
    }
    if (!found.length) return null;
    return {
      value: found,
      sourceSnippet: snippets.join(", "),
      confidence: 0.8
    };
  }

  function findDiabetes(text) {
    const neg = text.match(P.RX_DIABETES_NEG);
    if (neg) {
      return {
        value: false,
        sourceSnippet: snippetAround(text, neg.index, neg[0].length),
        confidence: 0.9
      };
    }
    const pos = text.match(P.RX_DIABETES_POS);
    if (pos) {
      return {
        value: true,
        sourceSnippet: snippetAround(text, pos.index, pos[0].length),
        confidence: 0.85
      };
    }
    return null;
  }

  function findEgfr(text, ranges) {
    const m = text.match(P.RX_EGFR);
    if (!m) return null;
    return makeSuggestion(
      P.toNumber(m[1]),
      snippetAround(text, m.index, m[0].length),
      0.9,
      ranges.egfr
    );
  }

  function findCrp(text, ranges) {
    const m = text.match(P.RX_CRP);
    if (!m) return null;
    return makeSuggestion(
      P.toNumber(m[1]),
      snippetAround(text, m.index, m[0].length),
      0.88,
      ranges.crp
    );
  }

  function findHba1c(text, ranges) {
    const m = text.match(P.RX_HBA1C);
    if (!m) return null;
    const value = P.toNumber(m[1]);
    const unitRaw = (m[2] || "").toLowerCase();
    // Prefer explicit unit; otherwise guess from value magnitude:
    // physiological HbA1c is ≤ ~20 in %, ≥ ~30 in mmol/mol.
    let unit;
    let unitConfidence = 0.9;
    if (unitRaw.includes("%")) {
      unit = "%";
    } else if (unitRaw.includes("mmol")) {
      unit = "mmol/mol";
    } else if (value != null && value <= 20) {
      unit = "%";
      unitConfidence = 0.65;
    } else {
      unit = "mmol/mol";
      unitConfidence = 0.65;
    }
    const range = unit === "%" ? ranges.hba1cPct : ranges.hba1cMmol;
    const suggestion = makeSuggestion(
      value,
      snippetAround(text, m.index, m[0].length),
      0.9,
      range
    );
    return {
      hba1c: suggestion,
      hba1cUnit: {
        value: unit,
        sourceSnippet: unit,
        confidence: unitConfidence
      }
    };
  }

  const STATIN_DOSE_OPTIONS = [5, 10, 20, 40, 80];

  function snapStatinDose(value) {
    if (value == null || !Number.isFinite(value)) return null;
    let best = STATIN_DOSE_OPTIONS[0];
    let bestDist = Math.abs(value - best);
    for (const opt of STATIN_DOSE_OPTIONS) {
      const d = Math.abs(value - opt);
      if (d < bestDist) { best = opt; bestDist = d; }
    }
    return best;
  }

  function findStatin(text) {
    const none = text.match(P.RX_STATIN_NONE);
    if (none) {
      return {
        type: {
          value: "none",
          sourceSnippet: snippetAround(text, none.index, none[0].length),
          confidence: 0.9
        },
        dose: null
      };
    }
    const drug = text.match(P.RX_STATIN_DRUG);
    if (!drug) return null;
    const drugKey = STATIN_DRUG_MAP[drug[1].toLowerCase()];
    if (!drugKey) return null;

    // Try drug-first form ("simvastatine 20 mg") and dose-first form
    // ("20 mg simvastatine"); use whichever hits.
    const after = text.match(P.RX_STATIN_DOSE_AFTER);
    const before = text.match(P.RX_STATIN_DOSE_BEFORE);
    const doseMatch = after || before;
    let dose = null;
    if (doseMatch) {
      const raw = +doseMatch[1];
      const snapped = snapStatinDose(raw);
      if (snapped != null) {
        dose = makeSuggestion(
          snapped,
          snippetAround(text, doseMatch.index, doseMatch[0].length),
          snapped === raw ? 0.9 : 0.7
        );
      }
    }

    return {
      type: {
        value: drugKey,
        sourceSnippet: snippetAround(text, drug.index, drug[0].length),
        confidence: 0.85
      },
      dose
    };
  }

  function findPcsk9(text) {
    const none = text.match(P.RX_PCSK9_NONE);
    if (none) {
      return {
        value: "none",
        sourceSnippet: snippetAround(text, none.index, none[0].length),
        confidence: 0.9
      };
    }
    const incl = text.match(P.RX_PCSK9_INCL);
    if (incl) {
      return {
        value: "inclisiran",
        sourceSnippet: snippetAround(text, incl.index, incl[0].length),
        confidence: 0.9
      };
    }
    const mab = text.match(P.RX_PCSK9_MAB);
    if (mab) {
      return {
        value: "mab",
        sourceSnippet: snippetAround(text, mab.index, mab[0].length),
        confidence: 0.88
      };
    }
    return null;
  }

  function findAnticoag(text) {
    const aspirin = text.match(P.RX_ASPIRIN);
    const doac = text.match(P.RX_DOAC);
    const p2y12 = text.match(P.RX_P2Y12);

    if (text.match(P.RX_ASPIRIN_DOAC) || (aspirin && doac)) {
      const ref = text.match(P.RX_ASPIRIN_DOAC) || aspirin;
      return {
        value: 3,
        sourceSnippet: snippetAround(text, ref.index, ref[0].length),
        confidence: 0.85
      };
    }
    if (text.match(P.RX_DAPT) || (aspirin && p2y12)) {
      const ref = text.match(P.RX_DAPT) || aspirin;
      return {
        value: 2,
        sourceSnippet: snippetAround(text, ref.index, ref[0].length),
        confidence: 0.85
      };
    }
    if (aspirin || p2y12) {
      const ref = aspirin || p2y12;
      return {
        value: 1,
        sourceSnippet: snippetAround(text, ref.index, ref[0].length),
        confidence: 0.8
      };
    }
    return null;
  }

  function findAnticoagSwitch(text) {
    const neg = text.match(P.RX_ANTICOAG_SWITCH_NEG);
    if (neg) {
      return {
        value: false,
        sourceSnippet: snippetAround(text, neg.index, neg[0].length),
        confidence: 0.85
      };
    }
    const pos =
      text.match(P.RX_ANTICOAG_SWITCH_POS) ||
      text.match(P.RX_ASPIRIN) ||
      text.match(P.RX_P2Y12) ||
      text.match(P.RX_DOAC) ||
      text.match(P.RX_DAPT) ||
      text.match(P.RX_ASPIRIN_DOAC);
    if (pos) {
      return {
        value: true,
        sourceSnippet: snippetAround(text, pos.index, pos[0].length),
        confidence: 0.8
      };
    }
    return null;
  }

  function findAgeDiabetes(text, ranges) {
    let m = text.match(P.RX_AGE_DIABETES_LABEL);
    if (!m) m = text.match(P.RX_DIABETES_AT_AGE);
    if (!m) return null;
    return makeSuggestion(
      +m[1],
      snippetAround(text, m.index, m[0].length),
      0.85,
      ranges.ageDiabetes
    );
  }

  function findBoolMed(text, rx) {
    const m = text.match(rx);
    if (!m) return null;
    return {
      value: true,
      sourceSnippet: snippetAround(text, m.index, m[0].length),
      confidence: 0.8
    };
  }

  function defaultGeoRegion() {
    return typeof location !== "undefined" && location.hostname.endsWith(".nl")
      ? "netherlands"
      : "westernEurope";
  }

  function findRegion(text) {
    if (P.RX_REGION_NL.test(text)) {
      const m = text.match(P.RX_REGION_NL);
      return {
        value: "netherlands",
        sourceSnippet: snippetAround(text, m.index, m[0].length),
        confidence: 0.9
      };
    }
    if (P.RX_REGION_NA.test(text)) {
      const m = text.match(P.RX_REGION_NA);
      return {
        value: "northAmerica",
        sourceSnippet: snippetAround(text, m.index, m[0].length),
        confidence: 0.9
      };
    }
    if (P.RX_REGION_WE.test(text)) {
      const m = text.match(P.RX_REGION_WE);
      return {
        value: "westernEurope",
        sourceSnippet: snippetAround(text, m.index, m[0].length),
        confidence: 0.9
      };
    }
    const def = defaultGeoRegion();
    return {
      value: def,
      sourceSnippet: def === "netherlands" ? "standaard (.nl)" : "standaard (.com)",
      confidence: 0.5
    };
  }

  function findCreatinin(text, ranges) {
    const m = text.match(P.RX_CREATININ);
    if (!m) return null;
    const value = P.toNumber(m[1]);
    const unitRaw = (m[2] || "").toLowerCase();
    let unit = "umol/L";
    if (unitRaw.includes("mg")) unit = "mg/dL";
    else if (!unitRaw && value > 15) unit = "umol/L";
    else if (!unitRaw && value <= 15) unit = "mg/dL";
    const range = unit === "mg/dL" ? ranges.creatininMg : ranges.creatininUmol;
    return {
      creatinin: makeSuggestion(value, snippetAround(text, m.index, m[0].length), 0.88, range),
      creatininUnit: {
        value: unit,
        sourceSnippet: unit,
        confidence: unitRaw ? 0.9 : 0.6
      }
    };
  }

  // ---------- shared extractor helpers ----------
  // Each helper assigns its findings to `result` so callers stay declarative.

  function assignHba1c(text, result, ranges) {
    const hba = findHba1c(text, ranges);
    if (!hba) return;
    result.hba1c = hba.hba1c;
    result.hba1cUnit = hba.hba1cUnit;
  }

  function assignStatin(text, result) {
    const statin = findStatin(text);
    if (!statin) return;
    result.statinType = statin.type;
    result.statinDose = statin.dose;
  }

  function assignCreatinin(text, result, ranges) {
    const creat = findCreatinin(text, ranges);
    if (!creat) return;
    result.creatinin = creat.creatinin;
    result.creatininUnit = creat.creatininUnit;
  }

  function assignBmi(text, result, ranges) {
    const b = findBmiBundle(text, ranges);
    if (b.bmiChoice) result.bmiChoice = b.bmiChoice;
    if (b.bmiHeight) result.bmiHeight = b.bmiHeight;
    if (b.bmiWeight) result.bmiWeight = b.bmiWeight;
    if (b.bmi)       result.bmi       = b.bmi;
  }

  // Default extras shared by every "non-SCORE2" calculator.
  function applyCommonExtras(text, result, ranges) {
    result.usingMediterraneanDiet = findMediterraneanDiet(text);
    result.stepCount = findStepCount(text, ranges);
    result.diabetesDiagnosis = findDiabetes(text);
    assignStatin(text, result);
  }

  function extractScore2OPExtras(text, result, ranges) {
    applyCommonExtras(text, result, ranges);
  }

  function extractLifeCvd2Extras(text, result, ranges) {
    applyCommonExtras(text, result, ranges);
    result.usingEze = findBoolMed(text, P.RX_EZE);
    result.usingBemp = findBoolMed(text, P.RX_BEMP);
    result.usingAnticoag = findAnticoagSwitch(text);
  }

  function extractScore2DiabetesExtras(text, result, ranges) {
    result.usingMediterraneanDiet = findMediterraneanDiet(text);
    result.stepCount = findStepCount(text, ranges);
    result.egfr = findEgfr(text, ranges);
    assignHba1c(text, result, ranges);
    assignStatin(text, result);
    result.usingEze = findBoolMed(text, P.RX_EZE);
    result.usingBemp = findBoolMed(text, P.RX_BEMP);
    result.pcsk9 = findPcsk9(text);
    result.usingAnticoag = findAnticoagSwitch(text);
    result.usingGlp1 = findBoolMed(text, P.RX_GLP1);
    result.usingSglt2 = findBoolMed(text, P.RX_SGLT2);
  }

  function extractDial2Extras(text, result, ranges) {
    extractScore2DiabetesExtras(text, result, ranges);
    result.retinopathy = findRetinopathy(text);
    result.insulin = findInsulin(text);
    result.albuminuria = findAlbuminuria(text);
    assignBmi(text, result, ranges);
    result.dial2Version = findDial2Version(text, result);
  }

  function extractSmart2Extras(text, result, ranges) {
    result.usingMediterraneanDiet = findMediterraneanDiet(text);
    result.stepCount = findStepCount(text, ranges);
    result.yearsSinceFirstDiagnosis = findYearsSinceEvent(text, ranges);
    result.cardiovascularDiseases = findCardiovascularDiseases(text, { includeAortic: true });
    result.diabetesDiagnosis = findDiabetes(text);
    result.egfr = findEgfr(text, ranges);
    result.crp = findCrp(text, ranges);
    assignHba1c(text, result, ranges);
    assignStatin(text, result);
    result.usingEze = findBoolMed(text, P.RX_EZE);
    result.usingBemp = findBoolMed(text, P.RX_BEMP);
    result.pcsk9 = findPcsk9(text);
    result.usingAnticoag = findAnticoag(text);
    result.usingColchicine = findBoolMed(text, P.RX_COLCHICINE);
    result.usingEPA = findBoolMed(text, P.RX_EPA);
  }

  function extractSmartReachExtras(text, result, ranges) {
    result.region = findRegion(text);
    result.usingMediterraneanDiet = findMediterraneanDiet(text);
    result.stepCount = findStepCount(text, ranges);
    result.cardiovascularDiseases = findCardiovascularDiseases(text, { includeAortic: false });
    result.diabetesDiagnosis = findDiabetes(text);
    result.heartFailure = findBoolMed(text, P.RX_HEART_FAILURE);
    result.atrialFibrillation = findBoolMed(text, P.RX_AFIB);
    assignCreatinin(text, result, ranges);
    assignHba1c(text, result, ranges);
    assignStatin(text, result);
    result.usingEze = findBoolMed(text, P.RX_EZE);
    result.usingBemp = findBoolMed(text, P.RX_BEMP);
    result.pcsk9 = findPcsk9(text);
    result.usingAnticoag = findAnticoag(text);
    result.usingGlp1 = findBoolMed(text, P.RX_GLP1);
    result.usingSglt2 = findBoolMed(text, P.RX_SGLT2);
    result.usingEPA = findBoolMed(text, P.RX_EPA);
  }

  // Lookup table for extractValues; each entry encodes the additional
  // calculator-specific work after the shared demographics + lipid block.
  const CALCULATOR_EXTRAS = {
    score2OP:       { extras: extractScore2OPExtras },
    lifeCvd2:       { extras: extractLifeCvd2Extras },
    score2Diabetes: { extras: extractScore2DiabetesExtras, needsAgeDiabetes: true },
    dial2Model:     { extras: extractDial2Extras,         needsAgeDiabetes: true },
    smart2Score:    { extras: extractSmart2Extras },
    smartReach:     { extras: extractSmartReachExtras,    skipRiskRegion: true }
  };

  function extractValues(text, calculator) {
    const fields = getFields(calculator);
    const ranges = P.getRanges(calculator);
    const result = Object.fromEntries(fields.map((f) => [f, null]));
    if (!text || !text.trim()) return result;

    const cfg = CALCULATOR_EXTRAS[calculator] || {};
    const isDial2 = calculator === "dial2Model";
    const isSmartReach = calculator === "smartReach";

    if (!cfg.skipRiskRegion) {
      result.riskRegion = isDial2
        ? findRiskRegionForDial2(text)
        : findRiskRegion(text);
    }

    result.age = findAge(text, ranges);
    result.sex = findSex(text);
    result.isSmoking = findSmoking(text);
    result.sbp = findSbp(text, ranges);

    const defaultUnit = P.detectDefaultUnit(text) || "mmol/L";
    const lineParsed = findCholFromLabLines(text, defaultUnit, ranges);
    const total = lineParsed.total.suggestion
      ? lineParsed.total
      : findChol(text, P.RX_TOTAL_CHOL, ranges.totalCholMmol, ranges.totalCholMg, defaultUnit);
    const hdl = isSmartReach
      ? { suggestion: null }
      : (lineParsed.hdl.suggestion
        ? lineParsed.hdl
        : findChol(text, P.RX_HDL, ranges.hdlCholMmol, ranges.hdlCholMg, defaultUnit));
    const ldl = lineParsed.ldl.suggestion
      ? lineParsed.ldl
      : findChol(text, P.RX_LDL, ranges.ldlCholMmol, ranges.ldlCholMg, defaultUnit);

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

    if (cfg.needsAgeDiabetes) {
      result.ageDiabetes = findAgeDiabetes(text, ranges);
    }
    if (cfg.extras) {
      cfg.extras(text, result, ranges);
    }

    return result;
  }

  window.UPreventParser = {
    extractValues,
    getFields,
    FIELDS: BASE_FIELDS,
    BASE_FIELDS,
    SMART2_FIELDS,
    SMART_REACH_FIELDS,
    SCORE2_OP_FIELDS,
    LIFE_CVD2_FIELDS,
    SCORE2_DIABETES_FIELDS,
    DIAL2_FIELDS
  };
})();

'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "dk-lon-netto",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DK",
    "jurisdiction": "Denmark (Skattestyrelsen / Skatteministeriet)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Skattestyrelsen & Skatteministeriet (Denmark)",
    "officialUrl": "https://skm.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Copenhagen",
    "sources": [
      "Skatteministeriet (SKM.dk) — Beløbsgrænser i skattelovgivningen 2026: Personfradrag DKK 54,100, Beskæftigelsesfradrag 12.75% (max DKK 63,300), Jobfradrag 4.5% > DKK 235,200 (max DKK 3,100), Mellemskat +7.5% > DKK 641,200, Topskat +7.5% > DKK 777,900, Toptopskat +5.0% > DKK 2,592,700.",
      "Skattestyrelsen (Skat.dk) — Skattesatser og fradrag 2026: 8% AM-bidrag, 12.01% Bundskat, ~25.07% avg Kommuneskat, optional Kirkeskat, optional ATP employee share (99 kr/mo full-time)."
    ],
    "exclusions": [
      "Does not model capital income (kapitalindkomst), share income (aktieindkomst), property value tax (ejendomsværdiskat), or skatteloft adjustments.",
      "Does not model employer-paid pension contributions, commuter allowance (kørselsfradrag), or union/A-kasse deductions."
    ],
    "assumptions": [
      "All DKK amounts are computed in integer øre (1 DKK = 100 øre) with HALF_UP rounding to 2 decimal places.",
      "Adult taxpayer (>= 18 years) with standard 2026 Personfradrag of DKK 54,100; optional ATP and Jobfradrag default to none/false to match simplified baseline."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "dk-skattereform-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "dk2026"
    }
  ],
  "format": {
    "currency": "DKK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualGrossDkk",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "500000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "2200",
      "max": "2800",
      "default": "25.07",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "churchTaxPct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "200",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "atpMode",
      "type": "enum",
      "options": [
        "none",
        "full",
        "part78",
        "part39"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "includeJobfradrag",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "dk2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "four": "4",
      "eight": "8",
      "twelve": "12",
      "hundred": "100",
      "tenThousand": "10000",
      "personfradragOre": "5410000",
      "empDedRateBps": "1275",
      "empDedCapOre": "6330000",
      "jobDedThresholdOre": "23520000",
      "jobDedRateBps": "450",
      "jobDedCapOre": "310000",
      "bundskatBps": "1201",
      "mellemskatBps": "750",
      "mellemskatThresholdOre": "64120000",
      "topskatBps": "750",
      "topskatThresholdOre": "77790000",
      "toptopskatBps": "500",
      "toptopskatThresholdOre": "259270000",
      "atpValidTable": {
        "none": "1",
        "full": "1",
        "part78": "1",
        "part39": "1"
      },
      "atpAnnualOreTable": {
        "none": "0",
        "full": "118800",
        "part78": "79200",
        "part39": "39600"
      },
      "validBoolTable": {
        "true": "1",
        "false": "1"
      },
      "isTrueTable": {
        "true": "1",
        "false": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.annualGrossDkk"
      ],
      "hardMin": "0",
      "hardMax": "5000000000",
      "errorField": "annualGrossDkk"
    },
    {
      "id": "guardMuni",
      "op": "round.clamp",
      "args": [
        "$in.municipalRatePct"
      ],
      "hardMin": "2200",
      "hardMax": "2800",
      "errorField": "municipalRatePct"
    },
    {
      "id": "guardChurch",
      "op": "round.clamp",
      "args": [
        "$in.churchTaxPct"
      ],
      "hardMin": "0",
      "hardMax": "200",
      "errorField": "churchTaxPct"
    },
    {
      "id": "atpValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.atpValidTable",
        "$in.atpMode"
      ]
    },
    {
      "id": "guardAtp",
      "op": "round.clamp",
      "args": [
        "$n.atpValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "atpMode"
    },
    {
      "id": "jobValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.includeJobfradrag"
      ]
    },
    {
      "id": "guardJob",
      "op": "round.clamp",
      "args": [
        "$n.jobValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "includeJobfradrag"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "oneVal",
      "op": "math.add",
      "args": [
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "twoVal",
      "op": "math.add",
      "args": [
        "$p.two",
        "$p.zero"
      ]
    },
    {
      "id": "threeVal",
      "op": "math.add",
      "args": [
        "$p.three",
        "$p.zero"
      ]
    },
    {
      "id": "fourVal",
      "op": "math.add",
      "args": [
        "$p.four",
        "$p.zero"
      ]
    },
    {
      "id": "atpRequestedOre",
      "op": "lookup.exact",
      "args": [
        "$p.atpAnnualOreTable",
        "$in.atpMode"
      ],
      "requires": [
        "$n.guardAtp"
      ]
    },
    {
      "id": "atpDkk",
      "op": "math.min",
      "args": [
        "$in.annualGrossDkk",
        "$n.atpRequestedOre"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "amBasisDkk",
      "op": "math.sub",
      "args": [
        "$in.annualGrossDkk",
        "$n.atpDkk"
      ]
    },
    {
      "id": "amDkk",
      "op": "math.mulDivRound",
      "args": [
        "$n.amBasisDkk",
        "$p.eight",
        "$p.hundred"
      ]
    },
    {
      "id": "incAfterAm",
      "op": "math.sub",
      "args": [
        "$n.amBasisDkk",
        "$n.amDkk"
      ]
    },
    {
      "id": "empDedRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.amBasisDkk",
        "$p.empDedRateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "empDed",
      "op": "math.min",
      "args": [
        "$p.empDedCapOre",
        "$n.empDedRaw"
      ]
    },
    {
      "id": "jobDiffRaw",
      "op": "math.sub",
      "args": [
        "$n.amBasisDkk",
        "$p.jobDedThresholdOre"
      ]
    },
    {
      "id": "jobExcess",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.jobDiffRaw"
      ]
    },
    {
      "id": "jobDedRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.jobExcess",
        "$p.jobDedRateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "jobDedCapped",
      "op": "math.min",
      "args": [
        "$p.jobDedCapOre",
        "$n.jobDedRaw"
      ]
    },
    {
      "id": "includeJobNum",
      "op": "lookup.exact",
      "args": [
        "$p.isTrueTable",
        "$in.includeJobfradrag"
      ],
      "requires": [
        "$n.guardJob"
      ]
    },
    {
      "id": "isJobIncluded",
      "op": "logic.eq",
      "args": [
        "$n.includeJobNum",
        "$p.one"
      ]
    },
    {
      "id": "jobDed",
      "op": "logic.if",
      "args": [
        "$n.isJobIncluded",
        "$n.jobDedCapped",
        "$n.zeroVal"
      ]
    },
    {
      "id": "bundDiff",
      "op": "math.sub",
      "args": [
        "$n.incAfterAm",
        "$p.personfradragOre"
      ]
    },
    {
      "id": "bundBasis",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.bundDiff"
      ]
    },
    {
      "id": "bundskat",
      "op": "math.mulDivRound",
      "args": [
        "$n.bundBasis",
        "$p.bundskatBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "mellemDiff",
      "op": "math.sub",
      "args": [
        "$n.incAfterAm",
        "$p.mellemskatThresholdOre"
      ]
    },
    {
      "id": "mellemBasis",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.mellemDiff"
      ]
    },
    {
      "id": "mellemskat",
      "op": "math.mulDivRound",
      "args": [
        "$n.mellemBasis",
        "$p.mellemskatBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "topDiff",
      "op": "math.sub",
      "args": [
        "$n.incAfterAm",
        "$p.topskatThresholdOre"
      ]
    },
    {
      "id": "topBasis",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.topDiff"
      ]
    },
    {
      "id": "topskat",
      "op": "math.mulDivRound",
      "args": [
        "$n.topBasis",
        "$p.topskatBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "toptopDiff",
      "op": "math.sub",
      "args": [
        "$n.incAfterAm",
        "$p.toptopskatThresholdOre"
      ]
    },
    {
      "id": "toptopBasis",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.toptopDiff"
      ]
    },
    {
      "id": "toptopskat",
      "op": "math.mulDivRound",
      "args": [
        "$n.toptopBasis",
        "$p.toptopskatBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "totalLigningsDed",
      "op": "math.add",
      "args": [
        "$n.empDed",
        "$n.jobDed"
      ]
    },
    {
      "id": "localDedTotal",
      "op": "math.add",
      "args": [
        "$p.personfradragOre",
        "$n.totalLigningsDed"
      ]
    },
    {
      "id": "localDiff",
      "op": "math.sub",
      "args": [
        "$n.incAfterAm",
        "$n.localDedTotal"
      ]
    },
    {
      "id": "localBasis",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.localDiff"
      ]
    },
    {
      "id": "localRateBps",
      "op": "math.add",
      "args": [
        "$in.municipalRatePct",
        "$in.churchTaxPct"
      ],
      "requires": [
        "$n.guardMuni",
        "$n.guardChurch"
      ]
    },
    {
      "id": "muniChurchTax",
      "op": "math.mulDivRound",
      "args": [
        "$n.localBasis",
        "$n.localRateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "stateTaxSum1",
      "op": "math.add",
      "args": [
        "$n.bundskat",
        "$n.mellemskat"
      ]
    },
    {
      "id": "stateTaxSum2",
      "op": "math.add",
      "args": [
        "$n.topskat",
        "$n.toptopskat"
      ]
    },
    {
      "id": "stateTaxTotal",
      "op": "math.add",
      "args": [
        "$n.stateTaxSum1",
        "$n.stateTaxSum2"
      ]
    },
    {
      "id": "incomeTaxDkk",
      "op": "math.add",
      "args": [
        "$n.stateTaxTotal",
        "$n.muniChurchTax"
      ]
    },
    {
      "id": "totalTaxDkk",
      "op": "math.add",
      "args": [
        "$n.amDkk",
        "$n.incomeTaxDkk"
      ]
    },
    {
      "id": "afterAtpAndTaxRaw",
      "op": "math.sub",
      "args": [
        "$n.amBasisDkk",
        "$n.totalTaxDkk"
      ]
    },
    {
      "id": "netAnnualDkk",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.afterAtpAndTaxRaw"
      ]
    },
    {
      "id": "netMonthlyDkk",
      "op": "math.mulDivRound",
      "args": [
        "$n.netAnnualDkk",
        "$p.one",
        "$p.twelve"
      ]
    },
    {
      "id": "grossMonthlyDkk",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualGrossDkk",
        "$p.one",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "hasGross",
      "op": "logic.gt",
      "args": [
        "$in.annualGrossDkk",
        "$p.zero"
      ]
    },
    {
      "id": "grossForDiv",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$in.annualGrossDkk",
        "$n.oneVal"
      ]
    },
    {
      "id": "effRateRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxDkk",
        "$p.tenThousand",
        "$n.grossForDiv"
      ]
    },
    {
      "id": "effectiveTaxRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$n.effRateRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isAbovePerson",
      "op": "logic.gt",
      "args": [
        "$n.incAfterAm",
        "$p.personfradragOre"
      ]
    },
    {
      "id": "isMellem",
      "op": "logic.gt",
      "args": [
        "$n.incAfterAm",
        "$p.mellemskatThresholdOre"
      ]
    },
    {
      "id": "isTop",
      "op": "logic.gt",
      "args": [
        "$n.incAfterAm",
        "$p.topskatThresholdOre"
      ]
    },
    {
      "id": "isToptop",
      "op": "logic.gt",
      "args": [
        "$n.incAfterAm",
        "$p.toptopskatThresholdOre"
      ]
    },
    {
      "id": "tier01",
      "op": "logic.if",
      "args": [
        "$n.isAbovePerson",
        "$n.oneVal",
        "$n.zeroVal"
      ]
    },
    {
      "id": "tier02",
      "op": "logic.if",
      "args": [
        "$n.isMellem",
        "$n.twoVal",
        "$n.tier01"
      ]
    },
    {
      "id": "tier03",
      "op": "logic.if",
      "args": [
        "$n.isTop",
        "$n.threeVal",
        "$n.tier02"
      ]
    },
    {
      "id": "bracketTier",
      "op": "logic.if",
      "args": [
        "$n.isToptop",
        "$n.fourVal",
        "$n.tier03"
      ]
    }
  ],
  "outputs": [
    {
      "id": "atpDkk",
      "ref": "$n.atpDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "amBasisDkk",
      "ref": "$n.amBasisDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "amDkk",
      "ref": "$n.amDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "incAfterAm",
      "ref": "$n.incAfterAm",
      "type": "money",
      "primary": false
    },
    {
      "id": "empDed",
      "ref": "$n.empDed",
      "type": "money",
      "primary": false
    },
    {
      "id": "jobDed",
      "ref": "$n.jobDed",
      "type": "money",
      "primary": false
    },
    {
      "id": "bundskat",
      "ref": "$n.bundskat",
      "type": "money",
      "primary": false
    },
    {
      "id": "mellemskat",
      "ref": "$n.mellemskat",
      "type": "money",
      "primary": false
    },
    {
      "id": "topskat",
      "ref": "$n.topskat",
      "type": "money",
      "primary": false
    },
    {
      "id": "toptopskat",
      "ref": "$n.toptopskat",
      "type": "money",
      "primary": false
    },
    {
      "id": "muniChurchTax",
      "ref": "$n.muniChurchTax",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalTaxDkk",
      "ref": "$n.totalTaxDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "netAnnualDkk",
      "ref": "$n.netAnnualDkk",
      "type": "money",
      "primary": true
    },
    {
      "id": "netMonthlyDkk",
      "ref": "$n.netMonthlyDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "grossMonthlyDkk",
      "ref": "$n.grossMonthlyDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveTaxRateBps",
      "ref": "$n.effectiveTaxRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "bracketTier",
      "ref": "$n.bracketTier",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

'use strict';

// Denmark Payroll & Net Salary Calculation Engine (2025-2026)
// Based on Skattestyrelsen / Skatteministeriet statutory rates, including the 2026 Personal Tax Reform
// (Mellemskat, Topskat, Toptopskat) and 2025 pre-reform Topskat.
// All monetary math is performed in integer øre (1 DKK = 100 øre) to guarantee zero rounding drift.

const LAW_META = Object.freeze({
  region: 'DK',
  taxYear: '2025-2026',
  effectiveFrom: '2026-01-01',
  reviewDue: '2027-01-01',
  authority: 'Skattestyrelsen / Skatteministeriet',
  officialUrl: 'https://skat.dk/borger/aarsopgoerelse-forskudsopgoerelse-og-indkomst/skattesatser'
});

const MAX_ANNUAL_KR = 50_000_000;
const MAX_ANNUAL_ORE = MAX_ANNUAL_KR * 100;
const ATP_PRESETS_MONTHLY_KR = Object.freeze([99, 66, 33, 0]);

const MUNICIPALITY_PRESETS = Object.freeze([
  { id: 'avg', kommunePct: 25.05, kirkePct: 0.88 },
  { id: 'kbh', kommunePct: 23.39, kirkePct: 0.80 },
  { id: 'aarhus', kommunePct: 24.52, kirkePct: 0.74 },
  { id: 'odense', kommunePct: 25.50, kirkePct: 0.68 }
]);

const TAX_YEARS = Object.freeze({
  2026: Object.freeze({
    year: 2026,
    amRatePct: 8.0,
    bundskatPct: 12.01,
    defaultKommuneskatPct: 25.05,
    defaultKirkeskatPct: 0.88,
    defaultAtpMonthlyOre: 9900,
    personfradragAnnualOre: 5410000,
    beskRatePct: 12.75,
    beskCapAnnualOre: 6330000,
    jobRatePct: 4.5,
    jobThresholdAnnualOre: 23520000,
    jobCapAnnualOre: 310000,
    mellemskatPct: 7.5,
    mellemskatThresholdAnnualOre: 64120000,
    topskatPct: 7.5,
    topskatThresholdAnnualOre: 77790000,
    toptopskatPct: 5.0,
    toptopskatThresholdAnnualOre: 259270000
  }),
  2025: Object.freeze({
    year: 2025,
    amRatePct: 8.0,
    bundskatPct: 12.01,
    defaultKommuneskatPct: 25.07,
    defaultKirkeskatPct: 0.88,
    defaultAtpMonthlyOre: 9900,
    personfradragAnnualOre: 5160000,
    beskRatePct: 12.3,
    beskCapAnnualOre: 5560000,
    jobRatePct: 4.5,
    jobThresholdAnnualOre: 22450000,
    jobCapAnnualOre: 290000,
    mellemskatPct: 0,
    mellemskatThresholdAnnualOre: 0,
    topskatPct: 15.0,
    topskatThresholdAnnualOre: 61180000,
    toptopskatPct: 0,
    toptopskatThresholdAnnualOre: 0
  })
});

function parseIsoUtcMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isReviewOverdue(nowMs = Date.now()) {
  const dueMs = parseIsoUtcMs(LAW_META.reviewDue);
  if (!Number.isFinite(dueMs) || !Number.isFinite(nowMs)) return false;
  return nowMs >= dueMs;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function toOre(kr) {
  const n = Number(kr);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

function pctOfOre(baseOre, pct) {
  if (baseOre <= 0 || pct <= 0) return 0;
  return Math.round((baseOre * pct) / 100);
}

function normalizeConfig(input = {}) {
  const taxYear = Number(input.taxYear) === 2025 ? 2025 : 2026;
  const period = input.period === 'annual' ? 'annual' : 'monthly';
  const direction = input.direction === 'net' ? 'net' : 'gross';
  const amountKr = toOre(clampNumber(input.amountKr, 0, MAX_ANNUAL_KR, 45000)) / 100;
  const kommunePct = Number(clampNumber(input.kommunePct, 15, 35, TAX_YEARS[taxYear].defaultKommuneskatPct).toFixed(2));
  const kirkeskat = Boolean(input.kirkeskat);
  const kirkePct = Number(clampNumber(input.kirkePct, 0, 3, TAX_YEARS[taxYear].defaultKirkeskatPct).toFixed(2));
  const atpMonthlyKr = Math.round(clampNumber(input.atpMonthlyKr, 0, 500, 99));
  const pensionPct = Number(clampNumber(input.pensionPct, 0, 50, 0).toFixed(1));
  const extraDeductionMonthlyKr = Math.round(clampNumber(input.extraDeductionMonthlyKr, 0, 50000, 0));
  const amExempt = Boolean(input.amExempt);

  return {
    taxYear,
    period,
    direction,
    amountKr,
    kommunePct,
    kirkeskat,
    kirkePct,
    atpMonthlyKr,
    pensionPct,
    extraDeductionMonthlyKr,
    amExempt
  };
}

function computeForwardAnnualOre(grossAnnualOre, cfg) {
  const rules = TAX_YEARS[cfg.taxYear];
  const gross = Math.max(0, Math.min(MAX_ANNUAL_ORE, Math.round(grossAnnualOre)));
  const atpRequested = toOre(cfg.atpMonthlyKr) * 12;
  const atpOre = Math.min(gross, atpRequested);
  const afterAtp = Math.max(0, gross - atpOre);
  const pensionOre = Math.min(afterAtp, pctOfOre(gross, cfg.pensionPct));
  const amBasisOre = Math.max(0, gross - atpOre - pensionOre);

  const amBidragOre = cfg.amExempt ? 0 : pctOfOre(amBasisOre, rules.amRatePct);
  const personligIndkomstOre = Math.max(0, amBasisOre - amBidragOre);

  const beskRawOre = pctOfOre(amBasisOre, rules.beskRatePct);
  const beskFradragOre = Math.min(rules.beskCapAnnualOre, beskRawOre);

  const jobExcessOre = Math.max(0, amBasisOre - rules.jobThresholdAnnualOre);
  const jobRawOre = pctOfOre(jobExcessOre, rules.jobRatePct);
  const jobFradragOre = Math.min(rules.jobCapAnnualOre, jobRawOre);

  const extraFradragOre = toOre(cfg.extraDeductionMonthlyKr) * 12;
  const ligningsFradragOre = beskFradragOre + jobFradragOre + extraFradragOre;
  const skattepligtigIndkomstOre = Math.max(0, personligIndkomstOre - ligningsFradragOre);

  const personfradragOre = rules.personfradragAnnualOre;
  const bundBasisOre = Math.max(0, personligIndkomstOre - personfradragOre);
  const kommuneBasisOre = Math.max(0, skattepligtigIndkomstOre - personfradragOre);

  const bundskatOre = pctOfOre(bundBasisOre, rules.bundskatPct);
  const kommuneskatOre = pctOfOre(kommuneBasisOre, cfg.kommunePct);
  const kirkeskatOre = cfg.kirkeskat ? pctOfOre(kommuneBasisOre, cfg.kirkePct) : 0;

  let mellemskatOre = 0;
  let topskatOre = 0;
  let toptopskatOre = 0;

  if (cfg.taxYear === 2026) {
    mellemskatOre = pctOfOre(Math.max(0, personligIndkomstOre - rules.mellemskatThresholdAnnualOre), rules.mellemskatPct);
    topskatOre = pctOfOre(Math.max(0, personligIndkomstOre - rules.topskatThresholdAnnualOre), rules.topskatPct);
    toptopskatOre = pctOfOre(Math.max(0, personligIndkomstOre - rules.toptopskatThresholdAnnualOre), rules.toptopskatPct);
  } else {
    topskatOre = pctOfOre(Math.max(0, personligIndkomstOre - rules.topskatThresholdAnnualOre), rules.topskatPct);
  }

  const incomeTaxOre = bundskatOre + kommuneskatOre + kirkeskatOre + mellemskatOre + topskatOre + toptopskatOre;
  const totalTaxOre = amBidragOre + incomeTaxOre;
  const totalDeductionsWithheldOre = atpOre + pensionOre + totalTaxOre;

  // Enforce strict øre conservation: gross === net + atp + pension + totalTax
  const uncappedNet = gross - totalDeductionsWithheldOre;
  const netOre = Math.max(0, uncappedNet);
  const clampedIncomeTaxOre = uncappedNet < 0 ? Math.max(0, incomeTaxOre + uncappedNet) : incomeTaxOre;
  const finalTotalTaxOre = amBidragOre + clampedIncomeTaxOre;

  let marginalBracket = 'bund';
  if (cfg.taxYear === 2026) {
    if (personligIndkomstOre > rules.toptopskatThresholdAnnualOre) marginalBracket = 'toptop';
    else if (personligIndkomstOre > rules.topskatThresholdAnnualOre) marginalBracket = 'top';
    else if (personligIndkomstOre > rules.mellemskatThresholdAnnualOre) marginalBracket = 'mellem';
  } else if (personligIndkomstOre > rules.topskatThresholdAnnualOre) {
    marginalBracket = 'top';
  }
  if (personligIndkomstOre <= personfradragOre) marginalBracket = 'under_personal';

  const effectiveTaxRatePct = gross > 0 ? (finalTotalTaxOre / gross) * 100 : 0;

  let marginalRatePct = cfg.amExempt ? 0 : rules.amRatePct;
  if (personligIndkomstOre > personfradragOre) {
    const afterAmFactor = cfg.amExempt ? 1 : (1 - rules.amRatePct / 100);
    let statePlusLocal = rules.bundskatPct + cfg.kommunePct + (cfg.kirkeskat ? cfg.kirkePct : 0);
    if (cfg.taxYear === 2026) {
      if (personligIndkomstOre > rules.mellemskatThresholdAnnualOre) statePlusLocal += rules.mellemskatPct;
      if (personligIndkomstOre > rules.topskatThresholdAnnualOre) statePlusLocal += rules.topskatPct;
      if (personligIndkomstOre > rules.toptopskatThresholdAnnualOre) statePlusLocal += rules.toptopskatPct;
    } else if (personligIndkomstOre > rules.topskatThresholdAnnualOre) {
      statePlusLocal += rules.topskatPct;
    }
    marginalRatePct += afterAmFactor * statePlusLocal;
  }

  return {
    taxYear: cfg.taxYear,
    annual: {
      grossOre: gross,
      atpOre,
      pensionOre,
      amBasisOre,
      amBidragOre,
      personligIndkomstOre,
      personfradragOre,
      beskFradragOre,
      jobFradragOre,
      extraFradragOre,
      ligningsFradragOre,
      skattepligtigIndkomstOre,
      bundskatOre,
      kommuneskatOre,
      kirkeskatOre,
      mellemskatOre,
      topskatOre,
      toptopskatOre,
      incomeTaxOre: clampedIncomeTaxOre,
      totalTaxOre: finalTotalTaxOre,
      netOre
    },
    monthly: {
      grossOre: Math.round(gross / 12),
      atpOre: Math.round(atpOre / 12),
      pensionOre: Math.round(pensionOre / 12),
      amBasisOre: Math.round(amBasisOre / 12),
      amBidragOre: Math.round(amBidragOre / 12),
      personligIndkomstOre: Math.round(personligIndkomstOre / 12),
      personfradragOre: Math.round(personfradragOre / 12),
      beskFradragOre: Math.round(beskFradragOre / 12),
      jobFradragOre: Math.round(jobFradragOre / 12),
      extraFradragOre: Math.round(extraFradragOre / 12),
      ligningsFradragOre: Math.round(ligningsFradragOre / 12),
      skattepligtigIndkomstOre: Math.round(skattepligtigIndkomstOre / 12),
      bundskatOre: Math.round(bundskatOre / 12),
      kommuneskatOre: Math.round(kommuneskatOre / 12),
      kirkeskatOre: Math.round(kirkeskatOre / 12),
      mellemskatOre: Math.round(mellemskatOre / 12),
      topskatOre: Math.round(topskatOre / 12),
      toptopskatOre: Math.round(toptopskatOre / 12),
      incomeTaxOre: Math.round(clampedIncomeTaxOre / 12),
      totalTaxOre: Math.round(finalTotalTaxOre / 12),
      netOre: Math.round(netOre / 12)
    },
    marginalBracket,
    effectiveTaxRatePct,
    marginalRatePct,
    rules
  };
}

function solveGrossFromTargetNet(targetNetAnnualOre, cfg) {
  const target = Math.max(0, Math.round(targetNetAnnualOre));
  const period = cfg.period === 'annual' ? 1 : 12;
  const unit = period;
  let lo = 0;
  let hi = Math.floor(MAX_ANNUAL_ORE / unit);
  const forward = gross => computeForwardAnnualOre(gross * unit, cfg);
  const meets = r => {
    const m = r.monthly;
    const aligned = m.grossOre - m.atpOre - m.pensionOre - m.amBidragOre - m.incomeTaxOre;
    return r.annual.netOre >= target && (period === 1 || aligned * 12 >= target);
  };
  if (target === 0) return forward(0);
  if (!meets(forward(hi))) return {unreachable:true};
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (meets(forward(mid))) hi = mid;
    else lo = mid + 1;
  }
  const result = forward(lo);
  return meets(result) ? result : {unreachable:true};
}

function evaluateSalary(input = {}) {
  const cfg = normalizeConfig(input);
  const mult = cfg.period === 'annual' ? 1 : 12;
  const inputAnnualOre = toOre(cfg.amountKr) * mult;

  if (inputAnnualOre > MAX_ANNUAL_ORE || Number(input.amountKr) > MAX_ANNUAL_KR) {
    return {config:cfg, unreachable:true};
  }
  const result = cfg.direction === 'net'
    ? solveGrossFromTargetNet(inputAnnualOre, cfg)
    : computeForwardAnnualOre(inputAnnualOre, cfg);

  if (result.unreachable) return {config:cfg, unreachable:true};
  // Align monthly remainder cleanly so monthly net + monthly tax + monthly ATP + monthly pension === monthly gross
  const m = result.monthly;
  const mGross = cfg.period === 'monthly' && cfg.direction === 'gross' ? toOre(cfg.amountKr) : m.grossOre;
  const mAtp = cfg.atpMonthlyKr * 100 <= mGross ? cfg.atpMonthlyKr * 100 : mGross;
  const mPension = m.pensionOre;
  const mAm = m.amBidragOre;
  const mIncomeTax = m.incomeTaxOre;
  const mTotalTax = mAm + mIncomeTax;
  const mNet = Math.max(0, mGross - mAtp - mPension - mTotalTax);

  return {
    config: cfg,
    ...result,
    monthlyAligned: {
      ...m,
      grossOre: mGross,
      atpOre: mAtp,
      pensionOre: mPension,
      amBidragOre: mAm,
      incomeTaxOre: mIncomeTax,
      totalTaxOre: mTotalTax,
      netOre: mNet
    }
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    MAX_ANNUAL_KR,
    MAX_ANNUAL_ORE,
    ATP_PRESETS_MONTHLY_KR,
    MUNICIPALITY_PRESETS,
    TAX_YEARS,
    parseIsoUtcMs,
    isReviewOverdue,
    clampNumber,
    toOre,
    normalizeConfig,
    computeForwardAnnualOre,
    solveGrossFromTargetNet,
    evaluateSalary
  };
}

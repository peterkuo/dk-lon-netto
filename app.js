'use strict';

const el = id => document.getElementById(id);
const storageKey = 'dk-lon-netto.language';
const stateKey = 'dk-lon-netto.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  taxYear: 2026,
  period: 'monthly',
  direction: 'gross',
  amountKr: 45000,
  kommunePct: 25.05,
  kirkeskat: false,
  kirkePct: 0.88,
  atpMonthlyKr: 99,
  pensionPct: 0,
  extraDeductionMonthlyKr: 0,
  amExempt: false
});

let state = loadState();
let activeTab = 'calc';
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private browsing restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatKrFromOre(ore, code, showDecimals = false) {
  const kr = ore / 100;
  const loc = code === 'da' ? 'da-DK' : 'en-US';
  const digits = showDecimals ? 2 : 0;
  return kr.toLocaleString(loc, { minimumFractionDigits: digits, maximumFractionDigits: digits }) + ' kr.';
}

function formatPct(val, code) {
  const s = Number(val).toFixed(2);
  return code === 'da' ? s.replace('.', ',') : s;
}

function copyTextWithFallback(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text).then(() => true, () => execCopyFallback(text));
  }
  return Promise.resolve(execCopyFallback(text));
}

function execCopyFallback(text) {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

function csvSafeCell(val) {
  const s = String(val ?? '');
  const guarded = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return `"${guarded.replaceAll('"', '""')}"`;
}

function bracketLabel(bracket, year, t) {
  if (bracket === 'under_personal') return t.bracketUnderPersonal;
  if (bracket === 'mellem') return t.bracketMellem;
  if (bracket === 'top') return t.bracketTop.replaceAll('{year}', String(year));
  if (bracket === 'toptop') return t.bracketToptop;
  return t.bracketBund;
}

function setMobileTab(tab) {
  activeTab = tab === 'payslip' ? 'payslip' : 'calc';
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.classList.toggle('tab-payslip', activeTab === 'payslip');
  el('tabCalc').setAttribute('aria-selected', String(activeTab === 'calc'));
  el('tabPayslip').setAttribute('aria-selected', String(activeTab === 'payslip'));
  el('panelCalc').classList.toggle('is-active', activeTab === 'calc');
  el('panelPayslip').classList.toggle('is-active', activeTab === 'payslip');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  el('printTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'dk-lon-netto', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  const reviewBanner = el('lawReviewBanner');
  if (reviewBanner) {
    const overdue = isReviewOverdue();
    reviewBanner.hidden = !overdue;
    if (overdue) {
      el('reviewBannerText').textContent = t.reviewBanner.replaceAll('{due}', LAW_META.reviewDue);
    }
  }
  render();
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateSalary(state);
  state = res.config;
  const m = res.monthlyAligned;
  const a = res.annual;

  // Toggle states
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.year) === state.taxYear));
  }
  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.period === state.period));
  }
  for (const btn of document.querySelectorAll('[data-dir]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.dir === state.direction));
  }

  // Salary label
  const lblKey = state.direction === 'gross'
    ? (state.period === 'monthly' ? 'salaryLabelGrossMonthly' : 'salaryLabelGrossAnnual')
    : (state.period === 'monthly' ? 'salaryLabelNetMonthly' : 'salaryLabelNetAnnual');
  el('salaryLabel').textContent = t[lblKey];

  // Sync inputs if not actively edited
  if (document.activeElement !== el('amountInput')) el('amountInput').value = String(state.amountKr);
  if (document.activeElement !== el('kommuneInput')) el('kommuneInput').value = String(state.kommunePct);
  if (document.activeElement !== el('kirkeInput')) el('kirkeInput').value = String(state.kirkePct);
  if (document.activeElement !== el('pensionInput')) el('pensionInput').value = String(state.pensionPct);
  if (document.activeElement !== el('extraDeductInput')) el('extraDeductInput').value = String(state.extraDeductionMonthlyKr);
  el('atpSelect').value = String(state.atpMonthlyKr);
  el('kommuneHint').textContent = formatPct(state.kommunePct, code) + '%';
  el('kirkeToggle').setAttribute('aria-pressed', String(state.kirkeskat));
  el('kirkeInput').disabled = !state.kirkeskat;
  el('amExemptBtn').setAttribute('aria-pressed', String(state.amExempt));

  // Update preset chips text for monthly vs annual
  const mult = state.period === 'annual' ? 12 : 1;
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const base = Number(btn.dataset.preset);
    const val = base * mult;
    btn.textContent = val >= 1_000_000 ? (val / 1_000_000).toFixed(2).replace(/\.00$/, '') + 'M' : Math.round(val / 1000) + 'k';
  }

  const limits = {
  "amountInput": [
    0,
    50000000,
    2
  ],
  "kommuneInput": [
    15,
    35,
    2
  ],
  "kirkeInput": [
    0,
    3,
    2
  ],
  "pensionInput": [
    0,
    50,
    1
  ],
  "extraDeductInput": [
    0,
    50000,
    0
  ]
};

    let fieldError = '';
    for (const [id, [min, max, digits]] of Object.entries(limits)) {
      const input = el(id);
      const value = input.value.trim().replace(',', '.');
      const invalid = !input.disabled && (!/^\d+(?:\.\d+)?$/.test(value)
        || (value.split('.')[1]?.length || 0) > digits || Number(value) < min || Number(value) > max);
      input.setAttribute('aria-invalid', String(invalid));
      if (invalid && !fieldError) {
        const label = input.labels?.[0]?.textContent.trim() || id;
        const hint = document.documentElement.lang.startsWith('en') ? 'Check' : 'Kontrollér feltet';
        fieldError = hint + ' · ' + label + ' · ' + min + '–' + max + (digits ? ' · Δ ' + 10 ** -digits : ' · Δ 1');
      }
    }
    const amountIssue = Boolean(fieldError || res.unreachable);
  document.body.classList.toggle('amount-blocked', amountIssue);
  el('amountError').hidden = !amountIssue;
  for (const button of document.querySelectorAll('#copySummary,#copyBtn,#copySummaryBtn,#exportCsv,#exportCsvBtn,#printBtn,#tabPayslip,#tabSchedule,#tabBreakdown')) button.disabled = amountIssue;
  if (amountIssue) {
    el('amountError').textContent = fieldError || (document.documentElement.lang.startsWith('da') ? "Kontrollér beløbet. Målet kan ikke beregnes inden for grænsen på 50.000.000 kr. i årsløn før skat." : "Check the amount. No result is available within the DKK 50,000,000 annual gross limit.");
    for (const item of document.querySelectorAll('#heroOutput,#mhValue,#mNet,#valNet,#grossMonthlyOut,#netMonthly')) item.textContent = '—';
    return;
  }
  // Hero & Mobile Bar
  const isNetDir = state.direction === 'net';
  const heroLabel = isNetDir ? t.heroLabelNet : t.heroLabelGross;
  const heroValOre = isNetDir
    ? (state.period === 'monthly' ? m.grossOre : a.grossOre)
    : (state.period === 'monthly' ? m.netOre : a.netOre);
  const heroUnit = state.period === 'monthly' ? t.heroPerMonth : t.heroPerYear;
  const brLabel = bracketLabel(res.marginalBracket, state.taxYear, t);

  el('heroLabel').textContent = heroLabel;
  el('mhLabel').textContent = heroLabel;
  el('heroOutput').textContent = formatKrFromOre(heroValOre, code, true);
  el('mhValue').textContent = formatKrFromOre(heroValOre, code, true);
  el('heroUnit').textContent = heroUnit;
  el('bracketPill').textContent = brLabel;
  el('mhBracketPill').textContent = brLabel;

  el('heroSub').textContent = t.heroSub
    .replaceAll('{annualNet}', formatKrFromOre(a.netOre, code))
    .replaceAll('{annualTax}', formatKrFromOre(a.totalTaxOre, code));

  const effStr = formatPct(res.effectiveTaxRatePct, code);
  const margStr = formatPct(res.marginalRatePct, code);
  el('effRatePill').textContent = t.pillEffRate.replaceAll('{pct}', effStr);
  el('mhEffPill').textContent = t.pillEffRate.replaceAll('{pct}', effStr);
  el('margRatePill').textContent = t.pillMargRate.replaceAll('{pct}', margStr);
  el('yearBadge').textContent = String(state.taxYear);
  el('printSub').textContent = t.printSubtitle.replaceAll('{year}', String(state.taxYear));

  // Stacked breakdown bar
  const g = a.grossOre > 0 ? a.grossOre : 1;
  const pNet = (a.netOre / g) * 100;
  const pTax = (a.incomeTaxOre / g) * 100;
  const pAm = (a.amBidragOre / g) * 100;
  const pDed = ((a.atpOre + a.pensionOre) / g) * 100;

  el('barNet').style.width = pNet.toFixed(2) + '%';
  el('barTax').style.width = pTax.toFixed(2) + '%';
  el('barAm').style.width = pAm.toFixed(2) + '%';
  el('barDeduct').style.width = pDed.toFixed(2) + '%';
  const fmtOne = val => (code === 'da' ? val.toFixed(1).replace('.', ',') : val.toFixed(1)) + '%';
  el('pctNet').textContent = fmtOne(a.grossOre > 0 ? pNet : 0);
  el('pctTax').textContent = fmtOne(a.grossOre > 0 ? pTax : 0);
  el('pctAm').textContent = fmtOne(a.grossOre > 0 ? pAm : 0);
  el('pctDeduct').textContent = fmtOne(a.grossOre > 0 ? pDed : 0);
  el('legDeduct').hidden = (a.atpOre + a.pensionOre) === 0;

  // Payslip Waterfall Table
  el('mGross').textContent = formatKrFromOre(m.grossOre, code, true);
  el('aGross').textContent = formatKrFromOre(a.grossOre, code, true);
  el('mAtp').textContent = formatKrFromOre(m.atpOre, code);
  el('aAtp').textContent = formatKrFromOre(a.atpOre, code);

  el('trPension').hidden = a.pensionOre === 0;
  el('mPension').textContent = formatKrFromOre(m.pensionOre, code);
  el('aPension').textContent = formatKrFromOre(a.pensionOre, code);

  el('mAmBasis').textContent = formatKrFromOre(m.amBasisOre, code);
  el('aAmBasis').textContent = formatKrFromOre(a.amBasisOre, code);
  el('mAm').textContent = formatKrFromOre(m.amBidragOre, code);
  el('aAm').textContent = formatKrFromOre(a.amBidragOre, code);
  el('mPersonal').textContent = formatKrFromOre(m.personligIndkomstOre, code);
  el('aPersonal').textContent = formatKrFromOre(a.personligIndkomstOre, code);
  el('mBund').textContent = formatKrFromOre(m.bundskatOre, code);
  el('aBund').textContent = formatKrFromOre(a.bundskatOre, code);

  el('lblKommune').textContent = t.rowKommune.replaceAll('{pct}', formatPct(state.kommunePct, code));
  el('mKommune').textContent = formatKrFromOre(m.kommuneskatOre, code);
  el('aKommune').textContent = formatKrFromOre(a.kommuneskatOre, code);

  el('trKirke').hidden = !state.kirkeskat;
  el('lblKirke').textContent = t.rowKirke.replaceAll('{pct}', formatPct(state.kirkePct, code));
  el('mKirke').textContent = formatKrFromOre(m.kirkeskatOre, code);
  el('aKirke').textContent = formatKrFromOre(a.kirkeskatOre, code);

  el('trMellem').hidden = state.taxYear !== 2026 || a.mellemskatOre === 0;
  el('mMellem').textContent = formatKrFromOre(m.mellemskatOre, code);
  el('aMellem').textContent = formatKrFromOre(a.mellemskatOre, code);

  el('trTop').hidden = a.topskatOre === 0;
  const topPct = state.taxYear === 2026 ? '7.5' : '15.0';
  el('lblTop').textContent = t.rowTop.replaceAll('{pct}', code === 'da' ? topPct.replace('.', ',') : topPct);
  el('mTop').textContent = formatKrFromOre(m.topskatOre, code);
  el('aTop').textContent = formatKrFromOre(a.topskatOre, code);

  el('trToptop').hidden = state.taxYear !== 2026 || a.toptopskatOre === 0;
  el('mToptop').textContent = formatKrFromOre(m.toptopskatOre, code);
  el('aToptop').textContent = formatKrFromOre(a.toptopskatOre, code);

  el('mNet').textContent = formatKrFromOre(m.netOre, code);
  el('aNet').textContent = formatKrFromOre(a.netOre, code);

  // Allowances
  el('alPerson').textContent = formatKrFromOre(a.personfradragOre, code);
  el('alBesk').textContent = formatKrFromOre(a.beskFradragOre, code);
  el('alJob').textContent = formatKrFromOre(a.jobFradragOre, code);
  el('alExtraCell').hidden = a.extraFradragOre === 0;
  el('alExtra').textContent = formatKrFromOre(a.extraFradragOre, code);

  // Thresholds list
  el('thresholdsTitle').textContent = t.thresholdsTitle.replaceAll('{year}', String(state.taxYear));
  const bm = el('bracketMeters');
  bm.textContent = '';
  const rules = res.rules;
  const bracketItems = state.taxYear === 2026
    ? [
        { label: t.thMellem, threshold: rules.mellemskatThresholdAnnualOre, taxOre: a.mellemskatOre },
        { label: t.thTop2026, threshold: rules.topskatThresholdAnnualOre, taxOre: a.topskatOre },
        { label: t.thToptop, threshold: rules.toptopskatThresholdAnnualOre, taxOre: a.toptopskatOre }
      ]
    : [
        { label: t.thTop2025, threshold: rules.topskatThresholdAnnualOre, taxOre: a.topskatOre }
      ];

  for (const item of bracketItems) {
    const row = document.createElement('div');
    const hit = a.personligIndkomstOre > item.threshold;
    row.className = 'bracket-row' + (hit ? ' is-hit' : '');
    const left = document.createElement('span');
    left.textContent = item.label;
    const right = document.createElement('strong');
    right.className = 'num';
    right.dir = 'ltr';
    right.textContent = hit
      ? '+' + formatKrFromOre(item.taxOre, code)
      : formatKrFromOre(Math.max(0, item.threshold - a.personligIndkomstOre), code) + (code === 'da' ? ' under' : ' below');
    row.append(left, right);
    bm.append(row);
  }
}

// Event wiring
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();
el('tabCalc').onclick = () => setMobileTab('calc');
el('tabPayslip').onclick = () => setMobileTab('payslip');

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    const nextYear = Number(btn.dataset.year);
    const curDefault = TAX_YEARS[state.taxYear].defaultKommuneskatPct;
    const nextKommune = state.kommunePct === curDefault ? TAX_YEARS[nextYear].defaultKommuneskatPct : state.kommunePct;
    state = normalizeConfig({ ...state, taxYear: nextYear, kommunePct: nextKommune });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-period]')) {
  btn.onclick = () => {
    if (document.body.classList.contains('amount-blocked')) return;
    const nextPeriod = btn.dataset.period;
    if (nextPeriod === state.period) return;
    const nextAmount = nextPeriod === 'annual' ? state.amountKr * 12 : Math.round(state.amountKr * 100 / 12) / 100;
    state = normalizeConfig({ ...state, period: nextPeriod, amountKr: nextAmount });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-dir]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, direction: btn.dataset.dir });
    saveState();
    render();
  };
}

function updateAmount(val) {
  state = normalizeConfig({ ...state, amountKr: val });
  saveState();
  render();
}

el('amountDown').onclick = () => {
  const step = state.period === 'annual' ? 12000 : 1000;
  updateAmount(Math.max(0, state.amountKr - step));
};
el('amountUp').onclick = () => {
  const step = state.period === 'annual' ? 12000 : 1000;
  updateAmount(state.amountKr + step);
};
el('amountInput').oninput = () => {
  const raw = el('amountInput').value.trim();
  if (raw === '') { updateAmount(0); return; }
  const v = Number(raw);
  if (Number.isFinite(v) && v >= 0) updateAmount(v);
  else render();
};
el('amountInput').onblur = () => { if (!el('amountInput').value || !el('amountInput').validity.valid) return; el('amountInput').value = String(state.amountKr); };

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const mult = state.period === 'annual' ? 12 : 1;
    updateAmount(Number(btn.dataset.preset) * mult);
  };
}

el('loadSampleBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig({ ...DEFAULT_STATE });
  saveState();
  render();
  showToast(messages[currentLang()].sampleLoaded, { durationMs: 4200, canUndo: true });
};

el('kommuneInput').oninput = () => {
  const v = Number(el('kommuneInput').value);
  if (Number.isFinite(v) && v >= 15 && v <= 35) {
    state = normalizeConfig({ ...state, kommunePct: v });
    saveState();
    render();
  } else render();
};
el('kommuneInput').onblur = () => { el('kommuneInput').value = String(state.kommunePct); render(); };

for (const btn of document.querySelectorAll('[data-muni]')) {
  btn.onclick = () => {
    const preset = MUNICIPALITY_PRESETS.find(p => p.id === btn.dataset.muni);
    if (!preset) return;
    state = normalizeConfig({ ...state, kommunePct: preset.kommunePct, kirkePct: preset.kirkePct });
    saveState();
    render();
  };
}

el('kirkeToggle').onclick = () => {
  state = normalizeConfig({ ...state, kirkeskat: !state.kirkeskat });
  saveState();
  render();
};

el('kirkeInput').oninput = () => {
  const v = Number(el('kirkeInput').value);
  if (Number.isFinite(v) && v >= 0 && v <= 3) {
    state = normalizeConfig({ ...state, kirkePct: v });
    saveState();
    render();
  } else render();
};
el('kirkeInput').onblur = () => { el('kirkeInput').value = String(state.kirkePct); render(); };

el('atpSelect').onchange = () => {
  state = normalizeConfig({ ...state, atpMonthlyKr: Number(el('atpSelect').value) });
  saveState();
  render();
};

el('pensionInput').oninput = () => {
  const v = Number(el('pensionInput').value);
  if (Number.isFinite(v) && v >= 0 && v <= 50) {
    state = normalizeConfig({ ...state, pensionPct: v });
    saveState();
    render();
  } else render();
};
el('pensionInput').onblur = () => { el('pensionInput').value = String(state.pensionPct); render(); };

el('extraDeductInput').oninput = () => {
  const v = Number(el('extraDeductInput').value);
  if (Number.isFinite(v) && v >= 0 && v <= 50000) {
    state = normalizeConfig({ ...state, extraDeductionMonthlyKr: v });
    saveState();
    render();
  } else render();
};
el('extraDeductInput').onblur = () => { el('extraDeductInput').value = String(state.extraDeductionMonthlyKr); render(); };

el('amExemptBtn').onclick = () => {
  state = normalizeConfig({ ...state, amExempt: !state.amExempt });
  saveState();
  render();
};

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateSalary(state);
  const m = res.monthlyAligned;
  const a = res.annual;
  const text = t.summaryTemplate
    .replaceAll('{year}', String(state.taxYear))
    .replaceAll('{dir}', state.direction === 'gross' ? t.dirGross : t.dirNet)
    .replaceAll('{grossMo}', formatKrFromOre(m.grossOre, code, true))
    .replaceAll('{grossYr}', formatKrFromOre(a.grossOre, code, true))
    .replaceAll('{atpMo}', formatKrFromOre(m.atpOre, code))
    .replaceAll('{amMo}', formatKrFromOre(m.amBidragOre, code))
    .replaceAll('{incTaxMo}', formatKrFromOre(m.incomeTaxOre, code))
    .replaceAll('{effPct}', formatPct(res.effectiveTaxRatePct, code))
    .replaceAll('{netMo}', formatKrFromOre(m.netOre, code))
    .replaceAll('{netYr}', formatKrFromOre(a.netOre, code));
  const ok = await copyTextWithFallback(text);
  showToast(ok ? t.copied : t.copyFailed);
};

el('exportCsv').onclick = () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateSalary(state);
  const m = res.monthlyAligned;
  const a = res.annual;
  const rows = [
    [t.colItem, t.colMonth, t.colYear],
    [t.rowGross, (m.grossOre / 100).toFixed(2), (a.grossOre / 100).toFixed(2)],
    [t.rowAtp, (m.atpOre / 100).toFixed(2), (a.atpOre / 100).toFixed(2)],
    ...(a.pensionOre > 0 ? [[t.rowPension, (m.pensionOre / 100).toFixed(2), (a.pensionOre / 100).toFixed(2)]] : []),
    [t.rowAmBasis, (m.amBasisOre / 100).toFixed(2), (a.amBasisOre / 100).toFixed(2)],
    [t.rowAm, (m.amBidragOre / 100).toFixed(2), (a.amBidragOre / 100).toFixed(2)],
    [t.rowPersonal, (m.personligIndkomstOre / 100).toFixed(2), (a.personligIndkomstOre / 100).toFixed(2)],
    [t.rowBund, (m.bundskatOre / 100).toFixed(2), (a.bundskatOre / 100).toFixed(2)],
    [t.rowKommune.replaceAll('{pct}', String(state.kommunePct)), (m.kommuneskatOre / 100).toFixed(2), (a.kommuneskatOre / 100).toFixed(2)],
    ...(state.kirkeskat ? [[t.rowKirke.replaceAll('{pct}', String(state.kirkePct)), (m.kirkeskatOre / 100).toFixed(2), (a.kirkeskatOre / 100).toFixed(2)]] : []),
    ...(state.taxYear === 2026 ? [[t.rowMellem, (m.mellemskatOre / 100).toFixed(2), (a.mellemskatOre / 100).toFixed(2)]] : []),
    [t.rowTop.replaceAll('{pct}', state.taxYear === 2026 ? '7.5' : '15.0'), (m.topskatOre / 100).toFixed(2), (a.topskatOre / 100).toFixed(2)],
    ...(state.taxYear === 2026 ? [[t.rowToptop, (m.toptopskatOre / 100).toFixed(2), (a.toptopskatOre / 100).toFixed(2)]] : []),
    [t.rowNet, (m.netOre / 100).toFixed(2), (a.netOre / 100).toFixed(2)]
  ];
  const csv = '\uFEFF' + rows.map(r => r.map(csvSafeCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `dk-lon-netto-${state.taxYear}.csv`);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t.csvExported);
};

el('printBtn').onclick = () => window.print();

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyTextWithFallback(summary);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

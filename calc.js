'use strict';

// Single-source-of-truth adapter delegating all Riyadh Public Transport (Riyadh Metro & Bus / Darb)
// 2-Hour Ticket vs 3-Day vs 7-Day vs 30-Day Pass exact BigInt halalas calculations to
// calculator-kit + descriptor (HALF_UP / CEIL, zero floating-point drift).
const SaRiyadhPassCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const RPT_PARAMS = DESCRIPTOR.params.rpt2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

// Annual statutory checkpoint, not a hard lockout (R130/R196).
const LAW_META = Object.freeze({
  region: 'SA',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getRiyadhIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Riyadh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getRiyadhIsoDate(now) >= LAW_META.reviewDue;
}

const FARE_TIERS = Object.freeze(['standard', 'first', 'concession', 'first_concession']);
const MIN_PLAN_DAYS = Number(RPT_PARAMS.minPlanDays);
const MAX_PLAN_DAYS = Number(RPT_PARAMS.maxPlanDays);
const MAX_WEEKDAY_DAYS = Number(RPT_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(RPT_PARAMS.maxWeekendDays);
const MIN_TRIPS_PER_DAY = Number(RPT_PARAMS.minTripsPerDay);
const MAX_TRIPS_PER_DAY = Number(RPT_PARAMS.maxTripsPerDay);
const MAX_EXTRA_TICKETS = Number(RPT_PARAMS.maxExtraTickets);

const DEFAULT_STATE = Object.freeze({
  fareTier: 'standard',
  planDays: 30,
  weekdayDays: 5,
  weekendDays: 0,
  tripsPerDay: 2,
  extraTickets: 2
});

// 4 presets showing distinct winners (Occasional 2-Hour, Short-Trip 3-Day, Daily 30-Day Standard, First Class 30-Day)
const PRESET_SCENARIOS = Object.freeze({
  'occasional-2h': Object.freeze({
    fareTier: 'standard',
    planDays: 30,
    weekdayDays: 2,
    weekendDays: 0,
    tripsPerDay: 2,
    extraTickets: 2
  }),
  'short-trip-3d': Object.freeze({
    fareTier: 'standard',
    planDays: 3,
    weekdayDays: 5,
    weekendDays: 2,
    tripsPerDay: 3,
    extraTickets: 0
  }),
  'daily-30d': Object.freeze({
    fareTier: 'standard',
    planDays: 30,
    weekdayDays: 5,
    weekendDays: 0,
    tripsPerDay: 2,
    extraTickets: 2
  }),
  'first-class-30d': Object.freeze({
    fareTier: 'first',
    planDays: 30,
    weekdayDays: 5,
    weekendDays: 1,
    tripsPerDay: 2,
    extraTickets: 0
  })
});

// Normalize Eastern Arabic digits (٠-٩), Extended Arabic-Indic digits (۰-۹), Fullwidth digits (０-９),
// and Arabic decimal separator (٫ -> '.') while leaving grouping commas untouched so strict parsing rejects them.
function normalizeArabicNumericString(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/[\u0660-\u0669]/g, ch => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, ch => String(ch.charCodeAt(0) - 0x06F0))
    .replace(/[\uFF10-\uFF19]/g, ch => String(ch.charCodeAt(0) - 0xFF10))
    .replace(/\u066B/g, '.');
}

function parseStrictQuantityInt(raw, { min = 0, max = 40 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const norm = normalizeArabicNumericString(raw);
  if (!norm) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/[,\u066C\s.]/.test(norm)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(norm, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function fmtSarHalalas(halalas, { signed = false, isRtl = false } = {}) {
  return CK.formatMoneyBidi(halalas, {
    symbol: 'SAR\u00A0',
    digits: 2,
    forceDecimals: true,
    signed,
    locale: 'en-SA',
    isRtl
  });
}

function fmtSignedSarHalalas(halalas, { isRtl = false } = {}) {
  return fmtSarHalalas(halalas, { signed: true, isRtl });
}

function fmtInt(n, { isRtl = false } = {}) {
  const num = Math.round(Number(n) || 0);
  const mag = Math.abs(num);
  const neg = num < 0 && mag > 0 ? '−' : '';
  const body = `${neg}${new Intl.NumberFormat('en-SA', { maximumFractionDigits: 0 }).format(mag)}`;
  return CK.isolateLtr(body, isRtl);
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    fareTier: FARE_TIERS.includes(obj.fareTier) ? obj.fareTier : DEFAULT_STATE.fareTier,
    planDays: clampInt(obj.planDays, MIN_PLAN_DAYS, MAX_PLAN_DAYS, DEFAULT_STATE.planDays),
    weekdayDays: clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays),
    weekendDays: clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays),
    tripsPerDay: clampInt(obj.tripsPerDay, MIN_TRIPS_PER_DAY, MAX_TRIPS_PER_DAY, DEFAULT_STATE.tripsPerDay),
    extraTickets: clampInt(obj.extraTickets, 0, MAX_EXTRA_TICKETS, DEFAULT_STATE.extraTickets)
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.fareTier === p.fareTier &&
      st.planDays === p.planDays &&
      st.weekdayDays === p.weekdayDays &&
      st.weekendDays === p.weekendDays &&
      st.tripsPerDay === p.tripsPerDay &&
      st.extraTickets === p.extraTickets
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    ft: s.fareTier,
    pd: String(s.planDays),
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    tp: String(s.tripsPerDay),
    ex: String(s.extraTickets)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('ft') && !p.has('pd') && !p.has('wd')) return null;

    const ft = p.get('ft') ?? DEFAULT_STATE.fareTier;
    if (!FARE_TIERS.includes(ft)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const pd = parseBounded('pd', MIN_PLAN_DAYS, MAX_PLAN_DAYS, DEFAULT_STATE.planDays);
    const wd = parseBounded('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBounded('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const tp = parseBounded('tp', MIN_TRIPS_PER_DAY, MAX_TRIPS_PER_DAY, DEFAULT_STATE.tripsPerDay);
    const ex = parseBounded('ex', 0, MAX_EXTRA_TICKETS, DEFAULT_STATE.extraTickets);

    if ([pd, wd, we, tp, ex].some(x => x === null)) return null;

    return normalizeStateRuntime({
      fareTier: ft,
      planDays: pd,
      weekdayDays: wd,
      weekendDays: we,
      tripsPerDay: tp,
      extraTickets: ex
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'planDays', domId: 'planDaysInput', min: MIN_PLAN_DAYS, max: MAX_PLAN_DAYS },
  { stateKey: 'weekdayDays', domId: 'weekdayDaysInput', min: 0, max: MAX_WEEKDAY_DAYS },
  { stateKey: 'weekendDays', domId: 'weekendDaysInput', min: 0, max: MAX_WEEKEND_DAYS },
  { stateKey: 'tripsPerDay', domId: 'tripsPerDayInput', min: MIN_TRIPS_PER_DAY, max: MAX_TRIPS_PER_DAY },
  { stateKey: 'extraTickets', domId: 'extraTicketsInput', min: 0, max: MAX_EXTRA_TICKETS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    ticket2hHalalas: intOut('ticket2hHalalas'),
    pass3dHalalas: intOut('pass3dHalalas'),
    pass7dHalalas: intOut('pass7dHalalas'),
    pass30dHalalas: intOut('pass30dHalalas'),
    weeklyTravelDays: intOut('weeklyTravelDays'),
    weeklyTickets: intOut('weeklyTickets'),
    scheduledTickets: intOut('scheduledTickets'),
    totalTickets: intOut('totalTickets'),
    cost2hHalalas: intOut('cost2hHalalas'),
    pass3dCount: intOut('pass3dCount'),
    cost3dHalalas: intOut('cost3dHalalas'),
    pass7dCount: intOut('pass7dCount'),
    cost7dHalalas: intOut('cost7dHalalas'),
    cost30dHalalas: intOut('cost30dHalalas'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    bestCostHalalas: intOut('bestCostHalalas'),
    secondBestCostHalalas: intOut('secondBestCostHalalas'),
    savingsVsNextBestHalalas: intOut('savingsVsNextBestHalalas'),
    savingsVs2hHalalas: intOut('savingsVs2hHalalas'),
    effectiveDailyCostHalalas: intOut('effectiveDailyCostHalalas'),
    breakEven3dTickets: intOut('breakEven3dTickets'),
    breakEven7dTickets: intOut('breakEven7dTickets'),
    breakEven30dTickets: intOut('breakEven30dTickets')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = normalizeStateRuntime(state);

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseStrictQuantityInt(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    fareTier: cleanRuntime.fareTier,
    planDays: String(cleanRuntime.planDays),
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    tripsPerDay: String(cleanRuntime.tripsPerDay),
    extraTickets: String(cleanRuntime.extraTickets)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

// Strict evaluation accepting either string inputs (including Arabic-Indic digits) or runtime integer fields.
function computeRiyadhPass(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const fareTier = src.fareTier !== undefined ? src.fareTier : DEFAULT_STATE.fareTier;
  if (!FARE_TIERS.includes(fareTier)) {
    return { ok: false, status: 'invalid', errorField: 'fareTier', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, fareTier };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseStrictQuantityInt(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorField: fSpec.stateKey,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null
        };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  FARE_TIERS,
  MIN_PLAN_DAYS,
  MAX_PLAN_DAYS,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MIN_TRIPS_PER_DAY,
  MAX_TRIPS_PER_DAY,
  MAX_EXTRA_TICKETS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  normalizeArabicNumericString,
  parseStrictQuantityInt,
  fmtSarHalalas,
  fmtSignedSarHalalas,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeRiyadhPass
});
})();

if (typeof module !== 'undefined') {
  module.exports = SaRiyadhPassCalc;
}

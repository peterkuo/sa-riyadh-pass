'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const riyadhCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SaRiyadhPassCalc !== 'undefined' ? SaRiyadhPassCalc : null);

if (!riyadhCalcMod) {
  throw new Error('SaRiyadhPassCalc (calc.js) must be loaded before app.js');
}

const {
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
  parseStrictQuantityInt,
  fmtSarHalalas,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = riyadhCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'bar2hVal',
    'barPass3dVal',
    'barPass7dVal',
    'barPass30dVal',
    'ticketsOut',
    'ticketsSub',
    'dailyCostOut',
    'dailyCostSub',
    'breakEvenOut',
    'breakEvenSub',
    'savings2hOut',
    'savings2hSub',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    fareTier: { type: 'enum', options: [...FARE_TIERS], default: DEFAULT_STATE.fareTier },
    planDays: { type: 'int', min: MIN_PLAN_DAYS, max: MAX_PLAN_DAYS, default: DEFAULT_STATE.planDays, v2String: true },
    weekdayDays: { type: 'int', min: 0, max: MAX_WEEKDAY_DAYS, default: DEFAULT_STATE.weekdayDays, v2String: true },
    weekendDays: { type: 'int', min: 0, max: MAX_WEEKEND_DAYS, default: DEFAULT_STATE.weekendDays, v2String: true },
    tripsPerDay: { type: 'int', min: MIN_TRIPS_PER_DAY, max: MAX_TRIPS_PER_DAY, default: DEFAULT_STATE.tripsPerDay, v2String: true },
    extraTickets: { type: 'int', min: 0, max: MAX_EXTRA_TICKETS, default: DEFAULT_STATE.extraTickets, v2String: true }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['occasional-2h', 'presetOccasionalBtn'],
    ['short-trip-3d', 'presetShortTripBtn'],
    ['daily-30d', 'presetDaily30dBtn'],
    ['first-class-30d', 'presetFirstClassBtn']
  ];

  function tierLabel(tier, t) {
    if (tier === 'first') return t.tierFirstBtn;
    if (tier === 'concession') return t.tierConcessionBtn;
    if (tier === 'first_concession') return t.tierFirstConcessionBtn;
    return t.tierStandardBtn;
  }

  function optionNameForCode(code, t) {
    if (code === 0) return t.optName2h;
    if (code === 1) return t.optName3d;
    if (code === 2) return t.optName7d;
    return t.optName30d;
  }

  function nextBestNameForResult(res, t) {
    const entries = [
      { code: 0, cost: res.cost2hHalalas },
      { code: 1, cost: res.cost3dHalalas },
      { code: 2, cost: res.cost7dHalalas },
      { code: 3, cost: res.cost30dHalalas }
    ].filter(e => e.code !== res.cheapestOptionCode);
    entries.sort((a, b) => a.cost - b.cost || a.code - b.code);
    return optionNameForCode(entries[0].code, t);
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'sa-riyadh-pass',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    derivedOutputIds: DERIVED_OUTPUT_IDS,
    inputs: [
      {
        id: 'planDaysInput',
        field: 'planDays',
        parse: raw => parseStrictQuantityInt(raw, { min: MIN_PLAN_DAYS, max: MAX_PLAN_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'planDaysDown',
        stepUpId: 'planDaysUp',
        stepDelta: 1,
        stepMin: MIN_PLAN_DAYS,
        stepMax: MAX_PLAN_DAYS
      },
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'tripsPerDayInput',
        field: 'tripsPerDay',
        parse: raw => parseStrictQuantityInt(raw, { min: MIN_TRIPS_PER_DAY, max: MAX_TRIPS_PER_DAY }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'tripsPerDayDown',
        stepUpId: 'tripsPerDayUp',
        stepDelta: 1,
        stepMin: MIN_TRIPS_PER_DAY,
        stepMax: MAX_TRIPS_PER_DAY
      },
      {
        id: 'extraTicketsInput',
        field: 'extraTickets',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_EXTRA_TICKETS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'extraTicketsDown',
        stepUpId: 'extraTicketsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_EXTRA_TICKETS
      }
    ],
    segmented: [
      {
        selector: '[data-fare-tier]',
        datasetKey: 'fareTier',
        field: 'fareTier'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const isRtl = lang === 'ar';
      const langToggleBtn = el('langToggleBtn');
      if (langToggleBtn) {
        langToggleBtn.textContent = t.langSwitchLabel;
        langToggleBtn.setAttribute('aria-label', t.langSwitchAria);
      }

      const tierHint = el('tierHint');
      if (tierHint) {
        tierHint.textContent = state.fareTier === 'first'
          ? t.tierHintFirst
          : (state.fareTier === 'concession'
              ? t.tierHintConcession
              : (state.fareTier === 'first_concession' ? t.tierHintFirstConcession : t.tierHintStandard));
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        const b3Lbl = el('barPass3dLabel');
        if (b3Lbl) b3Lbl.textContent = t.barPass3dLabel;
        const b7Lbl = el('barPass7dLabel');
        if (b7Lbl) b7Lbl.textContent = t.barPass7dLabel;

        for (const fillId of ['bar2hFill', 'barPass3dFill', 'barPass7dFill', 'barPass30dFill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['bar2hVal', 'barPass3dVal', 'barPass7dVal', 'barPass30dVal']) {
          el(valId)?.classList.remove('accent-text');
        }
        heroOut.dataset.winner = 'paused';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const nextBestName = nextBestNameForResult(res, t);

      const daysStr = fmtInt(state.planDays, { isRtl });
      const ticketsStr = fmtInt(res.totalTickets, { isRtl });
      const weeklyStr = fmtInt(res.weeklyTickets, { isRtl });
      const weeklyDaysStr = fmtInt(res.weeklyTravelDays, { isRtl });
      const c3Str = fmtInt(res.pass3dCount, { isRtl });
      const c7Str = fmtInt(res.pass7dCount, { isRtl });
      const be3Str = fmtInt(res.breakEven3dTickets, { isRtl });
      const be7Str = fmtInt(res.breakEven7dTickets, { isRtl });
      const be30Str = fmtInt(res.breakEven30dTickets, { isRtl });

      const bestBidi = fmtSarHalalas(res.bestCostHalalas, { isRtl });
      const nextCostBidi = fmtSarHalalas(res.secondBestCostHalalas, { isRtl });
      const savingsBidi = fmtSarHalalas(res.savingsVsNextBestHalalas, { isRtl });
      const savings2hBidi = fmtSarHalalas(res.savingsVs2hHalalas, { isRtl });
      const dailyBidi = fmtSarHalalas(res.effectiveDailyCostHalalas, { isRtl });
      const fare2hBidi = fmtSarHalalas(res.ticket2hHalalas, { isRtl });
      const cost2hBidi = fmtSarHalalas(res.cost2hHalalas, { isRtl });
      const cost3dBidi = fmtSarHalalas(res.cost3dHalalas, { isRtl });
      const cost7dBidi = fmtSarHalalas(res.cost7dHalalas, { isRtl });
      const cost30dBidi = fmtSarHalalas(res.cost30dHalalas, { isRtl });

      heroOut.dataset.winner = res.savingsVsNextBestHalalas === 0
        ? 'tie'
        : (res.cheapestOptionCode === 0 ? 'payg' : 'pass');
      heroOut.textContent = t.heroBestFmt
        .replaceAll('{winner}', winnerName)
        .replaceAll('{cost}', bestBidi);

      el('savingsInlineOut').textContent = (res.savingsVsNextBestHalalas === 0 ? t.heroSubTieFmt : t.heroSubCompareFmt)
        .replaceAll('{savings}', savingsBidi)
        .replaceAll('{next}', nextBestName)
        .replaceAll('{cost}', bestBidi)
        .replaceAll('{daily}', dailyBidi)
        .replaceAll('{tickets}', ticketsStr)
        .replaceAll('{days}', daysStr);

      pill.dataset.status = res.savingsVsNextBestHalalas === 0
        ? 'ok'
        : (res.cheapestOptionCode === 0 ? 'payg' : 'pass');
      pill.textContent = res.savingsVsNextBestHalalas > 0
        ? t.statusWinnerSavingsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{savings}', savingsBidi)
        : t.statusWinnerTieFmt.replaceAll('{winner}', winnerName);

      // Dynamic pass-count bar labels
      el('barPass3dLabel').textContent = t.barPass3dLabelFmt.replaceAll('{count}', c3Str);
      el('barPass7dLabel').textContent = t.barPass7dLabelFmt.replaceAll('{count}', c7Str);

      // 4-way visual cost bars
      const maxCost = Math.max(
        res.cost2hHalalas,
        res.cost3dHalalas,
        res.cost7dHalalas,
        res.cost30dHalalas,
        100
      );
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const barSpecs = [
        [0, 'bar2hFill', 'bar2hVal', res.cost2hHalalas],
        [1, 'barPass3dFill', 'barPass3dVal', res.cost3dHalalas],
        [2, 'barPass7dFill', 'barPass7dVal', res.cost7dHalalas],
        [3, 'barPass30dFill', 'barPass30dVal', res.cost30dHalalas]
      ];
      for (const [code, fillId, valId, amount] of barSpecs) {
        const isWin = res.cheapestOptionCode === code;
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = `${calcBarWidth(amount).toFixed(1)}%`;
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = fmtSarHalalas(amount);
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      el('ticketsOut').textContent = ticketsStr;
      el('ticketsSub').textContent = t.kpiTicketsSubFmt
        .replaceAll('{weekly}', weeklyStr)
        .replaceAll('{days}', weeklyDaysStr);

      el('dailyCostOut').textContent = fmtSarHalalas(res.effectiveDailyCostHalalas);
      el('dailyCostSub').textContent = t.kpiDailySubFmt.replaceAll('{days}', daysStr);

      el('breakEvenOut').textContent = t.kpiBreakEvenFmt.replaceAll('{be30}', be30Str);
      el('breakEvenSub').textContent = t.kpiBreakEvenSubFmt
        .replaceAll('{be3}', be3Str)
        .replaceAll('{be7}', be7Str)
        .replaceAll('{fare}', fare2hBidi);

      el('savings2hOut').textContent = fmtSarHalalas(res.savingsVs2hHalalas);
      el('savings2hSub').textContent = t.kpiSavings2hSubFmt.replaceAll('{cost2h}', cost2hBidi);

      // Tie-aware contextual insight banner (distinct copy for 2h-vs-pass ties vs pass-vs-pass ties)
      if (res.savingsVsNextBestHalalas === 0) {
        banner.dataset.tone = 'neutral';
        const tieTpl = res.cheapestOptionCode === 0 ? t.insightTieFmt : t.insightTiePassFmt;
        banner.textContent = tieTpl
          .replaceAll('{winner}', winnerName)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{cost}', bestBidi)
          .replaceAll('{tickets}', ticketsStr)
          .replaceAll('{days}', daysStr);
      } else if (res.cheapestOptionCode === 0) {
        banner.dataset.tone = 'warn';
        banner.textContent = t.insight2hWinsFmt
          .replaceAll('{tickets}', ticketsStr)
          .replaceAll('{cost2h}', cost2hBidi)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', nextCostBidi)
          .replaceAll('{savings}', savingsBidi)
          .replaceAll('{be30}', be30Str);
      } else if (res.cheapestOptionCode === 1) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insight3dWinsFmt
          .replaceAll('{count}', c3Str)
          .replaceAll('{cost3d}', cost3dBidi)
          .replaceAll('{days}', daysStr)
          .replaceAll('{savings}', savingsBidi)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', nextCostBidi);
      } else if (res.cheapestOptionCode === 2) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insight7dWinsFmt
          .replaceAll('{count}', c7Str)
          .replaceAll('{cost7d}', cost7dBidi)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', nextCostBidi)
          .replaceAll('{savings}', savingsBidi)
          .replaceAll('{days}', daysStr)
          .replaceAll('{cost30d}', cost30dBidi);
      } else {
        banner.dataset.tone = 'ok';
        const isRunnerUp2h = res.secondBestCostHalalas === res.cost2hHalalas;
        banner.textContent = (isRunnerUp2h ? t.insight30dVs2hFmt : t.insight30dWinsFmt)
          .replaceAll('{cost30d}', cost30dBidi)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', nextCostBidi)
          .replaceAll('{savings}', savingsBidi)
          .replaceAll('{vs2h}', savings2hBidi)
          .replaceAll('{tickets}', ticketsStr)
          .replaceAll('{cost2h}', cost2hBidi);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal travel schedule unless explicitly opted in.
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const isRtl = lang === 'ar';
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const nextBestName = nextBestNameForResult(res, t);
      const summary = t.summaryTemplate
        .replaceAll('{tier}', tierLabel(state.fareTier, t))
        .replaceAll('{days}', fmtInt(state.planDays, { isRtl }))
        .replaceAll('{winner}', winnerName)
        .replaceAll('{best}', fmtSarHalalas(res.bestCostHalalas, { isRtl }))
        .replaceAll('{daily}', fmtSarHalalas(res.effectiveDailyCostHalalas, { isRtl }))
        .replaceAll('{next}', nextBestName)
        .replaceAll('{savings}', fmtSarHalalas(res.savingsVsNextBestHalalas, { isRtl }))
        .replaceAll('{tickets}', fmtInt(res.totalTickets, { isRtl }))
        .replaceAll('{weekly}', fmtInt(res.weeklyTickets, { isRtl }))
        .replaceAll('{cost2h}', fmtSarHalalas(res.cost2hHalalas, { isRtl }))
        .replaceAll('{c3}', fmtInt(res.pass3dCount, { isRtl }))
        .replaceAll('{cost3d}', fmtSarHalalas(res.cost3dHalalas, { isRtl }))
        .replaceAll('{c7}', fmtInt(res.pass7dCount, { isRtl }))
        .replaceAll('{cost7d}', fmtSarHalalas(res.cost7dHalalas, { isRtl }))
        .replaceAll('{cost30d}', fmtSarHalalas(res.cost30dHalalas, { isRtl }));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.fareTierLabel }, { kind: 'text', value: tierLabel(state.fareTier, t) }, { kind: 'text', value: t.csvUnitTier }],
        [{ kind: 'text', value: t.planDaysLabel }, { kind: 'validated-number', minor: BigInt(state.planDays), digits: 0 }, { kind: 'text', value: t.csvUnitDays }],
        [{ kind: 'text', value: t.weekdayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.weekendDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.tripsPerDayLabel }, { kind: 'validated-number', minor: BigInt(state.tripsPerDay), digits: 0 }, { kind: 'text', value: t.csvUnitTicketsDay }],
        [{ kind: 'text', value: t.extraTicketsLabel }, { kind: 'validated-number', minor: BigInt(state.extraTickets), digits: 0 }, { kind: 'text', value: t.csvUnitTickets }],
        [{ kind: 'text', value: t.kpiTicketsLabel }, { kind: 'validated-number', minor: BigInt(res.totalTickets), digits: 0 }, { kind: 'text', value: t.csvUnitTickets }],
        [{ kind: 'text', value: t.optName2h }, { kind: 'validated-number', minor: BigInt(res.cost2hHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSar }],
        [{ kind: 'text', value: `${res.pass3dCount} × ${t.optName3d}` }, { kind: 'validated-number', minor: BigInt(res.cost3dHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSar }],
        [{ kind: 'text', value: `${res.pass7dCount} × ${t.optName7d}` }, { kind: 'validated-number', minor: BigInt(res.cost7dHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSar }],
        [{ kind: 'text', value: t.optName30d }, { kind: 'validated-number', minor: BigInt(res.cost30dHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSar }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'text', value: winnerName }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.csvRowLowest }, { kind: 'validated-number', minor: BigInt(res.bestCostHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSar }],
        [{ kind: 'text', value: t.csvRowSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBestHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSar }],
        [{ kind: 'text', value: t.kpiDailyLabel }, { kind: 'validated-number', minor: BigInt(res.effectiveDailyCostHalalas), digits: 2 }, { kind: 'text', value: t.csvUnitSarDay }]
      ];
    }
  });

  // Wire 1-tap EN <-> Arabic topbar toggle via #language select so workbench owns language persistence & dir="rtl"
  const langToggleBtn = el('langToggleBtn');
  const langSelect = el('language');
  if (langToggleBtn && langSelect) {
    langToggleBtn.onclick = () => {
      const nextLang = workbench.getLang() === 'ar' ? 'en' : 'ar';
      langSelect.value = nextLang;
      if (typeof langSelect.onchange === 'function') {
        langSelect.onchange();
      }
    };
  }

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = PRESET_SCENARIOS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['planDays', 'weekdayDays', 'weekendDays', 'tripsPerDay', 'extraTickets'],
        mergeKey: `preset-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = riyadhCalcMod;
}
})();

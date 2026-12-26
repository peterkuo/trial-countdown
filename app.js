'use strict';

(() => {
  const el = id => document.getElementById(id);
  const DATA_KEY = 'trial-countdown.data.v1';
  const LANG_KEY = 'trial-countdown.language';
  const CURRENCIES = new Set(['USD', 'TWD', 'EUR', 'JPY', 'GBP', 'HKD', 'SGD', 'KRW', 'CNY', 'AUD', 'CAD']);
  const CYCLES = new Set(['month', 'year', 'week', 'once']);
  const ZERO_DEC = new Set(['TWD', 'JPY', 'KRW']);
  const OFFICIAL_URL = 'https://peterkuo.github.io/trial-countdown/';

  const helpDialog = el('helpDialog');
  const editorDialog = el('editorDialog');
  const languageSelect = el('language');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');

  let toastTimer = 0;
  let undoFn = null;
  let activeTab = 'active';
  let editingId = null;
  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { langChoice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

  const currentLang = () => langChoice || detectLanguage(navigator.languages, navigator.language);
  const tr = (key, vars) => {
    const dict = messages[currentLang()] || messages.en;
    let out = dict[key] ?? messages.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', String(v));
    }
    return out;
  };

  function showToast(message, options = {}) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    undoFn = typeof options.onUndo === 'function' ? options.onUndo : null;
    toastText.textContent = String(message ?? '');
    if (toastUndo) {
      toastUndo.hidden = !undoFn;
      toastUndo.textContent = tr('undo');
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    const duration = undoFn ? 4500 : (options.durationMs ?? 2400);
    toastTimer = setTimeout(hideToast, duration);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    undoFn = null;
    if (!toast) return;
    toast.classList.remove('show');
    if (toastUndo) toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  if (toastUndo) {
    toastUndo.onclick = () => {
      const fn = undoFn;
      hideToast();
      if (fn) {
        fn();
        showToast(tr('undone'), { durationMs: 1800 });
      }
    };
  }

  window.addEventListener('error', () => {
    showToast(tr('errRuntime'), { durationMs: 4000 });
  });
  window.addEventListener('unhandledrejection', () => {
    showToast(tr('errRuntime'), { durationMs: 4000 });
  });

  function makeId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return 't_' + crypto.randomUUID().slice(0, 8);
    }
    return 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function defaultCurrency() {
    return currentLang() === 'zh-TW' ? 'TWD' : 'USD';
  }

  function makeSampleTrials(lang) {
    const today = TrialIcs.todayIso();
    const isTw = lang === 'zh-TW';
    if (isTw) {
      return [
        {
          id: 'sample_stream',
          name: '影音串流 Plus（範例）',
          endDate: TrialIcs.addDaysIso(today, 1),
          amount: 390,
          currency: 'TWD',
          cycle: 'month',
          remindDays: 2,
          cancelUrl: 'https://www.example.com/account',
          note: '退訂前先確認離線片單',
          status: 'active',
          isSample: true,
          createdAt: new Date().toISOString()
        },
        {
          id: 'sample_cloud',
          name: '雲端相簿 2TB（範例）',
          endDate: TrialIcs.addDaysIso(today, 3),
          amount: 90,
          currency: 'TWD',
          cycle: 'month',
          remindDays: 2,
          cancelUrl: 'https://www.example.com/subscriptions',
          note: '手機系統訂閱內管理',
          status: 'active',
          isSample: true,
          createdAt: new Date().toISOString()
        },
        {
          id: 'sample_ai',
          name: 'AI 筆記助手 Pro（範例）',
          endDate: TrialIcs.addDaysIso(today, 6),
          amount: 640,
          currency: 'TWD',
          cycle: 'month',
          remindDays: 2,
          cancelUrl: '',
          note: '試寫完報告再決定是否續訂',
          status: 'active',
          isSample: true,
          createdAt: new Date().toISOString()
        },
        {
          id: 'sample_design',
          name: '設計字體套件（範例）',
          endDate: TrialIcs.addDaysIso(today, 14),
          amount: 2990,
          currency: 'TWD',
          cycle: 'year',
          remindDays: 2,
          cancelUrl: 'https://www.example.com/billing',
          note: '年繳金額較高，建議設行事曆',
          status: 'active',
          isSample: true,
          createdAt: new Date().toISOString()
        }
      ];
    }
    return [
      {
        id: 'sample_stream',
        name: 'StreamFlix Plus (Sample)',
        endDate: TrialIcs.addDaysIso(today, 1),
        amount: 15.99,
        currency: 'USD',
        cycle: 'month',
        remindDays: 2,
        cancelUrl: 'https://www.example.com/account',
        note: 'Watch saved list before canceling',
        status: 'active',
        isSample: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'sample_cloud',
        name: 'Cloud Vault 2TB (Sample)',
        endDate: TrialIcs.addDaysIso(today, 3),
        amount: 9.99,
        currency: 'USD',
        cycle: 'month',
        remindDays: 2,
        cancelUrl: 'https://www.example.com/subscriptions',
        note: 'Managed inside app store subscriptions',
        status: 'active',
        isSample: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'sample_ai',
        name: 'Writer AI Pro (Sample)',
        endDate: TrialIcs.addDaysIso(today, 6),
        amount: 20,
        currency: 'USD',
        cycle: 'month',
        remindDays: 2,
        cancelUrl: '',
        note: 'Decide after testing project export',
        status: 'active',
        isSample: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'sample_design',
        name: 'TypeKit Studio (Sample)',
        endDate: TrialIcs.addDaysIso(today, 14),
        amount: 99,
        currency: 'USD',
        cycle: 'year',
        remindDays: 2,
        cancelUrl: 'https://www.example.com/billing',
        note: 'Annual renewal — export .ics reminder',
        status: 'active',
        isSample: true,
        createdAt: new Date().toISOString()
      }
    ];
  }

  function sanitizeTrial(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const name = String(raw.name ?? '').trim().slice(0, 80);
    if (!name || !TrialIcs.isValidIsoDate(raw.endDate)) return null;
    const amtNum = Number(raw.amount);
    const amount = Number.isFinite(amtNum) && amtNum >= 0 ? Math.min(amtNum, 9999999) : 0;
    const currency = CURRENCIES.has(raw.currency) ? raw.currency : 'USD';
    const cycle = CYCLES.has(raw.cycle) ? raw.cycle : 'month';
    const rd = Number(raw.remindDays);
    const remindDays = Number.isFinite(rd) ? Math.max(0, Math.min(30, Math.trunc(rd))) : 2;
    const cleanUrl = TrialIcs.safeHttpUrl(raw.cancelUrl);
    const cancelUrl = cleanUrl === null ? '' : cleanUrl.slice(0, 400);
    const note = String(raw.note ?? '').trim().slice(0, 160);
    const status = raw.status === 'canceled' ? 'canceled' : 'active';
    const id = typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(raw.id) ? raw.id : makeId();
    return {
      id,
      name,
      endDate: raw.endDate,
      amount,
      currency,
      cycle,
      remindDays,
      cancelUrl,
      note,
      status,
      isSample: Boolean(raw.isSample),
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString()
    };
  }

  let corruptRecovered = false;
  function loadState() {
    let raw = null;
    try {
      raw = localStorage.getItem(DATA_KEY);
    } catch {
      return { schemaVersion: 1, sampleSeeded: true, trials: makeSampleTrials(currentLang()) };
    }
    if (raw === null) {
      const seeded = { schemaVersion: 1, sampleSeeded: true, trials: makeSampleTrials(currentLang()) };
      try { localStorage.setItem(DATA_KEY, JSON.stringify(seeded)); } catch {}
      return seeded;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.trials)) {
        throw Error('bad shape');
      }
      const trials = parsed.trials.map(sanitizeTrial).filter(Boolean);
      return { schemaVersion: 1, sampleSeeded: Boolean(parsed.sampleSeeded), trials };
    } catch {
      corruptRecovered = true;
      return { schemaVersion: 1, sampleSeeded: true, trials: [] };
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({
        schemaVersion: 1,
        sampleSeeded: state.sampleSeeded,
        trials: state.trials
      }));
      return true;
    } catch {
      showToast(tr('errStorage'), { durationMs: 3600 });
      return false;
    }
  }

  function cloneTrials() {
    return state.trials.map(t => ({ ...t }));
  }

  function formatMoney(amount, currency) {
    const val = Number.isFinite(Number(amount)) ? Number(amount) : 0;
    const digits = ZERO_DEC.has(currency) ? 0 : 2;
    if (currency === 'TWD') {
      try {
        return 'NT$' + new Intl.NumberFormat(currentLang(), {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(Math.round(val));
      } catch {
        return 'NT$' + Math.round(val);
      }
    }
    try {
      return new Intl.NumberFormat(currentLang(), {
        style: 'currency',
        currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      }).format(val);
    } catch {
      return currency + ' ' + val.toFixed(digits);
    }
  }

  function formatAmountWithCycle(amount, currency, cycle) {
    const money = formatMoney(amount, currency);
    const suffixKey = cycle === 'year' ? 'perYear' : cycle === 'week' ? 'perWeek' : cycle === 'once' ? 'oneTime' : 'perMonth';
    return money + ' ' + tr(suffixKey);
  }

  function formatDateDisplay(iso) {
    if (!TrialIcs.isValidIsoDate(iso)) return iso;
    const [y, m, d] = iso.split('-').map(Number);
    try {
      return new Intl.DateTimeFormat(currentLang(), {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(new Date(y, m - 1, d));
    } catch {
      return iso;
    }
  }

  function svgIcon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const paths = {
      calendar: ['M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z', 'M8 2v4M16 2v4M3 10h18M12 14v5M9.5 16.5 12 19l2.5-2.5'],
      check: ['M20 6 9 17l-5-5'],
      undo: ['M3 7v6h6', 'M3 13a9 9 0 1 0 3-6.7L3 9'],
      edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
      external: ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6']
    };
    for (const d of (paths[name] || [])) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  function urgencyOf(trial, today) {
    if (trial.status === 'canceled') return 'canceled';
    const diff = TrialIcs.daysBetweenIso(today, trial.endDate);
    if (diff <= 2) return 'urgent';
    if (diff <= 6) return 'soon';
    return 'safe';
  }

  function triggerDownload(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Delay revoke so iOS Safari does not abort the download sheet.
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function icsLabels() {
    return {
      calName: tr('icsCalName'),
      icsSummary: name => tr('icsSummary', { name }),
      icsEnds: date => tr('icsEnds', { date }),
      icsAmount: amt => tr('icsAmount', { amt }),
      icsRemindNote: d => tr('icsRemindNote', { d }),
      icsClampedNotice: tr('icsClampedNotice'),
      icsCancelLink: url => tr('icsCancelLink', { url }),
      icsNote: note => tr('icsNote', { note })
    };
  }

  function exportTrialsIcs(trials, filename) {
    if (!trials.length) {
      showToast(tr('icsNone'));
      return;
    }
    const result = TrialIcs.buildTrialIcs(trials, {
      labels: icsLabels(),
      formatAmount: formatAmountWithCycle
    });
    triggerDownload(result.content, filename, 'text/calendar;charset=utf-8');
    if (result.count === 1) {
      const ev = result.events[0];
      showToast(ev.clamped
        ? tr('icsClampedToast', { date: formatDateDisplay(ev.eventDate) })
        : tr('icsExported', { date: formatDateDisplay(ev.eventDate) }));
    } else {
      showToast(tr('icsExportedAll', { n: result.count }));
    }
  }

  function render() {
    const today = TrialIcs.todayIso();
    const active = state.trials
      .filter(t => t.status === 'active')
      .sort((a, b) => a.endDate.localeCompare(b.endDate) || a.name.localeCompare(b.name));
    const canceled = state.trials
      .filter(t => t.status === 'canceled')
      .sort((a, b) => b.endDate.localeCompare(a.endDate) || a.name.localeCompare(b.name));

    el('activeCount').textContent = String(active.length);
    el('canceledCount').textContent = String(canceled.length);
    el('exportAllIcs').disabled = active.length === 0;
    el('helpExportIcs').disabled = active.length === 0;

    // Summary totals grouped by currency (never mix currencies incorrectly)
    const totals = new Map();
    for (const t of active) {
      totals.set(t.currency, (totals.get(t.currency) || 0) + (Number(t.amount) || 0));
    }
    if (active.length === 0) {
      el('summaryAmount').textContent = formatMoney(0, defaultCurrency());
      el('summaryMeta').textContent = tr('summaryZero');
      el('summaryBreakdown').hidden = true;
    } else {
      const entries = [...totals.entries()].sort((a, b) => b[1] - a[1]);
      el('summaryAmount').textContent = formatMoney(entries[0][1], entries[0][0]);
      if (entries.length > 1) {
        const rest = entries.slice(1).map(([c, v]) => formatMoney(v, c)).join(' · ');
        el('summaryBreakdown').textContent = tr('summaryMulti', { list: rest });
        el('summaryBreakdown').hidden = false;
      } else {
        el('summaryBreakdown').hidden = true;
      }
      const soonest = TrialIcs.daysBetweenIso(today, active[0].endDate);
      const countText = active.length === 1 ? tr('summaryCountOne') : tr('summaryCount', { n: active.length });
      let timing = '';
      if (soonest < 0) timing = tr('summaryOverdue', { d: Math.abs(soonest) });
      else if (soonest === 0) timing = tr('summaryToday');
      else if (soonest === 1) timing = tr('summarySoonestOne');
      else timing = tr('summarySoonest', { d: soonest });
      el('summaryMeta').textContent = countText + ' · ' + timing;
    }

    // Tabs
    const tabActive = el('tabActive');
    const tabCanceled = el('tabCanceled');
    tabActive.classList.toggle('is-active', activeTab === 'active');
    tabActive.setAttribute('aria-selected', String(activeTab === 'active'));
    tabCanceled.classList.toggle('is-active', activeTab === 'canceled');
    tabCanceled.setAttribute('aria-selected', String(activeTab === 'canceled'));

    const list = activeTab === 'active' ? active : canceled;
    const sampleBanner = el('sampleBanner');
    const hasSamples = activeTab === 'active' && list.some(t => t.isSample);
    sampleBanner.hidden = !hasSamples;
    if (hasSamples) sampleBanner.textContent = tr('sampleNote');

    const ul = el('trialList');
    ul.replaceChildren();
    const empty = el('emptyState');

    if (list.length === 0) {
      empty.hidden = false;
      el('emptyTitle').textContent = activeTab === 'active' ? tr('noActiveTitle') : tr('noCanceledTitle');
      el('emptyDesc').textContent = activeTab === 'active' ? tr('noActiveDesc') : tr('noCanceledDesc');
      el('loadSamplesEmpty').hidden = !(activeTab === 'active' && state.trials.length === 0);
      return;
    }
    empty.hidden = true;

    for (const trial of list) {
      const li = document.createElement('li');
      li.className = 'trial-card';
      li.dataset.urgency = urgencyOf(trial, today);

      const diff = TrialIcs.daysBetweenIso(today, trial.endDate);
      const badge = document.createElement('div');
      badge.className = 'countdown-box';
      const num = document.createElement('span');
      num.className = 'countdown-num';
      const unit = document.createElement('span');
      unit.className = 'countdown-unit';
      if (trial.status === 'canceled') {
        num.textContent = '✓';
        unit.textContent = tr('canceledLabel');
      } else if (diff < 0) {
        num.textContent = String(diff);
        unit.textContent = tr('overdueBy');
      } else if (diff === 0) {
        num.textContent = '0';
        unit.textContent = tr('dueToday');
      } else {
        num.textContent = String(diff);
        unit.textContent = diff === 1 ? tr('dayLeft') : tr('daysLeft');
      }
      badge.append(num, unit);

      const body = document.createElement('div');
      body.className = 'trial-body';

      const titleRow = document.createElement('div');
      titleRow.className = 'trial-title-row';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'trial-name';
      nameSpan.textContent = trial.name;
      const priceSpan = document.createElement('span');
      priceSpan.className = 'trial-price';
      priceSpan.dir = 'ltr';
      priceSpan.textContent = formatAmountWithCycle(trial.amount, trial.currency, trial.cycle);
      titleRow.append(nameSpan, priceSpan);

      const meta = document.createElement('div');
      meta.className = 'trial-meta';
      const endsSpan = document.createElement('span');
      endsSpan.textContent = tr('endsOn', { date: formatDateDisplay(trial.endDate) });
      meta.append(endsSpan);

      if (trial.status === 'active') {
        const remindIso = TrialIcs.addDaysIso(trial.endDate, -trial.remindDays);
        const remSpan = document.createElement('span');
        if (remindIso <= today) {
          remSpan.className = 'is-passed';
          remSpan.textContent = tr('remindPassed');
        } else {
          remSpan.textContent = tr('remindOn', { date: formatDateDisplay(remindIso), d: trial.remindDays });
        }
        meta.append(remSpan);
      }
      body.append(titleRow, meta);

      if (trial.note) {
        const noteP = document.createElement('p');
        noteP.className = 'trial-note';
        noteP.textContent = trial.note;
        body.append(noteP);
      }

      const actions = document.createElement('div');
      actions.className = 'trial-actions';

      if (trial.status === 'active') {
        const icsBtn = document.createElement('button');
        icsBtn.type = 'button';
        icsBtn.className = 'card-btn card-btn-ics';
        icsBtn.append(svgIcon('calendar'));
        const icsLabel = document.createElement('span');
        icsLabel.textContent = tr('exportIcs');
        icsBtn.append(icsLabel);
        icsBtn.setAttribute('aria-label', tr('exportIcs') + ' — ' + trial.name);
        icsBtn.onclick = () => {
          const slug = TrialIcs.slugifyFilename(trial.name);
          exportTrialsIcs([trial], 'cancel-' + slug + '.ics');
        };
        actions.append(icsBtn);
      }

      if (trial.cancelUrl) {
        const clean = TrialIcs.safeHttpUrl(trial.cancelUrl);
        if (clean) {
          const link = document.createElement('a');
          link.className = 'card-btn';
          link.setAttribute('href', clean);
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
          const lbl = document.createElement('span');
          lbl.textContent = tr('cancelPage');
          link.append(lbl, svgIcon('external'));
          link.setAttribute('aria-label', tr('cancelPage') + ' — ' + trial.name);
          actions.append(link);
        }
      }

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'card-btn card-btn-icon';
      const isCanceling = trial.status === 'active';
      toggleBtn.append(svgIcon(isCanceling ? 'check' : 'undo'));
      toggleBtn.title = isCanceling ? tr('markCanceled') : tr('restoreTrial');
      toggleBtn.setAttribute('aria-label', (isCanceling ? tr('markCanceled') : tr('restoreTrial')) + ' — ' + trial.name);
      toggleBtn.onclick = () => {
        const prev = cloneTrials();
        const target = state.trials.find(item => item.id === trial.id);
        if (!target) return;
        target.status = isCanceling ? 'canceled' : 'active';
        target.isSample = false;
        saveState();
        render();
        showToast(
          tr(isCanceling ? 'markedCanceled' : 'restored', { name: trial.name }),
          { onUndo: () => { state.trials = prev; saveState(); render(); } }
        );
      };
      actions.append(toggleBtn);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'card-btn card-btn-icon';
      editBtn.append(svgIcon('edit'));
      editBtn.title = tr('editTrial');
      editBtn.setAttribute('aria-label', tr('editTrial') + ' — ' + trial.name);
      editBtn.onclick = () => openEditor(trial);
      actions.append(editBtn);

      li.append(badge, body, actions);
      ul.append(li);
    }
  }

  function syncFormSelectLabels() {
    const remind = el('fieldRemindDays');
    for (const opt of remind.options) {
      const d = Number(opt.value);
      opt.textContent = d === 1 ? tr('remindOptionOne') : tr('remindOption', { d });
    }
    const cycle = el('fieldCycle');
    const map = { month: 'cycleMonth', year: 'cycleYear', week: 'cycleWeek', once: 'cycleOnce' };
    for (const opt of cycle.options) opt.textContent = tr(map[opt.value]);
  }

  function showFormError(msg) {
    const err = el('formError');
    if (!msg) {
      err.hidden = true;
      err.textContent = '';
    } else {
      err.hidden = false;
      err.textContent = msg;
    }
  }

  function openEditor(trial = null) {
    editingId = trial ? trial.id : null;
    syncFormSelectLabels();
    el('editorTitle').textContent = trial ? tr('editorEditTitle') : tr('editorAddTitle');
    el('fieldName').value = trial ? trial.name : '';
    el('fieldName').placeholder = tr('namePlaceholder');
    el('fieldEndDate').value = trial ? trial.endDate : TrialIcs.addDaysIso(TrialIcs.todayIso(), 7);
    el('fieldRemindDays').value = String(trial ? trial.remindDays : 2);
    el('fieldAmount').value = trial ? String(trial.amount) : '';
    el('fieldCurrency').value = trial ? trial.currency : defaultCurrency();
    el('fieldCycle').value = trial ? trial.cycle : 'month';
    el('fieldCancelUrl').value = trial ? trial.cancelUrl : '';
    el('fieldNote').value = trial ? trial.note : '';
    el('fieldNote').placeholder = tr('notePlaceholder');
    el('deleteTrial').hidden = !trial;
    showFormError('');
    if (!editorDialog.open) editorDialog.showModal();
    setTimeout(() => el('fieldName').focus({ preventScroll: true }), 20);
  }

  el('addTrial').onclick = () => openEditor(null);
  el('cancelEdit').onclick = () => editorDialog.close();

  el('trialForm').onsubmit = event => {
    event.preventDefault();
    const name = el('fieldName').value.trim();
    if (!name) {
      showFormError(tr('errName'));
      el('fieldName').focus();
      return;
    }
    const endDate = el('fieldEndDate').value;
    if (!TrialIcs.isValidIsoDate(endDate)) {
      showFormError(tr('errDate'));
      el('fieldEndDate').focus();
      return;
    }
    const amtRaw = el('fieldAmount').value.trim();
    const amount = amtRaw === '' ? 0 : Number(amtRaw);
    if (!Number.isFinite(amount) || amount < 0 || amount > 9999999) {
      showFormError(tr('errAmount'));
      el('fieldAmount').focus();
      return;
    }
    const cleanUrl = TrialIcs.safeHttpUrl(el('fieldCancelUrl').value);
    if (cleanUrl === null) {
      showFormError(tr('errUrl'));
      el('fieldCancelUrl').focus();
      return;
    }
    const remindDays = Number(el('fieldRemindDays').value) || 2;
    const currency = el('fieldCurrency').value;
    const cycle = el('fieldCycle').value;
    const note = el('fieldNote').value.trim().slice(0, 160);

    if (editingId) {
      const idx = state.trials.findIndex(t => t.id === editingId);
      if (idx >= 0) {
        state.trials[idx] = {
          ...state.trials[idx],
          name,
          endDate,
          amount,
          currency,
          cycle,
          remindDays,
          cancelUrl: cleanUrl,
          note,
          isSample: false
        };
      }
    } else {
      state.trials.push({
        id: makeId(),
        name,
        endDate,
        amount,
        currency,
        cycle,
        remindDays,
        cancelUrl: cleanUrl,
        note,
        status: 'active',
        isSample: false,
        createdAt: new Date().toISOString()
      });
      activeTab = 'active';
    }
    saveState();
    editorDialog.close();
    render();
    showToast(tr('saved'));
  };

  el('deleteTrial').onclick = () => {
    if (!editingId) return;
    const prev = cloneTrials();
    const target = state.trials.find(t => t.id === editingId);
    if (!target) return;
    state.trials = state.trials.filter(t => t.id !== editingId);
    saveState();
    editorDialog.close();
    render();
    showToast(tr('deleted', { name: target.name }), {
      onUndo: () => { state.trials = prev; saveState(); render(); }
    });
  };

  // Tabs & bulk export
  el('tabActive').onclick = () => { activeTab = 'active'; render(); };
  el('tabCanceled').onclick = () => { activeTab = 'canceled'; render(); };

  function handleExportAllIcs() {
    const active = state.trials
      .filter(t => t.status === 'active')
      .sort((a, b) => a.endDate.localeCompare(b.endDate));
    exportTrialsIcs(active, 'trial-countdown-reminders.ics');
  }
  el('exportAllIcs').onclick = handleExportAllIcs;
  el('helpExportIcs').onclick = handleExportAllIcs;

  // Samples
  function loadSamples() {
    const prev = cloneTrials();
    const samples = makeSampleTrials(currentLang());
    const existingIds = new Set(state.trials.map(t => t.id));
    for (const s of samples) {
      if (!existingIds.has(s.id)) state.trials.push(s);
    }
    state.sampleSeeded = true;
    activeTab = 'active';
    saveState();
    render();
    showToast(tr('samplesLoaded'), {
      onUndo: () => { state.trials = prev; saveState(); render(); }
    });
  }
  el('loadSamplesEmpty').onclick = loadSamples;
  el('loadSamplesBtn').onclick = () => {
    loadSamples();
    if (helpDialog.open) helpDialog.close();
  };

  // JSON Backup & Restore
  el('exportJson').onclick = () => {
    const payload = JSON.stringify({
      app: 'trial-countdown',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      trials: state.trials
    }, null, 2);
    const filename = 'trial-countdown-backup-' + TrialIcs.todayIso() + '.json';
    triggerDownload(payload, filename, 'application/json;charset=utf-8');
    showToast(tr('jsonExported'));
  };

  el('importJsonBtn').onclick = () => el('importJsonFile').click();
  el('importJsonFile').onchange = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.trials) ? parsed.trials : null);
      if (!list) throw Error('invalid');
      const incoming = list.map(sanitizeTrial).filter(Boolean);
      if (list.length > 0 && incoming.length === 0) throw Error('invalid');
      const prev = cloneTrials();
      const byId = new Map(state.trials.map(t => [t.id, t]));
      for (const item of incoming) byId.set(item.id, item);
      state.trials = [...byId.values()];
      state.sampleSeeded = true;
      saveState();
      render();
      showToast(tr('jsonImported', { n: incoming.length }), {
        onUndo: () => { state.trials = prev; saveState(); render(); }
      });
    } catch {
      showToast(tr('jsonInvalid'), { durationMs: 3600 });
    }
  };

  // Clear all (two-step inline confirmation + Undo)
  el('clearAllBtn').onclick = () => {
    el('confirmClearRow').hidden = false;
  };
  el('confirmClearNo').onclick = () => {
    el('confirmClearRow').hidden = true;
  };
  el('confirmClearYes').onclick = () => {
    const prev = cloneTrials();
    el('confirmClearRow').hidden = true;
    state.trials = [];
    state.sampleSeeded = true;
    saveState();
    render();
    showToast(tr('cleared'), {
      onUndo: () => { state.trials = prev; saveState(); render(); }
    });
  };

  // Share (R053 — placed inside Help top row for personal utility)
  el('shareApp').onclick = async () => {
    const shareUrl = location.protocol === 'file:' ? OFFICIAL_URL : (location.origin === 'https://peterkuo.github.io' ? OFFICIAL_URL : location.href.split('#')[0].split('?')[0]);
    const data = { title: tr('shareTitle'), text: tr('shareText'), url: shareUrl };
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const copyText = tr('shareText') + ' ' + shareUrl;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(copyText);
        showToast(tr('shareCopied'));
        return;
      } catch {}
    }
    showToast(tr('shareFallback', { url: shareUrl }), { durationMs: 4200 });
  };

  // Help dialog & language selector
  languageSelect.add(new Option('', 'auto'));
  for (const [code, dict] of Object.entries(messages)) {
    languageSelect.add(new Option(dict.name, code));
  }

  function translate() {
    const code = currentLang();
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    document.title = t.appTitle;
    languageSelect.options[0].textContent = t.auto;
    languageSelect.value = langChoice || 'auto';
    el('language').setAttribute('aria-label', t.language);
    el('help').setAttribute('aria-label', t.help);
    el('close').setAttribute('aria-label', t.close);
    el('closeEditor').setAttribute('aria-label', t.close);
    el('releaseTag').textContent = RELEASE;
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key] !== undefined) node.textContent = t[key];
    }
    const fb = el('feedback');
    if (fb) {
      const params = new URLSearchParams({ app: 'trial-countdown', v: RELEASE, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    syncFormSelectLabels();
    render();
  }

  languageSelect.onchange = () => {
    langChoice = matchLanguage(languageSelect.value);
    try {
      if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };

  window.addEventListener('languagechange', () => {
    if (!langChoice) translate();
  });

  el('help').onclick = () => {
    el('confirmClearRow').hidden = true;
    if (!helpDialog.open) helpDialog.showModal();
  };

  document.addEventListener('keydown', event => {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag)) return;
      if (!editorDialog.open && !helpDialog.open) {
        event.preventDefault();
        el('confirmClearRow').hidden = true;
        helpDialog.showModal();
      }
    }
  });

  translate();
  if (corruptRecovered) {
    setTimeout(() => showToast(tr('errCorrupt'), { durationMs: 4000 }), 120);
  }
})();

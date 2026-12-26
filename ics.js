'use strict';

// Calendar math and RFC 5545 .ics export helpers (local-calendar-day accurate, zero dependencies).
const TrialIcs = (() => {
  const DAY_MS = 86400000;
  const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function todayIso(now = new Date()) {
    return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  }

  function isValidIsoDate(iso) {
    if (typeof iso !== 'string') return false;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return false;
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  }

  function parseUtcMidnight(iso) {
    if (!isValidIsoDate(iso)) return null;
    const [y, mo, d] = iso.split('-').map(Number);
    return Date.UTC(y, mo - 1, d);
  }

  function formatUtcIso(ms) {
    const dt = new Date(ms);
    return dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate());
  }

  function addDaysIso(iso, delta) {
    const base = parseUtcMidnight(iso);
    if (base === null) return '';
    return formatUtcIso(base + Math.trunc(delta) * DAY_MS);
  }

  function daysBetweenIso(fromIso, toIso) {
    const a = parseUtcMidnight(fromIso);
    const b = parseUtcMidnight(toIso);
    if (a === null || b === null) return 0;
    return Math.round((b - a) / DAY_MS);
  }

  function toCompactDate(iso) {
    return iso.replaceAll('-', '');
  }

  function formatDtStamp(now = new Date()) {
    return now.getUTCFullYear() +
      pad2(now.getUTCMonth() + 1) +
      pad2(now.getUTCDate()) + 'T' +
      pad2(now.getUTCHours()) +
      pad2(now.getUTCMinutes()) +
      pad2(now.getUTCSeconds()) + 'Z';
  }

  // Allow only http(s) URLs. Empty returns ''. Invalid/unsafe schemes return null.
  function safeHttpUrl(raw) {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return '';
    let candidate = trimmed;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
      if (/^[^\s/]+\.[^\s]+/.test(candidate)) candidate = 'https://' + candidate;
      else return null;
    }
    try {
      const u = new URL(candidate);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
      return u.href;
    } catch {
      return null;
    }
  }

  function escapeIcsText(value) {
    return String(value ?? '')
      .replaceAll('\\', '\\\\')
      .replaceAll('\r\n', '\\n')
      .replaceAll('\r', '\\n')
      .replaceAll('\n', '\\n')
      .replaceAll(';', '\\;')
      .replaceAll(',', '\\,');
  }

  function utf8ByteLength(ch) {
    if (encoder) return encoder.encode(ch).length;
    const cp = ch.codePointAt(0);
    if (cp <= 0x7f) return 1;
    if (cp <= 0x7ff) return 2;
    if (cp <= 0xffff) return 3;
    return 4;
  }

  // RFC 5545 section 3.1: fold lines at <= 75 UTF-8 octets without breaking code points.
  function foldIcsLine(line) {
    const chars = Array.from(line);
    const out = [];
    let current = '';
    let bytes = 0;
    let maxBytes = 75;
    for (const ch of chars) {
      const len = utf8ByteLength(ch);
      if (bytes + len > maxBytes && current.length > 0) {
        out.push(current);
        current = ' ' + ch;
        bytes = 1 + len;
      } else {
        current += ch;
        bytes += len;
      }
    }
    if (current.length > 0 || out.length === 0) out.push(current);
    return out.join('\r\n');
  }

  function slugifyFilename(name) {
    const cleaned = String(name ?? '')
      .trim()
      .replace(/[^a-zA-Z0-9\u4e00-\u9fff-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
    return cleaned || 'trial';
  }

  function buildEventLines(trial, options) {
    const { today, stamp, labels } = options;
    const remindDays = Number.isFinite(Number(trial.remindDays)) ? Math.max(0, Math.min(30, Math.trunc(Number(trial.remindDays)))) : 2;
    const rawReminderDate = addDaysIso(trial.endDate, -remindDays);
    const eventDate = rawReminderDate < today ? today : rawReminderDate;
    const endExclusive = addDaysIso(eventDate, 1);

    const amountText = options.formatAmount ? options.formatAmount(trial.amount, trial.currency, trial.cycle) : (trial.currency + ' ' + Number(trial.amount || 0).toFixed(2));
    const summary = labels.icsSummary(trial.name);
    const descParts = [
      labels.icsEnds(trial.endDate),
      labels.icsAmount(amountText),
      labels.icsRemindNote(remindDays)
    ];
    if (rawReminderDate < today) descParts.push(labels.icsClampedNotice);
    const cleanUrl = safeHttpUrl(trial.cancelUrl);
    if (cleanUrl) descParts.push(labels.icsCancelLink(cleanUrl));
    if (trial.note && String(trial.note).trim()) descParts.push(labels.icsNote(String(trial.note).trim()));

    const uidSafe = String(trial.id || 'item').replace(/[^a-zA-Z0-9_-]/g, '');
    const lines = [
      'BEGIN:VEVENT',
      'UID:trial-' + uidSafe + '-' + toCompactDate(trial.endDate) + '@trial-countdown.local',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + toCompactDate(eventDate),
      'DTEND;VALUE=DATE:' + toCompactDate(endExclusive),
      'SUMMARY:' + escapeIcsText(summary),
      'DESCRIPTION:' + escapeIcsText(descParts.join('\n')),
      'STATUS:CONFIRMED',
      'TRANSP:TRANSPARENT'
    ];
    if (cleanUrl) lines.push('URL:' + cleanUrl);
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:PT9H',
      'DESCRIPTION:' + escapeIcsText(summary),
      'END:VALARM',
      'END:VEVENT'
    );
    return { lines, eventDate, clamped: rawReminderDate < today };
  }

  function buildTrialIcs(trials, options = {}) {
    const today = isValidIsoDate(options.today) ? options.today : todayIso();
    const stamp = options.stamp || formatDtStamp();
    const labels = options.labels || {
      calName: 'Trial Countdown',
      icsSummary: name => 'Cancel free trial: ' + name,
      icsEnds: date => 'Trial ends / bills on: ' + date,
      icsAmount: amt => 'Renewal price: ' + amt,
      icsRemindNote: d => 'Scheduled ' + d + ' day(s) before renewal.',
      icsClampedNotice: 'Reminder date had already passed, so this event was moved to today.',
      icsCancelLink: url => 'Cancel page: ' + url,
      icsNote: note => 'Note: ' + note
    };

    const validTrials = (Array.isArray(trials) ? trials : []).filter(t => t && t.name && isValidIsoDate(t.endDate));
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TaiOne//Trial Countdown//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:' + escapeIcsText(labels.calName)
    ];

    const meta = [];
    for (const trial of validTrials) {
      const built = buildEventLines(trial, { today, stamp, labels, formatAmount: options.formatAmount });
      lines.push(...built.lines);
      meta.push({ id: trial.id, eventDate: built.eventDate, clamped: built.clamped });
    }
    lines.push('END:VCALENDAR');
    return {
      content: lines.map(foldIcsLine).join('\r\n') + '\r\n',
      count: validTrials.length,
      events: meta
    };
  }

  return {
    todayIso,
    isValidIsoDate,
    addDaysIso,
    daysBetweenIso,
    safeHttpUrl,
    escapeIcsText,
    foldIcsLine,
    slugifyFilename,
    buildTrialIcs
  };
})();

if (typeof module !== 'undefined') module.exports = TrialIcs;

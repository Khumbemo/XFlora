// Sowing and first-cut reminders worked out from the planting plan,
// plus phone notifications and a calendar (.ics) export.
import { saveFile } from './native.js';
import { byId } from '../data/flowers.js';
import { THREATS } from '../data/threats.js';
import { addDays, toISODate, parseDate } from './recommend.js';

const DAY = 86400000;
export const parseISO = parseDate;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Every open reminder up to `horizon` days ahead (overdue ones included), soonest first.
export function reminders(plan, today = new Date(), horizon = 14) {
  const t0 = startOfDay(today);
  const out = [];
  for (const p of plan) {
    const f = byId[p.flowerId];
    if (!f || !p.plantDate) continue;
    let kind, date;
    if (p.status === 'planned') { kind = 'sow'; date = parseISO(p.plantDate); }
    else if (p.status === 'sown' || p.status === 'growing') { kind = 'cut'; date = addDays(parseISO(p.plantDate), f.daysToBloom); }
    else continue;
    const days = Math.round((startOfDay(date) - t0) / DAY);
    if (days > horizon) continue;
    out.push({ key: `${p.id}:${kind}:${toISODate(date)}`, kind, planting: p, flower: f, date, days });
  }
  // Pest and disease checks logged on plantings that are still in the ground.
  for (const p of plan) {
    const f = byId[p.flowerId];
    if (!f || p.status === 'done') continue;
    for (const x of p.problems || []) {
      if (x.resolved || !x.checkOn) continue;
      const date = parseISO(x.checkOn);
      const days = Math.round((startOfDay(date) - t0) / DAY);
      if (days > horizon) continue;
      const threat = THREATS.find((y) => y.id === x.threatId);
      out.push({ key: `${p.id}:check:${x.id}:${x.checkOn}`, kind: 'check', planting: p, flower: f, problem: x, threat, date, days });
    }
  }
  return out.sort((a, b) => a.date - b.date);
}

// Notification / calendar title for one reminder.
export function reminderTitle(r, t) {
  if (r.kind === 'check') return t('notify.check', { problem: r.threat?.name || '', name: r.flower.name });
  return t(r.kind === 'sow' ? 'notify.sow' : 'notify.cut', { name: r.flower.name });
}

export const notifySupported = () => typeof window !== 'undefined' && 'Notification' in window;

export async function askNotifyPermission() {
  if (!notifySupported()) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

const SENT_KEY = 'xflora:notified';

// Show one notification per reminder that is due today or overdue, once.
export async function notifyDue(plan, t) {
  if (!notifySupported() || Notification.permission !== 'granted') return;
  let sent;
  try { sent = new Set(JSON.parse(localStorage.getItem(SENT_KEY)) || []); } catch { sent = new Set(); }
  const due = reminders(plan, new Date(), 0).filter((r) => !sent.has(r.key));
  if (!due.length) return;
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
  for (const r of due) {
    const title = reminderTitle(r, t);
    const opts = { body: r.planting.bed || r.flower.tip, icon: '/icon.svg', badge: '/icon.svg', tag: r.key };
    try {
      if (reg) await reg.showNotification(title, opts);
      else new Notification(title, opts);
      sent.add(r.key);
    } catch { /* some mobile browsers only allow notifications from a service worker */ }
  }
  localStorage.setItem(SENT_KEY, JSON.stringify([...sent].slice(-300)));
}

// All upcoming reminders as an .ics calendar file with an 8 am alert on the day.
export function remindersICS(plan, t) {
  const items = reminders(plan, new Date(), 400).filter((r) => r.days >= 0);
  const esc = (s) => String(s).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const ymd = (d) => toISODate(d).replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//XFlora//Reminders//EN', 'CALSCALE:GREGORIAN'];
  for (const r of items) {
    const title = reminderTitle(r, t) + (r.planting.bed ? ` · ${r.planting.bed}` : '');
    lines.push('BEGIN:VEVENT', `UID:${r.key}@xflora`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(r.date)}`, `DTEND;VALUE=DATE:${ymd(addDays(r.date, 1))}`,
      `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(r.flower.tip)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:PT8H', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return { count: items.length, text: lines.join('\r\n') };
}

export function downloadICS(plan, t) {
  const { count, text } = remindersICS(plan, t);
  if (!count) return 0;
  saveFile('xflora-reminders.ics', 'text/calendar', text);
  return count;
}

// Calendar file (.ics, RFC 5545) reader, merger and CSV exporter. Plain TypeScript, no DOM.
export type DT = { y: number; mo: number; d: number; h: number; mi: number; s: number; utc: boolean; date: boolean; tzid: string };
export type Ev = {
  uid: string; recur: string; summary: string; location: string; description: string; rrule: string;
  start: DT | null; end: DT | null; duration: string; raw: string[]; source: string;
};
export type Cal = { events: Ev[]; zones: Record<string, string[]>; name: string };

export const unfold = (t: string) => t.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '');

export function unescapeText(s: string): string {
  return s.replace(/\\([nN,;\\])/g, (_m, c) => (c === 'n' || c === 'N' ? '\n' : c));
}
export const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Split "NAME;P=1;P2=\"a:b\":value" into name, params and value (colons inside quotes are not separators). */
export function parseLine(line: string): { name: string; params: Record<string, string>; value: string } | null {
  let q = false, colon = -1;
  for (let i = 0; i < line.length; i++) { const c = line[i]; if (c === '"') q = !q; else if (c === ':' && !q) { colon = i; break; } }
  if (colon < 0) return null;
  const head = line.slice(0, colon), value = line.slice(colon + 1);
  const parts: string[] = []; let cur = ''; q = false;
  for (const c of head) { if (c === '"') q = !q; if (c === ';' && !q) { parts.push(cur); cur = ''; } else cur += c; }
  parts.push(cur);
  const params: Record<string, string> = {};
  for (const p of parts.slice(1)) { const e = p.indexOf('='); if (e > 0) params[p.slice(0, e).toUpperCase()] = p.slice(e + 1).replace(/^"|"$/g, ''); }
  return { name: parts[0].toUpperCase(), params, value };
}

export function parseDT(value: string, params: Record<string, string>): DT | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(value.trim());
  if (!m) return null;
  const date = m[4] === undefined || params['VALUE'] === 'DATE';
  return { y: +m[1], mo: +m[2], d: +m[3], h: +(m[4] || 0), mi: +(m[5] || 0), s: +(m[6] || 0), utc: m[7] === 'Z', date, tzid: params['TZID'] || '' };
}

export function parseIcs(text: string, source = ''): Cal {
  const lines = unfold(text).split('\n');
  const events: Ev[] = [], zones: Record<string, string[]> = {};
  let name = '', cur: string[] | null = null, kind = '', depth = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    const u = line.toUpperCase();
    if (!cur) {
      if (u === 'BEGIN:VEVENT' || u === 'BEGIN:VTIMEZONE') { cur = [line]; kind = u.slice(6); depth = 0; }
      else { const p = parseLine(line); if (p && (p.name === 'X-WR-CALNAME') && !name) name = unescapeText(p.value); }
      continue;
    }
    cur.push(line);
    if (u.startsWith('BEGIN:')) depth++;
    else if (u.startsWith('END:')) {
      if (depth > 0) depth--;
      else if (u === 'END:' + kind) {
        if (kind === 'VEVENT') events.push(buildEvent(cur, source));
        else { const id = cur.map(parseLine).find((p) => p && p.name === 'TZID'); if (id) zones[id.value] = cur; }
        cur = null;
      }
    }
  }
  return { events, zones, name };
}

function buildEvent(raw: string[], source: string): Ev {
  const e: Ev = { uid: '', recur: '', summary: '', location: '', description: '', rrule: '', start: null, end: null, duration: '', raw, source };
  let depth = 0;
  for (const line of raw.slice(1, -1)) {
    const u = line.toUpperCase();
    if (u.startsWith('BEGIN:')) { depth++; continue; }
    if (u.startsWith('END:')) { depth--; continue; }
    if (depth) continue;
    const p = parseLine(line); if (!p) continue;
    switch (p.name) {
      case 'UID': e.uid = p.value.trim(); break;
      case 'RECURRENCE-ID': e.recur = p.value.trim(); break;
      case 'SUMMARY': e.summary = unescapeText(p.value); break;
      case 'LOCATION': e.location = unescapeText(p.value); break;
      case 'DESCRIPTION': e.description = unescapeText(p.value); break;
      case 'RRULE': e.rrule = p.value; break;
      case 'DTSTART': e.start = parseDT(p.value, p.params); break;
      case 'DTEND': e.end = parseDT(p.value, p.params); break;
      case 'DURATION': e.duration = p.value.trim(); break;
    }
  }
  return e;
}

// ---- time zones (uses the browser's own time zone data) ----
const dtfCache: Record<string, Intl.DateTimeFormat> = {};
function dtf(zone: string) {
  return (dtfCache[zone] ||= new Intl.DateTimeFormat('en-CA', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
}
export function validZone(z: string): boolean { try { dtf(z); return true; } catch { return false; } }
function wallOf(t: number, zone: string): number {
  const p: Record<string, number> = {};
  for (const x of dtf(zone).formatToParts(new Date(t))) if (x.type !== 'literal') p[x.type] = +x.value;
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}
export function wallToInstant(y: number, mo: number, d: number, h: number, mi: number, s: number, zone: string): number {
  const wall = Date.UTC(y, mo - 1, d, h, mi, s);
  let t = wall;
  for (let i = 0; i < 3; i++) t = wall - (wallOf(t, zone) - Math.floor(t / 1000) * 1000);
  return t;
}

export type Resolved = { ms: number; kind: 'instant' | 'floating' | 'date'; note: string };
export function resolve(dt: DT): Resolved {
  const wall = Date.UTC(dt.y, dt.mo - 1, dt.d, dt.h, dt.mi, dt.s);
  if (dt.date) return { ms: wall, kind: 'date', note: '' };
  if (dt.utc) return { ms: wall, kind: 'instant', note: '' };
  if (dt.tzid) {
    if (validZone(dt.tzid)) return { ms: wallToInstant(dt.y, dt.mo, dt.d, dt.h, dt.mi, dt.s, dt.tzid), kind: 'instant', note: '' };
    return { ms: wall, kind: 'floating', note: `unknown zone ${dt.tzid}, shown as written` };
  }
  return { ms: wall, kind: 'floating', note: 'no time zone, shown as written' };
}

const p2 = (n: number) => String(n).padStart(2, '0');
export function show(r: Resolved, zone: string, endOfDate = false): string {
  if (r.kind === 'date') { const d = new Date(r.ms - (endOfDate ? 86400000 : 0)); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`; }
  const d = new Date(r.kind === 'floating' ? r.ms : wallOf(r.ms, zone));
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
}

function parseDuration(s: string): number | null {
  const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(s);
  if (!m) return null;
  const v = ((+(m[2] || 0)) * 7 + (+(m[3] || 0))) * 86400 + (+(m[4] || 0)) * 3600 + (+(m[5] || 0)) * 60 + (+(m[6] || 0));
  return (m[1] === '-' ? -v : v) * 1000;
}

export type Row = { title: string; start: string; end: string; allDay: boolean; location: string; repeats: string; note: string; uid: string; description: string; source: string; sort: number };
export function row(e: Ev, zone: string): Row {
  let start = '', end = '', note = '', sort = 0, allDay = false;
  if (e.start) {
    const r = resolve(e.start); note = r.note; allDay = r.kind === 'date'; sort = r.kind === 'floating' || allDay ? r.ms : r.ms;
    start = show(r, zone);
    if (e.end) { const re = resolve(e.end); end = show(re, zone, re.kind === 'date'); }
    else if (e.duration) { const du = parseDuration(e.duration); if (du !== null) end = show({ ...r, ms: r.ms + du }, zone, r.kind === 'date'); }
    else end = allDay ? start : '';
  }
  return { title: e.summary || '(no title)', start, end, allDay, location: e.location, repeats: e.rrule ? rruleWords(e.rrule) : '', note, uid: e.uid, description: e.description, source: e.source, sort };
}

// ---- repeat rules in words ----
const DAYS: Record<string, string> = { MO: 'Monday', TU: 'Tuesday', WE: 'Wednesday', TH: 'Thursday', FR: 'Friday', SA: 'Saturday', SU: 'Sunday' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ord = (n: number) => (n === -1 ? 'last' : n < 0 ? `${ord(-n)} from last` : n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'));
const list = (a: string[]) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
export function rruleWords(rule: string): string {
  const r: Record<string, string> = {};
  for (const part of rule.split(';')) { const [k, v] = part.split('='); if (k && v) r[k.toUpperCase()] = v; }
  const unit: Record<string, string> = { SECONDLY: 'second', MINUTELY: 'minute', HOURLY: 'hour', DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' };
  const u = unit[r.FREQ]; if (!u) return rule;
  const n = parseInt(r.INTERVAL || '1', 10) || 1;
  let s = n === 1 ? `Every ${u}` : `Every ${n} ${u}s`;
  if (r.BYDAY) {
    const d = r.BYDAY.split(',').map((x) => { const m = /^([+-]?\d+)?([A-Z]{2})$/.exec(x); return m ? (m[1] ? `the ${ord(parseInt(m[1], 10))} ${DAYS[m[2]] || m[2]}` : DAYS[m[2]] || m[2]) : x; });
    s += ' on ' + list(d);
  }
  if (r.BYMONTH) s += ' in ' + list(r.BYMONTH.split(',').map((x) => MONTHS[+x - 1] || x));
  if (r.BYMONTHDAY) s += ' on day ' + list(r.BYMONTHDAY.split(','));
  if (r.COUNT) s += `, ${r.COUNT} time${r.COUNT === '1' ? '' : 's'}`;
  if (r.UNTIL) { const d = parseDT(r.UNTIL, {}); if (d) s += `, until ${d.y}-${p2(d.mo)}-${p2(d.d)}`; }
  return s;
}

// ---- merge and export ----
export function fold(line: string): string {
  const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
  const out: string[] = []; let cur = '', len = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length, max = out.length ? 74 : 75;
    if (len + b > max) { out.push(cur); cur = ''; len = 0; }
    cur += ch; len += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

/** Merge calendars into one file. Events with the same UID (and RECURRENCE-ID) are kept once, first file wins. */
export function mergeIcs(cals: Cal[]): { text: string; kept: number; dropped: number } {
  const seen = new Set<string>(), keep: Ev[] = []; let dropped = 0;
  const zones: Record<string, string[]> = {};
  for (const c of cals) {
    for (const [k, v] of Object.entries(c.zones)) if (!zones[k]) zones[k] = v;
    for (const e of c.events) { const key = e.uid ? e.uid + '|' + e.recur : ''; if (key && seen.has(key)) { dropped++; continue; } if (key) seen.add(key); keep.push(e); }
  }
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Calendar file viewer//EN', 'CALSCALE:GREGORIAN'];
  for (const z of Object.values(zones)) lines.push(...z);
  for (const e of keep) lines.push(...e.raw);
  lines.push('END:VCALENDAR');
  return { text: lines.map(fold).join('\r\n') + '\r\n', kept: keep.length, dropped };
}

const csvCell = (s: string) => (/[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
export function toCsv(rows: Row[]): string {
  const head = ['Subject', 'Start', 'End', 'All day', 'Location', 'Repeats', 'Description', 'UID'];
  return [head, ...rows.map((r) => [r.title, r.start, r.end, r.allDay ? 'TRUE' : 'FALSE', r.location, r.repeats, r.description, r.uid])].map((a) => a.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

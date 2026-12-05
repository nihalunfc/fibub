// 5-field cron: parse, explain in English, and list the next run times. Standard (Vixie) cron rules.
export type Field = { vals: number[]; star: boolean; text: string };
export type Cron = { min: Field; hour: Field; dom: Field; mon: Field; dow: Field; special?: string };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SPECIAL: Record<string, string> = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' };
export class CronError extends Error {}
function field(src: string, lo: number, hi: number, names: string[] | null, label: string, dow = false): Field {
  const set = new Set<number>();
  const num = (s: string): number => {
    let n: number;
    if (/^\d+$/.test(s)) n = Number(s);
    else if (names && names.indexOf(s.toLowerCase()) >= 0) n = names.indexOf(s.toLowerCase()) + (label === 'month' ? 1 : 0);
    else throw new CronError(`"${s}" is not a valid ${label} value`);
    if (dow && n === 7) n = 0;
    if (n < lo || n > (dow ? 7 : hi)) throw new CronError(`${label} must be between ${lo} and ${hi}, but ${s} was given`);
    return n;
  };
  for (const part of src.split(',')) {
    if (part === '') throw new CronError(`The ${label} field has an empty item (check the commas)`);
    const [range, stepS, extra] = part.split('/');
    if (extra !== undefined) throw new CronError(`"${part}" has two slashes`);
    let step = 1;
    if (stepS !== undefined) { if (!/^\d+$/.test(stepS) || Number(stepS) < 1) throw new CronError(`The step after "/" in the ${label} field must be a whole number of 1 or more`); step = Number(stepS); }
    let a: number, b: number;
    if (range === '*') { a = lo; b = hi; }
    else if (range.includes('-')) { const [x, y] = range.split('-'); a = num(x); b = num(y); if (dow && y === '7') b = 7; if (a > b && !(dow && b === 0)) throw new CronError(`The range ${range} in the ${label} field runs backwards`); if (dow && b === 0) b = 7; }
    else { a = num(range); b = stepS !== undefined ? hi : a; }
    for (let v = a; v <= b; v += step) set.add(dow && v === 7 ? 0 : v);
  }
  const vals = [...set].sort((x, y) => x - y);
  return { vals, star: src === '*' || src === '*/1' || vals.length === hi - lo + 1, text: src };
}
export function parseCron(line: string): Cron {
  let s = line.trim().replace(/\s+/g, ' ');
  if (!s) throw new CronError('Type or paste a cron line, like */15 * * * *');
  let special: string | undefined;
  if (s.startsWith('@')) {
    if (s === '@reboot') throw new CronError('@reboot runs once when the machine starts, so it has no run times to list');
    const m = SPECIAL[s.toLowerCase()]; if (!m) throw new CronError(`${s.split(' ')[0]} is not a known shortcut. Use @hourly, @daily, @weekly, @monthly or @yearly`); special = s.toLowerCase(); s = m;
  }
  const f = s.split(' ');
  if (f.length === 6 || f.length === 7) throw new CronError(`This has ${f.length} fields. Standard cron has 5 (minute hour day-of-month month day-of-week). Some systems add seconds or a year; remove them here`);
  if (f.length !== 5) throw new CronError(`A cron line needs 5 fields separated by spaces, but this has ${f.length}`);
  return { min: field(f[0], 0, 59, null, 'minute'), hour: field(f[1], 0, 23, null, 'hour'), dom: field(f[2], 1, 31, null, 'day-of-month'), mon: field(f[3], 1, 12, MONTHS, 'month'), dow: field(f[4], 0, 6, DAYS, 'day-of-week', true), special };
}
const two = (n: number) => String(n).padStart(2, '0');
const time12 = (h: number, m: number) => `${h % 12 === 0 ? 12 : h % 12}:${two(m)} ${h < 12 ? 'AM' : 'PM'}`;
const list = (a: string[]) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
const ord = (n: number) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
function stepOf(f: Field, lo: number, hi: number): number | null {
  if (!f.text.includes('/') || f.text.includes(',')) return null;
  const [r, s] = f.text.split('/'); if (r !== '*' && !/^\d+$/.test(r)) return null;
  return Number(s);
}
export function explain(c: Cron): string {
  const { min, hour, dom, mon, dow } = c;
  let when: string;
  const ms = stepOf(min, 0, 59), hs = stepOf(hour, 0, 23);
  if (min.star && hour.star) when = 'Every minute';
  else if (ms && hour.star && min.text.startsWith('*')) when = `Every ${ms} minutes`;
  else if (ms && hour.star) when = `Every ${ms} minutes, starting at minute ${min.text.split('/')[0]}`;
  else if (ms && min.text.startsWith('*') && /^\d+-\d+$/.test(hour.text)) { const [a, b] = hour.text.split('-').map(Number); when = `Every ${ms} minutes, between ${time12(a, 0)} and ${time12(b, 59)}`; }
  else if (min.vals.length === 1 && hour.star) when = min.vals[0] === 0 ? 'At the start of every hour' : `At ${min.vals[0]} minute${min.vals[0] === 1 ? '' : 's'} past every hour`;
  else if (min.vals.length === 1 && hs && hour.text.startsWith('*')) when = `At minute ${min.vals[0]}, every ${hs} hours`;
  else if (min.vals.length === 1 && hour.vals.length >= 1 && hour.vals.length <= 6) when = 'At ' + list(hour.vals.map((h) => time12(h, min.vals[0])));
  else if (min.vals.length === 1) when = `At minute ${min.vals[0]} of hours ${list(hour.vals.map(String))}`;
  else if (hour.vals.length === 1) when = `At ${list(min.vals.map(String))} minutes past ${time12(hour.vals[0], 0).replace(':00', '')}`;
  else when = `At minutes ${list(min.vals.map(String))} of ${hour.star ? 'every hour' : 'hours ' + list(hour.vals.map(String))}`;
  const parts: string[] = [];
  const domTxt = !dom.star ? `on the ${list(dom.vals.map(ord))} of the month` : '';
  const dowTxt = !dow.star ? `on ${dow.vals.length === 5 && dow.vals.join('') === '12345' ? 'weekdays (Monday to Friday)' : dow.vals.length === 2 && dow.vals.join('') === '06' ? 'weekends (Saturday and Sunday)' : list(dow.vals.map((d) => DAY_NAMES[d]))}` : '';
  if (domTxt && dowTxt) parts.push(`${domTxt} or ${dowTxt.replace(/^on /, '')} (cron runs when either day matches)`);
  else if (domTxt) parts.push(domTxt); else if (dowTxt) parts.push(dowTxt);
  if (!mon.star) parts.push('in ' + list(mon.vals.map((m) => MONTH_NAMES[m - 1])));
  if (!parts.length && !(min.star && hour.star) && !(ms && hour.star) && !(min.vals.length === 1 && hour.star)) parts.push('every day');
  return [when, ...parts].join(', ') + '.';
}
// Next runs in the visitor's own time zone (local time of the machine).
export function nextRuns(c: Cron, from: Date, n = 10): Date[] {
  const out: Date[] = [];
  const d = new Date(from.getTime()); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
  const domSet = new Set(c.dom.vals), dowSet = new Set(c.dow.vals), monSet = new Set(c.mon.vals);
  const limit = from.getTime() + 9 * 366 * 864e5; // 29 Feb can be 8 years away
  while (out.length < n && d.getTime() < limit) {
    if (!monSet.has(d.getMonth() + 1)) { d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0, 0, 0); continue; }
    const dm = domSet.has(d.getDate()), dw = dowSet.has(d.getDay());
    const dayOk = c.dom.star && c.dow.star ? true : c.dom.star ? dw : c.dow.star ? dm : dm || dw;
    if (!dayOk) { d.setDate(d.getDate() + 1); d.setHours(0, 0, 0, 0); continue; }
    if (!c.hour.vals.includes(d.getHours())) { d.setHours(d.getHours() + 1, 0, 0, 0); continue; }
    if (!c.min.vals.includes(d.getMinutes())) { d.setMinutes(d.getMinutes() + 1, 0, 0); continue; }
    out.push(new Date(d.getTime())); d.setMinutes(d.getMinutes() + 1);
  }
  return out;
}

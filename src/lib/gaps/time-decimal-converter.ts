// Hours converter (#T1422): hours:minutes and decimal hours, sums, spans over midnight, and ETA.
// Reads "8:45", "8h 45m", "8 45", "1:05:30" (seconds ignored but counted), "0:30", "45m", or decimal "8.75".
export function parseDuration(s: string): number { // minutes, NaN if unreadable
  const t = s.trim().toLowerCase();
  if (!t) return NaN;
  let m = /^(-?)(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(t);
  if (m) { if (+m[3] > 59 || (m[4] && +m[4] > 59)) return NaN; return (m[1] ? -1 : 1) * (+m[2] * 60 + +m[3] + (m[4] ? +m[4] / 60 : 0)); }
  m = /^(-?)(\d+(?:\.\d+)?)\s*h(?:ours?|rs?)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in(?:ute)?s?)?)?$/.exec(t);
  if (m) return (m[1] ? -1 : 1) * (+m[2] * 60 + (m[3] ? +m[3] : 0));
  m = /^(-?)(\d+(?:\.\d+)?)\s*m(?:in(?:ute)?s?)?$/.exec(t);
  if (m) return (m[1] ? -1 : 1) * +m[2];
  m = /^(-?)(\d+)\s+(\d{1,2})$/.exec(t);
  if (m && +m[3] < 60) return (m[1] ? -1 : 1) * (+m[2] * 60 + +m[3]);
  m = /^-?\d+(?:\.\d+)?$/.exec(t);
  if (m) return +t * 60;
  return NaN;
}
export const minToDecimal = (min: number, places = 2) => +(min / 60).toFixed(places);
export function fmtHM(min: number): string {
  const neg = min < 0; let t = Math.round(Math.abs(min)); const h = Math.floor(t / 60); t -= h * 60;
  return `${neg ? '-' : ''}${h}:${String(t).padStart(2, '0')}`;
}
// Decimal hours to hours and minutes.
export const decimalToMin = (h: number) => h * 60;
export function sumList(lines: string[]) {
  let total = 0; const bad: number[] = []; let n = 0;
  lines.forEach((l, i) => { if (!l.trim()) return; const v = parseDuration(l); if (Number.isNaN(v)) bad.push(i + 1); else { total += v; n++; } });
  return { total, bad, count: n };
}
export const parseClock = (s: string): number => { const m = /^\s*(\d{1,2}):?(\d{2})\s*(am|pm)?\s*$/i.exec(s.trim().toLowerCase().replace(/\./g, '')); if (!m) return NaN; let h = +m[1]; const mi = +m[2]; if (m[3]) { if (h < 1 || h > 12) return NaN; h = (h % 12) + (m[3] === 'pm' ? 12 : 0); } if (h > 23 || mi > 59) return NaN; return h * 60 + mi; };
export const fmtClock = (min: number) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
// Minutes from start to end, past midnight if end is not later. Equal times count as 24 h only if allowSame, else 0.
export function between(start: number, end: number, breakMin = 0) {
  let span = end - start; const over = span < 0; if (over) span += 1440;
  return { span, over, worked: span - breakMin };
}
// ETA: done of total after elapsed minutes. Rate is items per hour.
export function eta(done: number, total: number, elapsedMin: number, nowMin?: number) {
  if (!(total > 0) || !(done >= 0) || done > total) return { err: 'Done must be between 0 and the total.' };
  if (done === 0) return { err: 'Do at least a little (done above 0) so a rate can be worked out.' };
  if (!(elapsedMin > 0)) return { err: 'The time so far must be more than 0.' };
  const ratePerHour = (done / elapsedMin) * 60, remainingMin = ((total - done) / done) * elapsedMin;
  return { ratePerHour, remainingMin, totalMin: elapsedMin + remainingMin, pct: (done / total) * 100, finishMin: nowMin === undefined ? undefined : nowMin + remainingMin };
}

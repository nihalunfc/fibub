// Pure logic for the Timeline maker: date parsing (BC allowed), spacing, lanes and axis ticks.
export type PDate = { year: number; month: number | null; day: number | null; bc: boolean; value: number };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (m: number) => MONTH_FULL[m - 1];

const dim = (y: number, m: number) => [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/**
 * Accepts "1066", "1066-10", "1066-10-14", "14 Oct 1066", "Oct 1066", "44 BC", "44 BCE", "-44", "March 44 BC", "2026 AD".
 * `value` is a number of years on a line, with BC years negative (1 BC sits just before 1 AD; no year zero).
 */
export function parseDate(input: string): PDate | null {
  let s = input.trim().replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (!s) return null;
  let bc = false;
  const suf = s.match(/\s*(BCE|BC|B\.C\.|CE|AD|A\.D\.)$/i);
  if (suf) { bc = /^b/i.test(suf[1]); s = s.slice(0, suf.index).trim(); }
  if (s.startsWith('-') && /^-\d/.test(s)) { bc = true; s = s.slice(1); }
  let y: number, m: number | null = null, d: number | null = null;
  let mt: RegExpMatchArray | null;
  if ((mt = s.match(/^(\d{1,6})$/))) y = +mt[1];
  else if ((mt = s.match(/^(\d{1,6})-(\d{1,2})$/))) { y = +mt[1]; m = +mt[2]; }
  else if ((mt = s.match(/^(\d{1,6})-(\d{1,2})-(\d{1,2})$/))) { y = +mt[1]; m = +mt[2]; d = +mt[3]; }
  else if ((mt = s.match(/^(?:(\d{1,2}) )?([A-Za-z]{3,9}) (\d{1,6})$/))) {
    const i = MONTHS.indexOf(mt[2].slice(0, 3).toLowerCase()); if (i < 0) return null;
    y = +mt[3]; m = i + 1; d = mt[1] ? +mt[1] : null;
  } else if ((mt = s.match(/^([A-Za-z]{3,9}) (\d{1,2}) (\d{1,6})$/))) {
    const i = MONTHS.indexOf(mt[1].slice(0, 3).toLowerCase()); if (i < 0) return null;
    y = +mt[3]; m = i + 1; d = +mt[2];
  } else return null;
  if (m !== null && (m < 1 || m > 12)) return null;
  if (d !== null && (m === null || d < 1 || d > dim(y, m))) return null;
  if (y === 0 && !bc) return null;
  const frac = m === null ? 0 : ((m - 1) + (d === null ? 0 : (d - 1) / dim(y, m))) / 12;
  // BC years run backwards, so a later month in 44 BC is still later in time.
  const value = bc ? -y + frac : y + frac;
  return { year: y, month: m, day: d, bc, value };
}

export function formatDate(p: PDate): string {
  const y = p.year + (p.bc ? ' BC' : '');
  if (p.month === null) return y;
  const mo = MONTH_FULL[p.month - 1].slice(0, 3);
  return p.day === null ? `${mo} ${y}` : `${p.day} ${mo} ${y}`;
}

export type EventIn = { date: string; title: string; note?: string; cat?: string };
export type EventOut = EventIn & { p: PDate; label: string; cat: string };

/** Parse and sort. `bad` lists rows whose date could not be read (1-based row numbers). */
export function prepare(rows: EventIn[]): { events: EventOut[]; bad: number[] } {
  const events: EventOut[] = []; const bad: number[] = [];
  rows.forEach((r, i) => {
    if (!r.date.trim() && !r.title.trim()) return;
    const p = parseDate(r.date);
    if (!p) { bad.push(i + 1); return; }
    events.push({ ...r, note: r.note ?? '', cat: (r.cat ?? '').trim(), p, label: formatDate(p) });
  });
  events.sort((a, b) => a.p.value - b.p.value);
  return { events, bad };
}

/** Position of each event on the line, 0 to 1. Even spacing ignores the gaps between dates. */
export function positions(values: number[], mode: 'proportional' | 'even'): number[] {
  const n = values.length;
  if (n === 0) return [];
  if (n === 1) return [0.5];
  if (mode === 'even') return values.map((_, i) => i / (n - 1));
  const lo = values[0], hi = values[n - 1];
  if (hi === lo) return values.map((_, i) => i / (n - 1));
  return values.map((v) => (v - lo) / (hi - lo));
}

/** Turn 0-1 positions into pixels along a line, never closer than minGap. Returns the positions and the length used. */
export function spread(pos: number[], length: number, minGap: number): { px: number[]; length: number } {
  const px: number[] = [];
  pos.forEach((t, i) => { const want = t * length; px.push(i === 0 ? want : Math.max(want, px[i - 1] + minGap)); });
  return { px, length: Math.max(length, px.length ? px[px.length - 1] : 0) };
}

/** Greedy lanes for horizontal labels: lane 0 above, 1 below, 2 higher above, 3 lower below... */
export function assignLanes(px: number[], widths: number[], gap = 8): number[] {
  const ends: number[] = [];
  return px.map((x, i) => {
    const left = x - widths[i] / 2;
    let l = 0;
    while (l < ends.length && ends[l] + gap > left) l++;
    ends[l] = x + widths[i] / 2;
    return l;
  });
}

/** Round axis ticks (years) between lo and hi, about `want` of them. Values are on the same scale as PDate.value. */
export function niceTicks(lo: number, hi: number, want = 6): number[] {
  const span = hi - lo;
  if (!(span > 0)) return [Math.round(lo)];
  const raw = span / want; const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map((f) => f * mag).find((s) => s >= raw) ?? mag * 10;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

/** Axis label for a tick value. */
export const tickLabel = (v: number): string => (v < 0 ? `${Math.abs(Math.round(v))} BC` : String(Math.round(v)));

export const CAT_COLORS = ['#2563eb', '#dc2626', '#059669', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#4d7c0f'];
/** Colour per category name, in order of first appearance; no category is dark grey. */
export function categoryColors(events: { cat: string }[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const e of events) { const k = e.cat.trim(); if (k && !m.has(k)) m.set(k, CAT_COLORS[m.size % CAT_COLORS.length]); }
  return m;
}
export const NO_CAT = '#374151';

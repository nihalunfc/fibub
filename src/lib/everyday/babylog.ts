// Baby feeding, sleep and nappy log: plain maths on a list of entries (no DOM, nothing stored here).
export type Entry = {
  id: number;
  kind: 'breast' | 'bottle' | 'sleep' | 'nappy';
  t: number; // start, ms since 1970
  end?: number; // sleep only
  side?: 'left' | 'right' | 'both';
  min?: number; // breast minutes
  ml?: number; // bottle millilitres
  nappy?: 'wet' | 'dirty' | 'both';
};
export const OZ_ML = 29.5735295625; // US fluid ounce in ml (exact: 29.5735295625)
export const dayStart = (ms: number) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const dayEnd = (start: number) => { const d = new Date(start); d.setDate(d.getDate() + 1); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function totals(list: Entry[], dayMs: number) {
  const a = dayStart(dayMs), b = dayEnd(a);
  const r = { feeds: 0, breastFeeds: 0, breastMin: 0, bottleFeeds: 0, bottleMl: 0, sleepMin: 0, sleeps: 0, wet: 0, dirty: 0, nappies: 0 };
  for (const e of list) {
    if (e.kind === 'sleep') {
      const s = Math.max(e.t, a), f = Math.min(e.end ?? e.t, b);
      if (f > s) { r.sleepMin += (f - s) / 60000; if (e.t >= a && e.t < b) r.sleeps++; }
      continue;
    }
    if (e.t < a || e.t >= b) continue;
    if (e.kind === 'breast') { r.feeds++; r.breastFeeds++; r.breastMin += e.min || 0; }
    else if (e.kind === 'bottle') { r.feeds++; r.bottleFeeds++; r.bottleMl += e.ml || 0; }
    else { r.nappies++; if (e.nappy === 'wet' || e.nappy === 'both') r.wet++; if (e.nappy === 'dirty' || e.nappy === 'both') r.dirty++; }
  }
  return r;
}

export const hm = (min: number) => { const m = Math.round(min); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };

export function describe(e: Entry, oz = false): string {
  if (e.kind === 'breast') return `Breastfeed, ${e.side || 'side not noted'}, ${e.min || 0} min`;
  if (e.kind === 'bottle') return `Bottle, ${oz ? `${((e.ml || 0) / OZ_ML).toFixed(1)} oz` : `${Math.round(e.ml || 0)} ml`}`;
  if (e.kind === 'sleep') return e.end ? `Sleep, ${hm((e.end - e.t) / 60000)}` : 'Sleeping now';
  return `Nappy, ${e.nappy}`;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const stamp = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export function toCsv(list: Entry[]): string {
  const head = 'Date and time,Type,Detail,Minutes,Millilitres,Ended';
  const rows = [...list].sort((x, y) => x.t - y.t).map((e) => {
    const min = e.kind === 'breast' ? e.min ?? '' : e.kind === 'sleep' && e.end ? Math.round((e.end - e.t) / 60000) : '';
    const detail = e.kind === 'breast' ? e.side ?? '' : e.kind === 'nappy' ? e.nappy ?? '' : '';
    return [stamp(e.t), e.kind, detail, min, e.kind === 'bottle' ? Math.round(e.ml || 0) : '', e.end ? stamp(e.end) : ''].join(',');
  });
  return [head, ...rows].join('\n');
}

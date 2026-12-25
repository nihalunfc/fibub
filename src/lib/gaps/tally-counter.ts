// #T1478 Tally counter: pure logic. No DOM.
export type Counter = { name: string; count: number; step: number };

export function newCounter(n: number): Counter {
  return { name: 'Counter ' + n, count: 0, step: 1 };
}
export function add(list: Counter[], i: number, sign: 1 | -1): Counter[] {
  return list.map((c, k) => (k === i ? { ...c, count: round(c.count + sign * c.step) } : c));
}
export function setStep(list: Counter[], i: number, step: number): Counter[] {
  const s = Number.isFinite(step) && step > 0 ? step : 1;
  return list.map((c, k) => (k === i ? { ...c, step: s } : c));
}
export function resetOne(list: Counter[], i: number): Counter[] {
  return list.map((c, k) => (k === i ? { ...c, count: 0 } : c));
}
export function resetAll(list: Counter[]): Counter[] {
  return list.map((c) => ({ ...c, count: 0 }));
}
export function total(list: Counter[]): number {
  return round(list.reduce((s, c) => s + c.count, 0));
}
// Keys 1 to 9 belong to the first nine counters. Returns the counter index or -1.
export function keyToIndex(key: string, n: number): number {
  if (!/^[1-9]$/.test(key)) return -1;
  const i = Number(key) - 1;
  return i < n ? i : -1;
}
function round(x: number): number { return Math.round(x * 1e6) / 1e6; }

// CSV with a header. Names that start with = + - @ get a leading apostrophe so spreadsheets do not run them as formulas.
export function toCsv(list: Counter[]): string {
  const cell = (s: string) => {
    let t = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
    return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  };
  const rows = [['Name', 'Count'], ...list.map((c) => [c.name, String(c.count)]), ['Total', String(total(list))]];
  return rows.map((r) => r.map(cell).join(',')).join('\n');
}

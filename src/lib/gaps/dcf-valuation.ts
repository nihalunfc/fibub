// Discounted cash flow value from a forecast, with a closing (terminal) value.
export type DcfIn = {
  flows: number[]; rate: number; // rate in %
  terminal: 'gordon' | 'multiple' | 'none'; growth: number; multiple: number; // growth in %
  netDebt: number; shares: number;
};
export type DcfOut = {
  ok: boolean; why?: string; rows: { year: number; cash: number; factor: number; pv: number }[];
  sumPv: number; terminal: number; terminalPv: number; ev: number; equity: number; perShare: number; terminalShare: number;
};

export function growFlows(first: number, growthPct: number, years: number): number[] {
  return Array.from({ length: years }, (_, k) => first * Math.pow(1 + growthPct / 100, k));
}

export function dcf(a: DcfIn): DcfOut {
  const empty = (why: string): DcfOut => ({ ok: false, why, rows: [], sumPv: NaN, terminal: NaN, terminalPv: NaN, ev: NaN, equity: NaN, perShare: NaN, terminalShare: NaN });
  const r = a.rate / 100, g = a.growth / 100, n = a.flows.length;
  if (n < 1) return empty('Add at least one year of cash flow.');
  if (![a.rate, a.netDebt, a.shares, ...a.flows].every(Number.isFinite)) return empty('Check the numbers: one is missing or not a number.');
  if (r <= -1) return empty('The discount rate must be above -100%.');
  if (a.terminal === 'gordon') {
    if (!Number.isFinite(a.growth)) return empty('Enter the long-run growth rate.');
    if (r <= g) return empty('The discount rate must be higher than the long-run growth rate, or the closing value has no end.');
  }
  if (a.terminal === 'multiple' && !Number.isFinite(a.multiple)) return empty('Enter the exit multiple.');
  const rows = a.flows.map((cash, k) => { const factor = 1 / Math.pow(1 + r, k + 1); return { year: k + 1, cash, factor, pv: cash * factor }; });
  const sumPv = rows.reduce((s, x) => s + x.pv, 0);
  const last = a.flows[n - 1];
  const terminal = a.terminal === 'gordon' ? (last * (1 + g)) / (r - g) : a.terminal === 'multiple' ? last * a.multiple : 0;
  const terminalPv = terminal / Math.pow(1 + r, n);
  const ev = sumPv + terminalPv;
  const equity = ev - a.netDebt;
  const perShare = a.shares > 0 ? equity / a.shares : NaN;
  return { ok: true, rows, sumPv, terminal, terminalPv, ev, equity, perShare, terminalShare: ev !== 0 ? terminalPv / ev : NaN };
}

// Per-share (or enterprise, when no shares) value for a grid of discount rates and growth rates.
export function grid(a: DcfIn, rates: number[], growths: number[]): (number | null)[][] {
  return growths.map((g) => rates.map((r) => {
    const o = dcf({ ...a, terminal: a.terminal === 'multiple' ? 'multiple' : 'gordon', rate: r, growth: g });
    if (!o.ok) return null;
    return a.shares > 0 ? o.perShare : o.equity;
  }));
}

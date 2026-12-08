// Decision matrix: weighted scores, ranking and a sensitivity check (which weight change would flip the winner). No DOM.
export type Matrix = { criteria: { name: string; weight: string }[]; options: { name: string; scores: string[] }[] };
export const emptyMatrix = (): Matrix => ({
  criteria: [{ name: 'Cost', weight: '5' }, { name: 'Quality', weight: '4' }, { name: 'Speed', weight: '2' }],
  options: [{ name: 'Option A', scores: ['8', '5', '6'] }, { name: 'Option B', scores: ['5', '9', '7'] }],
});
const num = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : NaN; };
export const clamp = (s: string, lo: number, hi: number) => { const v = num(s); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0; };
const r2 = (x: number) => Math.round(x * 100) / 100;

export type Flip = { criterion: string; from: number; to: number; dir: 'lower' | 'raise'; winner: string; rival: string };
export type Result = {
  ranked: { name: string; total: number; pct: number; rank: number; parts: number[] }[];
  maxTotal: number; tie: boolean; flips: Flip[]; stable: string; problem: string;
};

/** Weights 0 to 10, scores 0 to 10. Total = sum of weight x score; pct = share of the best possible total. */
export function evaluate(m: Matrix): Result {
  const w = m.criteria.map((c) => clamp(c.weight, 0, 10));
  const opts = m.options.map((o) => ({ name: o.name.trim() || 'Option', s: m.criteria.map((_, i) => clamp(o.scores[i] ?? '', 0, 10)) }));
  const empty = { ranked: [], maxTotal: 0, tie: false, flips: [], stable: '' };
  if (!m.criteria.length || opts.length < 2) return { ...empty, problem: 'Add at least one criterion and two options.' };
  const maxTotal = w.reduce((a, x) => a + x * 10, 0);
  if (maxTotal <= 0) return { ...empty, problem: 'Give at least one criterion a weight above 0.' };
  const tot = opts.map((o) => o.s.reduce((a, s, i) => a + s * w[i], 0));
  const order = opts.map((_, i) => i).sort((a, b) => tot[b] - tot[a] || a - b);
  const ranked = order.map((i, k) => {
    const rank = k > 0 && Math.abs(tot[i] - tot[order[k - 1]]) < 1e-9 ? 0 : k + 1;
    return { name: opts[i].name, total: r2(tot[i]), pct: Math.round((tot[i] / maxTotal) * 1000) / 10, rank, parts: opts[i].s.map((s, j) => r2(s * w[j])) };
  });
  ranked.forEach((r, k) => { if (r.rank === 0) r.rank = ranked[k - 1].rank; });
  const tie = ranked.length > 1 && ranked[0].rank === ranked[1].rank;
  const flips: Flip[] = [];
  if (!tie) {
    const W = order[0];
    m.criteria.forEach((c, j) => {
      let best: Flip | null = null;
      for (const R of order.slice(1)) {
        const D = tot[W] - tot[R], d = opts[W].s[j] - opts[R].s[j];
        if (d === 0) continue;
        const wt = w[j] - D / d; // the weight at which the two tie
        if (wt < -1e-9 || wt > 10 + 1e-9) continue;
        const f: Flip = { criterion: c.name.trim() || `Criterion ${j + 1}`, from: w[j], to: r2(Math.min(10, Math.max(0, wt))), dir: d > 0 ? 'lower' : 'raise', winner: opts[W].name, rival: opts[R].name };
        if (!best || Math.abs(f.to - f.from) < Math.abs(best.to - best.from)) best = f;
      }
      if (best) flips.push(best);
    });
    flips.sort((a, b) => Math.abs(a.to - a.from) - Math.abs(b.to - b.from));
  }
  const stable = tie ? '' : flips.length ? '' : `${ranked[0].name} stays first for any weights from 0 to 10.`;
  return { ranked, maxTotal, tie, flips, stable, problem: '' };
}
export const flipText = (f: Flip) => `${f.dir === 'lower' ? 'Lower' : 'Raise'} "${f.criterion}" from ${f.from} to ${f.to} and ${f.rival} ties with ${f.winner}; go further and ${f.rival} wins.`;

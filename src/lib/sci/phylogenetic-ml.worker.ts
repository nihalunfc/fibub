// Runs the slow parts of the maximum likelihood tree tool off the page: model selection, the tree search and the bootstrap.
import * as M from './phylogenetic-ml';

type Msg = { cmd: 'select' | 'tree'; text: string; spec?: M.Spec; reps?: number; seed?: number; mode?: 'nj' | 'ml' };
const post = (m: unknown, t?: Transferable[]) => (self as unknown as Worker).postMessage(m, t ?? []);

self.onmessage = (e: MessageEvent<Msg>) => {
  const d = e.data;
  try {
    const aln = M.parseAlignment(d.text), pat = M.patterns(aln), dna = aln.type === 'dna';
    if (d.cmd === 'select') {
      const specs = M.candidateSpecs(aln.type), start = M.startTree(pat, aln.type, { family: dna ? 'HKY' : 'POISSON', gamma: false, inv: false }), rows: unknown[] = [];
      specs.forEach((s, i) => {
        post({ type: 'progress', text: `Fitting ${M.specName(s)} (${i + 1} of ${specs.length})`, frac: i / specs.length });
        const f = M.fitModel(pat, aln.type, s, start);
        rows.push({ name: M.specName(s), spec: s, lnl: f.lnl, k: f.k, aic: f.aic, aicc: f.aicc, bic: f.bic, par: f.par });
      });
      post({ type: 'select', rows });
    } else {
      const spec = d.spec!;
      const r = M.searchTree(pat, aln.type, spec, undefined, undefined, (text) => post({ type: 'progress', text }));
      const fit = new M.Fit(pat, aln.type, spec, r.par, r.tree), site = fit.siteLogLik(), full = Float64Array.from(pat.siteOf, (p) => site[p]);
      post({ type: 'tree', lnl: r.lnl, k: r.k, aic: r.aic, aicc: r.aicc, bic: r.bic, par: r.par, tree: r.tree, site: full, stats: { taxa: aln.names.length, sites: aln.len, patterns: pat.P, constant: pat.constant, variable: pat.variable, informative: pat.informative, freq: pat.freq } }, [full.buffer]);
      const reps = d.reps ?? 0;
      for (let i = 0; i < reps; i++) {
        post({ type: 'rep', i, total: reps, splits: M.bootstrapReplicate(aln, spec, r.par, (d.seed ?? 1) * 100003 + i, d.mode ?? 'ml') });
      }
    }
    post({ type: 'done' });
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};

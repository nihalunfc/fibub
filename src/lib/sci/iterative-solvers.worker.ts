// Runs the solvers off the page so it never freezes; the Stop button ends this worker.
import * as S from './iterative-solvers';

export type MatrixSpec = { kind: 'poisson1d' | 'poisson2d' | 'convdiff' | 'text'; m: number; cx: number; cy: number; text: string; format: S.Format };
export type MethodSpec = { id: 'jacobi' | 'gs' | 'sor' | 'cg' | 'gmres' | 'bicgstab'; omega?: number; restart?: number };
export type Job =
  | { id: number; task: 'run'; matrix: MatrixSpec; rhs: 'exact' | 'ones' | 'random' | 'text'; rhsText: string; methods: MethodSpec[]; prec: S.PrecKind; precOmega: number; both: boolean; tol: number; maxit: number }
  | { id: number; task: 'scaling'; sizes: number[]; methods: MethodSpec[]; prec: S.PrecKind; precOmega: number; tol: number; maxit: number };

export function build(sp: MatrixSpec): { A: S.CSR; grid?: { m: number; dim: 1 | 2 } } {
  if (sp.kind === 'poisson1d') return { A: S.poisson1d(sp.m), grid: { m: sp.m, dim: 1 } };
  if (sp.kind === 'poisson2d') return { A: S.poisson2d(sp.m), grid: { m: sp.m, dim: 2 } };
  if (sp.kind === 'convdiff') return { A: S.poisson2d(sp.m, sp.cx, sp.cy) };
  return { A: S.parseMatrix(sp.text, sp.format) };
}
function solve(A: S.CSR, b: S.Vec, m: MethodSpec, o: S.Opts, P: S.Precond) {
  if (m.id === 'jacobi') return S.jacobi(A, b, o);
  if (m.id === 'gs') return S.sor(A, b, o, 1);
  if (m.id === 'sor') return S.sor(A, b, o, m.omega ?? 1.5);
  if (m.id === 'cg') return S.cg(A, b, o, P);
  if (m.id === 'gmres') return S.gmres(A, b, o, m.restart ?? 30, P);
  return S.bicgstab(A, b, o, P);
}
const usesP = (id: string) => id === 'cg' || id === 'gmres' || id === 'bicgstab';

self.onmessage = (e: MessageEvent<Job>) => {
  const j = e.data, post = (r: object) => (self as unknown as Worker).postMessage({ id: j.id, ...r });
  try {
    if (j.task === 'run') {
      const { A, grid } = build(j.matrix);
      if (A.n > 40000) throw new Error('Up to 40 000 unknowns, please.');
      let b: S.Vec, xs: S.Vec | null = null;
      if (j.rhs === 'text') b = S.parseVector(j.rhsText, A.n); else { const r = S.rhsFor(A, j.rhs); b = r.b; xs = r.xstar; }
      if (!(S.norm(b) > 0)) throw new Error('The right-hand side is all zeros, so the answer is zero.');
      const cond = S.conditionNumber(A, grid), sym = S.isSymmetric(A);
      const P = S.makePrecond(A, j.prec, j.precOmega), P0 = S.makePrecond(A, 'none'), o = { tol: j.tol, maxit: j.maxit };
      const runs: object[] = [];
      for (const m of j.methods) {
        const variants = usesP(m.id) && j.prec !== 'none' ? (j.both ? [P0, P] : [P]) : [P0];
        for (const pc of variants) {
          const t0 = performance.now(), r = solve(A, b, m, o, pc), ms = performance.now() - t0;
          const tr = S.trueResidual(A, b, r.x, S.norm(b));
          let errv: number | null = null; if (xs) { errv = 0; for (let i = 0; i < A.n; i++) errv = Math.max(errv, Math.abs(r.x[i] - xs[i])); }
          runs.push({ name: r.name, history: r.history, iterations: r.iterations, converged: r.converged, reason: r.reason, matvecs: r.matvecs, trueRes: tr, err: errv, ms, rate: S.observedRate(r.history) });
        }
      }
      post({ n: A.n, nnz: S.nnz(A), sym, cond, grid, runs, hasExact: !!xs, spec: grid ? S.poissonSpectrum(grid.m, grid.dim) : null });
    } else {
      const out: object[] = [];
      for (const m of j.sizes) {
        const A = S.poisson2d(m), { b } = S.rhsFor(A, 'exact'), P = S.makePrecond(A, j.prec, j.precOmega), P0 = S.makePrecond(A, 'none'), kappa = S.poissonSpectrum(m, 2).kappa;
        const row: Record<string, number | boolean> = { m, n: A.n, kappa };
        for (const ms of j.methods) {
          const so = ms.id === 'sor' ? { ...ms, omega: S.poissonSpectrum(m, 2).omegaOpt } : ms, r = solve(A, b, so, { tol: j.tol, maxit: j.maxit }, usesP(ms.id) ? P : P0);
          row[ms.id] = r.iterations; row[ms.id + 'ok'] = r.converged;
        }
        out.push(row); post({ progress: out.length / j.sizes.length });
      }
      post({ scaling: out });
    }
  } catch (err) { post({ error: err instanceof Error ? err.message : String(err) }); }
};

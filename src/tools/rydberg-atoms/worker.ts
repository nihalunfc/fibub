import * as R from '../../lib/sci/rydberg-atoms';
type Job = { kind: 'run'; atom: string; s: R.State; s2: R.State | null; T: number; upTo: number; m2: number; nRange: number; gap: number; step: number; wantC6: boolean; wantAlpha: boolean }
  | { kind: 'scale'; atom: string; l: number; j2: number; ns: number[]; T: number; step: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Job>) => {
  const m = ev.data;
  try {
    const at = new R.Atom(m.atom); at.step = m.step;
    if (m.kind === 'scale') {
      const rows: { n: number; nstar: number; r: number; tau0: number; tauT: number; e: number }[] = [];
      m.ns.forEach((n, i) => {
        const s = { n, l: m.l, j2: m.j2 }, ex = at.expect(s);
        const t0 = R.lifetime(at, s, 0, 0, undefined, m.step).tau, tT = m.T > 0 ? R.lifetime(at, s, m.T, n + 20, undefined, m.step).tau : t0;
        rows.push({ n, nstar: n - at.defect(n, m.l, m.j2), r: ex.r, tau0: t0, tauT: tT, e: at.energyOf(s) });
        post({ kind: 'progress', done: i + 1, total: m.ns.length });
      });
      post({ kind: 'scale', rows }); return;
    }
    const s = m.s;
    const bad = at.valid(s); if (bad) { post({ kind: 'error', message: bad }); return; }
    const ex = at.expect(s), prof = at.profile(s);
    post({ kind: 'state', ex, prof, rmaxEnd: prof.rmax });
    if (m.s2) {
      const bad2 = at.valid(m.s2); if (bad2) { post({ kind: 'terror', message: bad2 }); }
      else {
        const prof2 = at.profile(m.s2), ex2 = at.expect(m.s2), rad = at.radial(s, m.s2);
        const dips: { m1: number; q: number; m2: number; d: number }[] = [];
        for (let m1 = -s.j2; m1 <= s.j2; m1 += 2) for (const q of [-1, 0, 1]) { const mf = m1 + 2 * q; if (Math.abs(mf) > m.s2.j2) continue; const d = at.dipole(m.s2, mf, s, m1, q); if (Math.abs(d) > 1e-12) dips.push({ m1, q, m2: mf, d }); }
        post({ kind: 'trans', rad, red: at.reducedJ(s, m.s2), asym: at.reducedAsym(s, m.s2), rate: R.transitionRate(at, s, m.s2, 0), rateT: R.transitionRate(at, s, m.s2, m.T), prof2, ex2, dips, freq: at.frequency(s, m.s2) });
      }
    }
    post({ kind: 'progress', done: 0, total: 1, what: 'lifetime' });
    const L0 = R.lifetime(at, s, 0, 0, undefined, m.step);
    const LT = m.T > 0 ? R.lifetime(at, s, m.T, m.upTo, undefined, m.step) : L0;
    post({ kind: 'life', L0, LT });
    if (m.wantAlpha) {
      const mjs: number[] = []; for (let mm = s.j2 % 2 ? 1 : 0; mm <= s.j2; mm += 2) mjs.push(mm);
      post({ kind: 'alpha', rows: mjs.map((mm) => ({ m2: mm, a: R.polarisability(at, s, mm, m.nRange + 3, m.step) })) });
    }
    if (m.wantC6) { const c = R.c6(at, s, m.m2, m.nRange, m.gap, m.step); post({ kind: 'c6', c6: c.c6, channels: c.channels.slice(0, 25), used: c.used, skipped: c.skipped, resonant: c.resonant, nearest: c.nearest }); }
    post({ kind: 'done' });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};

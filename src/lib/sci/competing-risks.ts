// Competing risks for the jobs people open Stata stcompet/stcrreg or R cmprsk for. Plain TypeScript, no DOM.
// Cumulative incidence by the Aalen-Johansen estimator (Aalen and Johansen 1978; Marubini and Valsecchi 1995) with the
// variance recursion used by cmprsk::cuminc; Gray's (1988) K-sample test of equal cumulative incidence (rho = 0) with the
// variance worked out by the delta method on the hazard increments; cause-specific Cox models (the survival.ts engine);
// the naive 1 - Kaplan-Meier estimate that wrongly treats competing events as censoring, for comparison.
import { normPpf } from './distributions.ts';
import { chi2Sf } from './hyptest.ts';
import { coxPH, type CoxResult } from './survival.ts';
import { inv } from './path-analysis.ts';
import { parseTable, num } from './num.ts';

type Mat = number[][];

// ---------- data ----------
export type Data = { time: number[]; status: number[]; group: string[]; groups: string[]; causes: number[]; x: number[][]; xNames: string[]; dropped: number };
/** Rows of time, status (0 = censored, 1..k = event types) and optional group and numeric covariates, from column indices. */
export function readData(table: string[][], cols: { time: number; status: number; group: number; covs: number[]; names: string[] }): Data {
  const time: number[] = [], status: number[] = [], group: string[] = [], x: number[][] = []; let dropped = 0;
  for (const r of table) {
    const t = num(r[cols.time]), sraw = (r[cols.status] ?? '').trim(), s = /^(censored|cens|c)$/i.test(sraw) ? 0 : num(sraw);
    const g = cols.group >= 0 ? (r[cols.group] ?? '').trim() : 'All', cv = cols.covs.map((j) => num(r[j]));
    if (!Number.isFinite(t) || !Number.isFinite(s) || g === '' || cv.some((v) => !Number.isFinite(v))) { dropped++; continue; }
    if (t < 0) throw new Error('Times cannot be negative.');
    if (s < 0 || s !== Math.round(s)) throw new Error('Status must be 0 (censored) or a whole number 1, 2, 3 ... for the type of event.');
    time.push(t); status.push(s); group.push(g); x.push(cv);
  }
  if (time.length < 5) throw new Error('Need at least 5 rows with a time and a status.');
  const causes = [...new Set(status.filter((s) => s > 0))].sort((a, b) => a - b);
  if (!causes.length) throw new Error('No row has an event: every status is 0 (censored).');
  if (causes.length > 6) throw new Error('More than 6 event types. Status should be 0 for censored and 1, 2, 3 ... for the type of event.');
  const groups = [...new Set(group)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (groups.length > 8) throw new Error('More than 8 groups. Pick a column with fewer distinct values.');
  return { time, status, group, groups, causes, x, xNames: cols.names, dropped };
}
export function tableFrom(text: string) { const t = parseTable(text); if (t.length < 2) throw new Error('Paste a table with a header row and some rows of data.'); return { head: t[0], rows: t.slice(1) }; }

// ---------- Aalen-Johansen ----------
export type Step = { t: number; n: number; d: number[]; c: number };
/** Unique event or censoring times of one group with the number at risk, events of each cause and censorings at each. */
export function steps(time: number[], status: number[], causes: number[]): Step[] {
  const ts = [...new Set(time)].sort((a, b) => a - b), idx = new Map(ts.map((t, i) => [t, i])), d = ts.map(() => causes.map(() => 0)), c = ts.map(() => 0), cnt = ts.map(() => 0);
  time.forEach((t, i) => { const k = idx.get(t)!; cnt[k]++; if (status[i] === 0) c[k]++; else d[k][causes.indexOf(status[i])]++; });
  let n = time.length; const out: Step[] = [];
  ts.forEach((t, k) => { out.push({ t, n, d: d[k], c: c[k] }); n -= cnt[k]; });
  return out;
}
export type Cif = { t: number[]; est: number[]; var: number[]; se: number[]; lo: number[]; hi: number[] };
/** Cumulative incidence of cause index ci at each time of `st` (every time, including censorings), with the cmprsk variance. */
export function cuminc(st: Step[], ci: number, conf = 0.95, ci_type: 'loglog' | 'plain' = 'loglog'): Cif {
  const z = normPpf(1 - (1 - conf) / 2), out: Cif = { t: [], est: [], var: [], se: [], lo: [], hi: [] };
  let fk = 1, f = 0, v1 = 0, v2 = 0, v3 = 0;
  for (const s of st) {
    const rs = s.n, nd1 = s.d[ci], nd2 = s.d.reduce((a, b) => a + b, 0) - nd1, nd = nd1 + nd2;
    if (nd > 0) {
      const fkn = (fk * (rs - nd)) / rs;
      if (nd1 > 0) f += (fk * nd1) / rs;
      if (nd2 > 0 && fkn > 0) {
        const t5 = nd2 > 1 ? 1 - (nd2 - 1) / (rs - 1) : 1, t6 = (fk * fk * t5 * nd2) / (rs * rs), t3 = 1 / fkn, t4 = f / fkn;
        v1 += t4 * t4 * t6; v2 += t3 * t4 * t6; v3 += t3 * t3 * t6;
      }
      if (nd1 > 0) {
        const t5 = nd1 > 1 ? 1 - (nd1 - 1) / (rs - 1) : 1, t6 = (fk * fk * t5 * nd1) / (rs * rs), t3 = fkn > 0 ? 1 / fkn : 0, t4 = 1 + t3 * f;
        v1 += t4 * t4 * t6; v2 += t3 * t4 * t6; v3 += t3 * t3 * t6;
      }
      fk = fkn;
    }
    const v = f * f * v3 + v1 - 2 * f * v2, se = Math.sqrt(Math.max(0, v));
    out.t.push(s.t); out.est.push(f); out.var.push(v); out.se.push(se);
    if (ci_type === 'loglog' && f > 0 && f < 1) { const sg = se / (f * Math.abs(Math.log(f))), e = z * sg; out.lo.push(Math.exp(-Math.exp(Math.log(-Math.log(f)) + e))); out.hi.push(Math.exp(-Math.exp(Math.log(-Math.log(f)) - e))); }
    else { out.lo.push(Math.max(0, f - z * se)); out.hi.push(Math.min(1, f + z * se)); }
  }
  return out;
}
/** Kaplan-Meier survival of the composite event (any cause) and the naive 1 - KM for one cause (other causes treated as censored). */
export function kmAll(st: Step[]): { t: number[]; S: number[] } { let S = 1; const t: number[] = [], out: number[] = []; for (const s of st) { const d = s.d.reduce((a, b) => a + b, 0); S *= 1 - d / s.n; t.push(s.t); out.push(S); } return { t, S: out }; }
export function naiveKm(st: Step[], ci: number): { t: number[]; est: number[] } { let S = 1; const t: number[] = [], est: number[] = []; for (const s of st) { S *= 1 - s.d[ci] / s.n; t.push(s.t); est.push(1 - S); } return { t, est }; }
/** Value of a right-continuous step function (values at times ts) at time x. */
export function stepAt(ts: number[], v: number[], x: number): number { let lo = -1; for (let i = 0; i < ts.length; i++) { if (ts[i] <= x) lo = i; else break; } return lo < 0 ? 0 : v[lo]; }

// ---------- Gray's test ----------
export type GrayResult = { cause: number; stat: number; df: number; p: number };
/** Gray's (1988) test that the cumulative incidence of one cause is the same in all groups (weights rho = 0). */
export function grayTest(groups: Step[][], ci: number): GrayResult | null {
  const K = groups.length; if (K < 2) return null;
  const times = [...new Set(groups.flatMap((g) => g.map((s) => s.t)))].sort((a, b) => a - b), L = times.length;
  const get = (g: Step[], f: (s: Step) => number) => { const m = new Map(g.map((s) => [s.t, s])); return times.map((t) => { const s = m.get(t); return s ? f(s) : 0; }); };
  const d1 = groups.map((g) => get(g, (s) => s.d[ci])), d2 = groups.map((g) => get(g, (s) => s.d.reduce((a, b) => a + b, 0) - s.d[ci])), d0 = groups.map((g) => get(g, (s) => s.c));
  const N0 = groups.map((g) => g[0].n);
  // The statistic as a function of the hazard increments (cause of interest, other causes, censoring) of every group.
  // The number at risk follows the increments, so the (1 - F)/S weights and the risk sets move together (this is what
  // makes other-cause events add no variance in complete data, and censoring the only extra source, as in Gray 1988).
  // Parameters: hazard increments a = count / number at risk. The number at risk follows the increments, so the
  // (1 - F)/S weights and the risk sets move together: other-cause events then add little variance and censoring is the
  // extra source, as in Gray (1988).
  type P = { a1: number[][]; a2: number[][]; a0: number[][] };
  const Zfun = (q: P): { Z: number[]; n: number[][]; R: number[][] } => {
    const n = groups.map(() => new Array(L).fill(0)), R = groups.map(() => new Array(L).fill(0)), nn = N0.slice(), Fm = new Array(K).fill(0), Sm = new Array(K).fill(1);
    const Z = new Array(K).fill(0);
    for (let l = 0; l < L; l++) {
      let D = 0, Rt = 0;
      for (let j = 0; j < K; j++) { n[j][l] = nn[j]; R[j][l] = nn[j] > 0 ? (nn[j] * (1 - Fm[j])) / Sm[j] : 0; D += nn[j] * q.a1[j][l]; Rt += R[j][l]; }
      if (Rt > 0) for (let k = 0; k < K; k++) Z[k] += nn[k] * q.a1[k][l] - (R[k][l] * D) / Rt;
      for (let j = 0; j < K; j++) { Fm[j] += Sm[j] * q.a1[j][l]; Sm[j] *= 1 - q.a1[j][l] - q.a2[j][l]; nn[j] *= 1 - q.a1[j][l] - q.a2[j][l] - q.a0[j][l]; }
    }
    return { Z, n, R };
  };
  const nObs = groups.map((_, j) => { let cur = N0[j]; return times.map((_, l) => { const v = cur; cur -= d1[j][l] + d2[j][l] + d0[j][l]; return v; }); });
  const rate = (d: number[][]) => d.map((r, j) => r.map((v, l) => (nObs[j][l] > 0 ? v / nObs[j][l] : 0)));
  const Q: P = { a1: rate(d1), a2: rate(d2), a0: rate(d0) };
  const base = Zfun(Q), Z = base.Z, m = K - 1;
  const V: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
  const copy = (q: P): P => ({ a1: q.a1.map((r) => r.slice()), a2: q.a2.map((r) => r.slice()), a0: q.a0.map((r) => r.slice()) });
  for (let l = 0; l < L; l++) {
    const D1 = d1.reduce((s, r) => s + r[l], 0), Rt = base.R.reduce((s, r) => s + r[l], 0), h = Rt > 0 ? D1 / Rt : 0;
    for (let j = 0; j < K; j++) {
      const nn = nObs[j][l]; if (nn <= 1) continue;
      const parts: [keyof P, number][] = [];
      if (D1 > 0) parts.push(['a1', (base.R[j][l] * h * (1 - h)) / (nn * nn)]);
      if (d2[j][l] > 0) parts.push(['a2', (d2[j][l] * (nn - d2[j][l])) / (nn * nn * (nn - 1))]);
      if (d0[j][l] > 0) parts.push(['a0', (d0[j][l] * (nn - d0[j][l])) / (nn * nn * (nn - 1))]);
      for (const [key, w] of parts) {
        if (!(w > 0)) continue;
        const h2 = 1e-6, up = copy(Q), dn = copy(Q); up[key][j][l] += h2; dn[key][j][l] -= h2;
        const zu = Zfun(up).Z, zd = Zfun(dn).Z, g = zu.map((v, k) => (v - zd[k]) / (2 * h2));
        for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) V[a][b] += w * g[a] * g[b];
      }
    }
  }
  let stat = NaN; try { const Vi = inv(V), U = Z.slice(0, m); stat = U.reduce((s, u, a) => s + u * U.reduce((t, w, b) => t + Vi[a][b] * w, 0), 0); } catch { return null; }
  return { cause: ci, stat, df: m, p: chi2Sf(stat, m) };
}

// ---------- cause-specific Cox ----------
export function causeCox(d: Data, cause: number, useGroup: boolean, covs: boolean): { res: CoxResult; names: string[] } | null {
  const names: string[] = [], X: number[][] = d.time.map(() => []);
  if (useGroup && d.groups.length > 1) d.groups.slice(1).forEach((g) => { names.push(`${g} vs ${d.groups[0]}`); d.group.forEach((x, i) => X[i].push(x === g ? 1 : 0)); });
  if (covs) d.xNames.forEach((nm, j) => { names.push(nm); d.x.forEach((r, i) => X[i].push(r[j])); });
  if (!names.length) return null;
  const E = d.status.map((s) => (s === cause ? 1 : 0)) as (0 | 1)[];
  if (E.reduce((a: number, b) => a + b, 0) < 3) return null;
  try { return { res: coxPH(d.time, E, X, names), names }; } catch { return null; }
}

/** Values of the cumulative incidence at chosen times (each group, each cause), taking the last step at or before the time. */
export function atTimes(c: Cif, times: number[]) { return times.map((x) => { let k = -1; for (let i = 0; i < c.t.length; i++) { if (c.t[i] <= x) k = i; else break; } return k < 0 ? { est: 0, lo: 0, hi: 0, se: 0 } : { est: c.est[k], lo: c.lo[k], hi: c.hi[k], se: c.se[k] }; }); }

/** Made-up example: 240 patients, time in months, status 0 = censored, 1 = relapse, 2 = death without relapse. */
export const EXAMPLE = `time,status,group,age
1.4,2,Standard,70
11.1,0,New,60
2.6,1,Standard,62
2.3,1,New,57
1.1,2,Standard,49
16.6,0,New,58
3.9,1,Standard,68
6.5,1,Standard,71
6.0,0,Standard,60
9.4,0,New,64
16.2,2,New,51
18.0,1,New,59
24.7,1,Standard,59
0.1,1,Standard,59
15.7,0,New,61
11.3,1,Standard,64
0.8,2,New,73
9.3,1,New,68
7.1,2,New,66
2.2,1,New,49
4.5,2,New,53
13.9,1,Standard,61
40.9,0,New,62
12.2,1,New,68
1.0,1,New,43
1.8,1,New,63
52.6,0,New,62
15.1,1,Standard,57
7.2,1,New,53
11.5,2,New,63
1.5,1,Standard,59
26.0,1,New,65
22.6,0,New,41
0.3,1,Standard,52
3.4,1,Standard,76
13.0,1,Standard,63
32.0,0,Standard,53
1.0,2,New,58
12.0,0,Standard,48
4.1,1,Standard,75
1.1,2,New,75
14.4,0,Standard,70
4.3,1,Standard,73
2.1,1,New,66
3.2,1,New,74
18.0,1,Standard,67
1.5,1,New,75
0.4,1,Standard,61
0.2,1,New,60
14.0,2,Standard,55
9.7,1,New,56
36.1,0,Standard,45
14.4,2,New,74
8.4,2,New,75
6.6,0,New,68
11.4,2,New,71
24.6,1,New,63
17.2,2,Standard,66
7.2,1,Standard,48
6.2,1,Standard,60
13.4,1,Standard,43
1.8,1,New,54
4.5,1,Standard,58
9.0,1,Standard,58
9.0,1,Standard,50
11.0,2,New,74
23.1,1,Standard,71
11.0,1,Standard,56
16.5,0,New,49
7.8,1,New,56
3.6,1,Standard,70
14.6,1,Standard,42
5.6,2,New,69
3.6,2,Standard,60
5.9,0,New,57
6.0,2,Standard,71
11.0,0,Standard,61
7.7,1,New,57
12.1,1,Standard,73
5.8,2,Standard,45
2.4,1,Standard,77
13.4,1,Standard,53
0.5,1,Standard,53
17.3,1,Standard,77
12.7,0,New,94
1.1,2,New,73
12.5,1,Standard,53
10.1,2,New,39
5.4,2,Standard,63
12.1,2,New,61
12.0,2,New,55
40.4,0,Standard,60
0.1,2,Standard,54
20.6,1,New,69
0.9,2,New,60
25.7,2,Standard,59
0.1,2,New,39
9.3,1,New,63
12.7,0,Standard,47
3.6,1,Standard,68
15.1,1,Standard,61
0.4,1,New,41
19.1,1,New,58
5.8,1,New,49
3.8,1,New,66
21.0,0,New,65
20.4,1,Standard,71
2.0,1,Standard,53
23.3,1,Standard,66
3.2,1,New,47
9.2,1,New,64
48.1,0,Standard,59
9.3,1,Standard,63
20.7,1,New,61
0.4,1,Standard,71
1.2,1,Standard,57
1.4,1,Standard,59
18.3,1,Standard,75
9.3,1,New,60
13.0,1,Standard,56
11.8,1,Standard,52
5.6,0,Standard,61
10.9,2,New,60
10.6,2,New,67
11.5,1,New,59
10.5,2,New,68
9.7,2,Standard,58
9.2,1,New,77
1.0,2,New,60
11.7,1,Standard,67
15.7,1,New,65
5.9,1,Standard,48
24.2,1,Standard,71
7.7,0,Standard,57
32.0,2,New,70
6.5,0,New,41
7.3,1,New,42
41.6,2,New,41
5.4,2,Standard,43
10.4,1,New,57
8.9,1,Standard,60
0.1,2,Standard,51
17.4,2,New,57
23.8,1,Standard,54
0.4,1,Standard,68
7.7,1,Standard,68
21.2,1,New,64
2.9,1,Standard,67
5.4,1,Standard,78
11.5,1,New,67
4.9,1,Standard,45
5.4,0,New,58
4.7,1,Standard,58
9.0,0,New,69
24.7,0,New,65
5.5,0,Standard,69
8.0,0,New,45
11.3,2,New,74
20.2,1,New,59
2.7,1,Standard,70
25.3,0,New,65
2.7,1,Standard,52
24.4,2,New,52
4.0,1,New,66
0.4,1,Standard,72
6.0,2,Standard,51
0.7,2,New,49
48.6,0,New,40
23.3,1,Standard,51
1.4,2,New,53
6.5,1,Standard,57
39.2,1,New,66
3.1,2,New,55
24.8,0,New,49
17.7,0,Standard,56
16.3,0,New,59
39.1,1,New,62
10.7,1,New,61
0.5,1,Standard,58
0.3,1,Standard,65
11.9,1,New,57
0.3,1,New,50
6.4,2,New,58
5.6,1,Standard,78
21.1,0,New,52
1.7,1,Standard,84
28.2,2,Standard,55
0.3,1,New,67
5.6,2,Standard,44
7.5,0,New,59
11.1,1,New,74
0.3,2,New,48
9.0,1,Standard,53
44.5,1,New,63
6.0,2,New,63
4.9,1,Standard,45
2.4,2,New,48
17.4,1,Standard,63
6.7,1,New,63
9.3,2,New,67
19.4,0,Standard,58
22.6,0,New,66
7.1,2,Standard,72
8.7,1,Standard,48
21.1,2,New,70
4.1,1,New,67
24.6,1,New,73
3.6,2,Standard,56
1.2,1,Standard,60
11.0,1,New,61
9.3,1,New,55
1.9,2,Standard,70
0.4,1,Standard,62
10.1,1,Standard,50
24.7,1,Standard,63
10.2,1,Standard,50
7.8,1,Standard,45
1.7,1,New,50
8.3,0,Standard,60
11.3,1,Standard,61
20.4,2,New,59
7.6,1,New,65
10.3,1,Standard,79
1.0,2,Standard,49
9.1,1,New,64
24.8,2,New,63
9.3,0,Standard,48
23.3,1,Standard,55
1.3,1,Standard,62
10.4,0,New,60
34.0,0,New,52
6.1,1,Standard,68
4.9,1,New,62
3.5,1,New,66
6.0,2,New,76
10.2,2,New,48
8.1,2,Standard,70
4.1,1,Standard,65
4.9,1,Standard,52
5.7,0,New,59
`;

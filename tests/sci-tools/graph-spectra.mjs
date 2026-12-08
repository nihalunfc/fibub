// #T1392 Graph spectra. Reference values are closed forms: path and cycle adjacency eigenvalues 2 cos(k pi/(n+1))
// and 2 cos(2 k pi/n), the Randic spectral radius exactly 1 for a connected graph and the Randic energy of K_n
// exactly 2, the looseness of the energy bound of Sevgi et al. (2022) as n/2 for K_n and n sqrt(n-1)/2 for the
// star, and that paper's Theorems 2.5 and 2.6 being exactly the extreme row sums. Added with
// /blog/discoveries/graph-energy-bounds-tested-against-exact-spectra/.
import { adjacency, degrees, symEigen, components, pathGraph, cycleGraph, completeGraph, starGraph, gridGraph, petersenGraph, barbellGraph, randomGraph } from '../../src/lib/sci/graph-spectra.ts';

export default async (check, h) => {
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const rho = (X) => Math.max(...symEigen(X).values.map(Math.abs));
  const energy = (X) => sum(symEigen(X).values.map(Math.abs));
  const connected = (g) => { const c = components(g); return c.every((x) => x === c[0]); };
  // The eight degree-based matrices of Sevgi et al. (2022), built from the tool's adjacency matrix and degrees.
  const dmat = (g, kind) => {
    const A = adjacency(g), d = degrees(g), n = g.n;
    const X = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j) continue;
      if (kind === 'DS') { X[i][j] = d[i] + d[j]; continue; }
      if (kind === 'DSS') { X[i][j] = d[i] * d[i] + d[j] * d[j]; continue; }
      if (!A[i][j]) continue;
      X[i][j] = kind === 'M' ? Math.max(d[i], d[j]) : kind === 'm' ? Math.min(d[i], d[j])
        : kind === 'R' ? 1 / Math.sqrt(d[i] * d[j]) : kind === 'SC' ? 1 / Math.sqrt(d[i] + d[j])
          : kind === 'Z1' ? d[i] + d[j] : d[i] * d[j];
    }
    return X;
  };

  // ---- the eigensolver itself, against the closed forms for paths and cycles.
  {
    let worstP = 0, worstC = 0;
    for (let n = 3; n <= 12; n++) {
      const want = [];
      for (let k = 1; k <= n; k++) want.push(2 * Math.cos((k * Math.PI) / (n + 1)));
      want.sort((a, b) => a - b);
      const got = symEigen(adjacency(pathGraph(n))).values.slice().sort((a, b) => a - b);
      for (let i = 0; i < n; i++) worstP = Math.max(worstP, Math.abs(got[i] - want[i]));
      const wantC = [];
      for (let k = 0; k < n; k++) wantC.push(2 * Math.cos((2 * k * Math.PI) / n));
      wantC.sort((a, b) => a - b);
      const gotC = symEigen(adjacency(cycleGraph(n))).values.slice().sort((a, b) => a - b);
      for (let i = 0; i < n; i++) worstC = Math.max(worstC, Math.abs(gotC[i] - wantC[i]));
    }
    check(`graph-spectra: path adjacency eigenvalues are 2 cos(k pi/(n+1)) for n = 3..12 (worst ${worstP.toExponential(1)})`, worstP < 1e-10);
    check(`graph-spectra: cycle adjacency eigenvalues are 2 cos(2 k pi/n) for n = 3..12 (worst ${worstC.toExponential(1)})`, worstC < 1e-10);
  }

  // ---- a bank of connected graphs, used by the checks below.
  const bank = [pathGraph(5), pathGraph(7), cycleGraph(9), completeGraph(6), starGraph(8), petersenGraph(), gridGraph(3, 4), barbellGraph(4)];
  for (let s = 1; s <= 30; s++) bank.push(randomGraph(11, 0.35, s));
  const conn = bank.filter(connected);

  // ---- the Randic matrix: spectral radius exactly 1 on any connected graph, energy of K_n exactly 2.
  {
    let worst = 0;
    for (const g of conn) worst = Math.max(worst, Math.abs(rho(dmat(g, 'R')) - 1));
    check(`graph-spectra: the Randic spectral radius is exactly 1 on all ${conn.length} connected graphs (worst ${worst.toExponential(1)})`, worst < 1e-12);
    for (const n of [2, 3, 5, 9, 12]) h.near(`graph-spectra: Randic energy of K${n} = 2 exactly`, energy(dmat(completeGraph(n), 'R')), 2, 1e-10);
  }

  // ---- the two closed-form looseness ratios of the Theorem 3.1 energy bound.
  for (let n = 3; n <= 12; n++) {
    const d = n - 1;
    h.rel(`graph-spectra: Theorem 3.1 bound over maximum-degree energy of K${n} = n/2`, (n * d * d) / energy(dmat(completeGraph(n), 'M')), n / 2, 1e-9);
    h.rel(`graph-spectra: Theorem 3.1 bound over maximum-degree energy of the star on ${n} = n sqrt(n-1)/2`, (n * d * d) / energy(dmat(starGraph(n), 'M')), (n * Math.sqrt(d)) / 2, 1e-9);
  }

  // ---- Theorems 2.5 and 2.6 are not approximations: they are the extreme row sums, exactly.
  {
    let w5 = 0, w6 = 0;
    for (const g of conn) {
      const d = degrees(g), n = g.n, mE = g.edges.length, D = Math.max(...d), de = Math.min(...d), S2 = sum(d.map((x) => x * x));
      const r5 = dmat(g, 'DS').map((r) => sum(r)), r6 = dmat(g, 'DSS').map((r) => sum(r));
      w5 = Math.max(w5, Math.abs(Math.max(...r5) - (D * (n - 2) + 2 * mE)), Math.abs(Math.min(...r5) - (de * (n - 2) + 2 * mE)));
      w6 = Math.max(w6, Math.abs(Math.max(...r6) - (D * D * (n - 1) + (S2 - D * D))), Math.abs(Math.min(...r6) - (de * de * (n - 1) + (S2 - de * de))));
    }
    check(`graph-spectra: the Theorem 2.5 bounds equal the extreme row sums of the degree sum matrix exactly (worst ${w5})`, w5 === 0);
    check(`graph-spectra: the Theorem 2.6 bounds equal the extreme row sums of the degree square sum matrix exactly (worst ${w6})`, w6 === 0);
    // and the interval always contains the spectral radius
    let ok = true;
    for (const g of conn) {
      const X = dmat(g, 'DS'), r = X.map((row) => sum(row));
      const v = rho(X);
      if (v < Math.min(...r) - 1e-9 || v > Math.max(...r) + 1e-9) ok = false;
    }
    check('graph-spectra: the degree sum spectral radius lies in that interval on every graph in the bank', ok);
  }

  // ---- the counterexamples, pinned in both directions.
  {
    const nbr = (g, i) => { const A = adjacency(g), d = degrees(g); return sum(d.map((x, j) => (A[i][j] ? x : 0))); };
    h.near('graph-spectra: minimum degree matrix of P5 has spectral radius exactly 3', rho(dmat(pathGraph(5), 'm')), 3, 1e-10);
    h.near('graph-spectra: minimum degree matrix of P6 has spectral radius 3.3234', rho(dmat(pathGraph(6), 'm')), 3.32341, 1e-4);
    // P6: the maximum degree 2 is attained four times; the neighbour-degree sum is 3 next to an end and 4 inside.
    const P6 = pathGraph(6), d6 = degrees(P6);
    const maxv6 = d6.map((_, i) => i).filter((i) => d6[i] === Math.max(...d6));
    const sums6 = maxv6.map((i) => nbr(P6, i));
    check(`graph-spectra: on P6 the neighbour-degree sum at a maximum-degree vertex is 3 or 4 (${sums6.join('/')})`, Math.min(...sums6) === 3 && Math.max(...sums6) === 4);
    check('graph-spectra: so the Theorem 2.2 upper bound fails on P6 for the smaller choice and holds for the larger', rho(dmat(P6, 'm')) > 3 && rho(dmat(P6, 'm')) < 4);
    h.near('graph-spectra: second Zagreb matrix of P6 has spectral radius 6.6468', rho(dmat(P6, 'Z2')), 6.64682, 1e-4);
    check('graph-spectra: so the Theorem 2.8 upper bound fails on P6 for the smaller choice (2 x 3 = 6) and holds for the larger (2 x 4 = 8)', rho(dmat(P6, 'Z2')) > 6 && rho(dmat(P6, 'Z2')) < 8);
    const P7 = pathGraph(7);
    h.near('graph-spectra: first Zagreb matrix of P7 has spectral radius 7.1691', rho(dmat(P7, 'Z1')), 7.16913, 1e-4);
    check('graph-spectra: so the Theorem 2.7 upper bound fails on P7 for the smaller choice (4 + 3 = 7) and holds for the larger (4 + 4 = 8)', rho(dmat(P7, 'Z1')) > 7 && rho(dmat(P7, 'Z1')) < 8);
  }

  // ---- regular graphs: all eight of the paper's energy ratios collapse to one number, n lambda1 / E(A).
  {
    for (const [name, g, want] of [['C6', cycleGraph(6), 1.5], ['Petersen', petersenGraph(), 1.875], ['K7', completeGraph(7), 3.5]]) {
      const A = adjacency(g), base = (g.n * rho(A)) / energy(A);
      h.near(`graph-spectra: ${name} is regular, so n lambda1 / E(A) = ${want}`, base, want, 1e-9);
      let worst = 0;
      for (const k of ['M', 'm', 'R', 'SC', 'Z1', 'Z2']) { const X = dmat(g, k); worst = Math.max(worst, Math.abs((g.n * rho(X)) / energy(X) - base)); }
      check(`graph-spectra: ${name}, all six edge-supported ratios equal that one number (worst ${worst.toExponential(1)})`, worst < 1e-9);
    }
    // Petersen adjacency energy is 3 + 5 x 1 + 4 x 2 = 16 exactly.
    h.near('graph-spectra: Petersen adjacency energy = 16 exactly', energy(adjacency(petersenGraph())), 16, 1e-9);
    // K_n adjacency energy is exactly 2(n-1); the star on n vertices is exactly 2 sqrt(n-1).
    for (const n of [4, 7, 10]) h.near(`graph-spectra: K${n} adjacency energy = 2(n-1)`, energy(adjacency(completeGraph(n))), 2 * (n - 1), 1e-9);
    for (const n of [5, 10]) h.near(`graph-spectra: star on ${n} vertices, adjacency energy = 2 sqrt(n-1)`, energy(adjacency(starGraph(n))), 2 * Math.sqrt(n - 1), 1e-9);
  }
};

// Figures for src/blog/discoveries/heisenberg-ring-cluster-hartree-fock-energies-reproduced.md, made with the maths of
// the Spin chains tool (src/lib/sci/spin-chains.ts: exact diagonalisation of Heisenberg chains and rings). The
// cluster Hartree-Fock loop adds a Neel mean field on the two end spins of the tool's own cluster Hamiltonian.
// Run: node scripts/blog-figures/heisenberg-ring-cluster-hartree-fock-energies-reproduced.mjs
import fs from 'node:fs';
import * as SC from '../../src/lib/sci/spin-chains.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/heisenberg-ring-cluster-hartree-fock-energies-reproduced.md', import.meta.url);

// Paper: Ghassemi Tabrizi, S. and Jimenez-Hoyos, C. A. (2023), Condensed Matter 8(1): 18,
// doi:10.3390/condmat8010018 (CC BY 4.0). H = sum_{i<j} J_ij s_i . s_j with J = 1 for nearest neighbours.
const PAPER_HF = { 2: -0.75, 3: -1.1284, 6: -2.4936 };
const BETHE = 0.25 - Math.log(2);

const model = (L, periodic) => SC.modelFrom(0.5, L, periodic, { Jx: 1, Jy: 1, Jz: 1 });
const exact = (L, periodic) => SC.analyse(model(L, periodic), { k: 1 }).e0;

// --- exact energies with the tool
const QS = [2, 3, 4, 5, 6, 7, 8];
const openE = Object.fromEntries(QS.map((q) => [q, exact(q, false)]));
const RINGS = [6, 8, 10, 12, 14, 16];
const ringE = Object.fromEntries(RINGS.map((N) => [N, exact(N, true)]));
console.log('open chains:', QS.map((q) => `${q}:${openE[q].toFixed(6)}`).join(' '));
console.log('rings per site:', RINGS.map((N) => `${N}:${(ringE[N] / N).toFixed(6)}`).join(' '));
console.log('Bethe 1/4 - ln 2 =', BETHE.toFixed(6));

/** Cluster Hartree-Fock energy per cluster for a ring of open clusters of q spins, with the neighbouring
 * clusters' moments reversed (the Neel arrangement). Self-consistent: the cluster state is the ground state of
 * h - m_last s_1z - m_1 s_qz, and E = <h> - m_1 m_last. Our own extension of the tool's Hamiltonian. */
function clusterHF(q, m0) {
  const B = SC.makeBasis(0.5, q, null), H0 = SC.buildH(model(q, false), B);
  const szOf = (i) => { const v = new Float64Array(B.n); for (let r = 0; r < B.n; r++) v[r] = (Math.floor(B.states[r] / 2 ** (q - 1 - i)) % 2) === 0 ? 0.5 : -0.5; return v; };
  const z1 = szOf(0), zq = szOf(q - 1);
  let m1 = m0, mq = m0, E = 0;
  for (let it = 0; it < 400; it++) {
    const H = { ...H0, diag: Float64Array.from(H0.diag) };
    for (let r = 0; r < H.n; r++) H.diag[r] += -mq * z1[r] - m1 * zq[r];
    let nrm = 0; for (let r = 0; r < H.n; r++) { let s = Math.abs(H.diag[r]); for (let k = H.ptr[r]; k < H.ptr[r + 1]; k++) s += Math.abs(H.val[k]); nrm = Math.max(nrm, s); }
    H.norm = nrm;
    const psi = SC.lowest(H, 1, true, 7, 2000).vectors[0];
    let n1 = 0, nq = 0, hh = 0;
    for (let r = 0; r < H.n; r++) { n1 += psi[r] * psi[r] * z1[r]; nq += psi[r] * psi[r] * zq[r]; }
    const y = new Float64Array(H0.n); SC.matvec(H0, psi, y);
    for (let r = 0; r < H0.n; r++) hh += psi[r] * y[r];
    m1 = 0.5 * n1 + 0.5 * m1; mq = 0.5 * nq + 0.5 * mq;
    E = hh - m1 * mq;
  }
  return { E, m1, mq };
}
const HF = {};
for (const q of [2, 3, 4, 5, 6, 7]) {
  const a = clusterHF(q, 0.4), b = clusterHF(q, 0);
  HF[q] = a.E < b.E - 1e-9 ? a : b;
  console.log(`cluster HF q=${q}: E/Q = ${HF[q].E.toFixed(6)} (paper ${PAPER_HF[q] ?? '-'}), end moments ${HF[q].m1.toFixed(4)}, ${HF[q].mq.toFixed(4)}, open-chain exact ${openE[q].toFixed(6)}`);
}

// How much of the correlation energy each cluster choice already holds, for the N = 12 ring.
const N = 12, neel = -N / 4;
for (const q of [2, 3, 4, 6]) {
  const e = (HF[q].E * N) / q;
  console.log(`N=12, q=${q}: E_HF = ${e.toFixed(6)}, captured ${(100 * (e - neel) / (ringE[12] - neel)).toFixed(1)} % of the correlation energy`);
}

// --- Figure 1: energy per spin against cluster size
const qs = [2, 3, 4, 5, 6, 7];
const fig1 = chart({
  title: 'Energy per spin: cluster Hartree–Fock against exact',
  xLabel: 'Spins per cluster, q', yLabel: 'Energy per spin (units of J)',
  desc: 'Cluster Hartree-Fock energy per spin against cluster size, with the exact open-chain energy per spin, the exact ring value and the Neel reference. Odd clusters sit below the isolated-chain line.',
  xDomain: [1.7, 7.3], yDomain: [-0.48, -0.22],
  xTicks: qs,
  series: [
    { name: 'Cluster Hartree–Fock', x: qs, y: qs.map((q) => HF[q].E / q), kind: 'dots', size: 3.6 },
    { name: 'Isolated open chain', x: qs, y: qs.map((q) => openE[q] / q), kind: 'dots', size: 3.6, colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: ringE[16] / 16, text: 'exact ring, N = 16' }, { y: -0.25, text: 'Néel reference, −s²' }],
});

// --- Figure 2: ring energy per site against 1/N
const fig2 = chart({
  title: 'Heisenberg ring: energy per site towards the Bethe limit',
  xLabel: '1 / N', yLabel: 'Energy per site (units of J)',
  desc: 'Exact ground-state energy per site of Heisenberg rings from 6 to 16 spins against the inverse ring size, approaching one quarter minus the natural log of two.',
  xDomain: [0, 0.18], yDomain: [-0.47, -0.43],
  series: [
    { name: 'Exact rings, N = 6 to 16', x: RINGS.map((n) => 1 / n), y: RINGS.map((n) => ringE[n] / n), kind: 'dots', size: 3.6 },
    { name: '1/4 − ln 2 (infinite chain)', x: [0, 0.18], y: [BETHE, BETHE], kind: 'line', colour: 'var(--c-tools)', dash: '5 4' },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'clusters', figure(fig1, 'Figure 1. Cluster Hartree–Fock energy per spin (large dots) against the exact ground-state energy per spin of the same cluster in isolation (small dots), from the Spin chains tool. For even clusters the two coincide; for odd clusters the mean field pulls the energy down.'));
md = inject(md, 'rings', figure(fig2, 'Figure 2. Exact ground-state energy per site of Heisenberg rings of 6 to 16 spins, worked out with the Spin chains tool, against the inverse ring size. The dashed line is the exact infinite-chain value, one quarter minus the natural logarithm of two.'));
fs.writeFileSync(ART, md);
console.log('fig1', fig1.length, 'bytes; fig2', fig2.length, 'bytes');

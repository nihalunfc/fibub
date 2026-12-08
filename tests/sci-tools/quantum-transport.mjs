// quantum-transport paper test (builder 13b, 2026-12-08).
// Richter et al. (2025), arXiv 2410.17786: HgTe QPC simulation, a = 2 nm, m = 0.06 m0, B = 5 T, magnetic length 11.47 nm. The flux per plaquette is B a^2 / (h/e) = 0.004836;
//   in a wide wire the number of open channels at E = nu hbar omega_c (hbar omega_c = 4 pi phi t) is nu.
// Osuala et al. (2023), arXiv 2309.06412: Aharonov-Bohm period h/e (34.5 mT for an area of about 1.2e-13 m^2); Assi et al. (2026), arXiv 2611.28786: conductance period one flux quantum.
import * as Q from '../../src/lib/sci/quantum-transport.ts';

export default async (check, h) => {
  const hbar = 1.054571817e-34, e = 1.602176634e-19, B = 5, a = 2e-9;
  h.near('magnetic length at 5 T is 11.47 nm', Math.sqrt(hbar / (e * B)) * 1e9, 11.47, 0.01);
  const phi = (B * a * a) / (2 * Math.PI * hbar / e), wc = 4 * Math.PI * phi;
  h.near('flux per plaquette at 5 T, a = 2 nm', phi, 0.004836, 1e-6);
  const D = Q.buildDevice({ shape: 'wire', L: 14, W: 60, phi });
  for (const nu of [1, 2, 3, 4]) h.near(`wide wire at E = ${nu} hbar omega_c carries ${nu} Landau channels`, Q.transmission(D, nu * wc, 1e-8, false).T, nu, 0.02);
  // Aharonov-Bohm ring: the conductance period is one flux quantum through the enclosed area, not half of one
  const pr = Q.PRESETS.find((p) => p.id === 'ring'), n = 150, top = 0.03, G = Array.from({ length: n }, (_, i) => Q.transmission(Q.buildDevice({ ...pr.p, phi: (i * top) / n }), pr.E, 1e-8, false).T);
  const m = G.reduce((s, v) => s + v, 0) / n; let best = 0, bk = 0;
  for (let k = 2; k <= 60; k++) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const t = (2 * Math.PI * k * i) / n; re += (G[i] - m) * Math.cos(t); im += (G[i] - m) * Math.sin(t); } if (Math.hypot(re, im) > best) { best = Math.hypot(re, im); bk = k; } }
  const period = top / bk, area = Math.PI * 9.5 ** 2; // mean radius of the ring
  check(`AB ring: strongest period ${period.toFixed(5)} is one flux quantum through the area of the mean circle (1/${area.toFixed(0)} = ${(1 / area).toFixed(5)}) within 15%`, Math.abs(period * area - 1) < 0.15);
};

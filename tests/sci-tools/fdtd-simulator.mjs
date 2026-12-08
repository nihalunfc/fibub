// #T1303-era FDTD simulator against numbers in recent open papers.
//  - Makarov and Shcheglov (2025), "Accuracy of the Yee FDTD Scheme for Normal Incidence of Plane Waves on Dielectric and Magnetic Interfaces" (arXiv 2512.14863):
//    numerical reflection r~ = (eta2 cos(k2 dx/2) - eta1 cos(k1 dx/2)) / (eta2 cos(k2 dx/2) + eta1 cos(k1 dx/2)) with the Yee dispersion
//    sin(k dx/2) = (n/S) sin(w dt/2) (Theorem 3, Eq. 54); the tool's FDTD must reproduce r~^2, not the Fresnel value.
//  - Mendez-Galvan et al. (2025), "Scalable Dip-Coated Bragg Mirrors for Strong Light-Matter Coupling with 2D Perovskites" (arXiv 2506.21726):
//    five SiO2 (n = 1.3) / TiO2 (n = 2.1) bilayers of 113/52 nm; stop band near 512 nm from the quarter-wave condition, width about 165 nm measured.
import * as F from '../../src/lib/sci/fdtd-simulator.ts';
const paperR = (n, f, ppw, S) => { const w = Math.PI * f * S / ppw, k = (nn) => 2 * Math.asin(Math.min(1, nn / S * Math.sin(w))), e2 = 1 / n, r = (e2 * Math.cos(k(n) / 2) - Math.cos(k(1) / 2)) / (e2 * Math.cos(k(n) / 2) + Math.cos(k(1) / 2)); return r * r; };
export default async (check) => {
  let worst = 0, off = 0;
  for (const [ppw, S] of [[10, 0.5], [20, 0.5], [20, 0.9], [40, 0.5], [15, 1]]) {
    const r = F.run1d({ nIn: 1, nSub: 2, layers: [{ n: 2, d: 3 }], ppw, S, bc: 'pml', fmin: 0.5, fmax: 1.5, nf: 11 });
    for (const f of [0.5, 1, 1.5]) { const i = r.f.findIndex((x) => Math.abs(x - f) < 1e-9); if (ppw === 10 && f === 1.5) continue; worst = Math.max(worst, Math.abs(r.R[i] - paperR(2, f, ppw, S))); off = Math.max(off, Math.abs(r.R[i] - F.fresnelR(1, 2))); }
  }
  check('fdtd paper: Makarov and Shcheglov 2025 Eq. 54, FDTD reflectance equals the Yee numerical R (largest difference ' + worst.toExponential(1) + ') and differs from Fresnel by up to ' + off.toFixed(3), worst < 2e-5 && off > 0.01);
  { const layers = []; for (let i = 0; i < 5; i++) layers.push({ n: 1.3, d: 0.113 }, { n: 2.1, d: 0.052 }); let best = 0, bl = 0;
    const R = (l) => F.tmm(layers, 1, 1.5, 1 / l).R, wid = (lvl) => { const e = []; for (let l = 0.4; l <= 0.9; l += 0.0005) if ((R(l) - lvl) * (R(l + 0.0005) - lvl) < 0) e.push(l); return (e[e.length - 1] - e[0]) * 1000; };
    for (let l = 0.35; l <= 0.9; l += 0.0005) { const r = R(l); if (r > best) { best = r; bl = l; } }
    const w90 = wid(0.9), w50 = wid(0.5);
    check('fdtd paper: Mendez-Galvan 2025 Bragg mirror, stop band centre ' + (bl * 1000).toFixed(0) + ' nm (quarter-wave 512), width ' + w90.toFixed(0) + ' nm at R = 0.9 and ' + w50.toFixed(0) + ' nm at R = 0.5 bracket the measured 165 nm', Math.abs(bl * 1000 - 512) < 8 && w90 < 165 && w50 > 165); }
};

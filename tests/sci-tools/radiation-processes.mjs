// #T1747 Radiation processes, pinned to recent papers:
//  - arXiv:2407.00624 (W51 complex with LHAASO and Fermi-LAT, 2024): hadronic fit with naima, protons power law with cutoff, index 2.55, E_cut 385 TeV,
//    W_p = 1.3e50 erg above 1 GeV for d = 5.5 kpc and n_H = 100 cm^-3. The LHAASO spectrum fitted in the paper (dN/dE = 1.29e-15 (E/20 TeV)^-2.48 exp(-E/61 TeV) per cm2 s TeV)
//    is reproduced by the tool's pion decay to within 20 % from 1 to 100 TeV once the nuclear enhancement factor 1.8 (naima's default) is applied.
//  - arXiv:2601.18040 (W41 and G22.7-0.2, 2026): W_p = 3.2e47 erg in gas of 1.2e3 cm^-3 gives L_gamma = 8.27e34 erg/s for W41; the tool gives 7e34 to 8.7e34 erg/s over 0.1 GeV to 10 PeV
//    for proton indices 2.0 to 2.4 (the index and the band are not stated in the text we could read), so within 17 %.
import { distGrid, pionDecay, PC } from '../../src/lib/sci/radiation-processes.ts';

export default async (check) => {
  const TEV = 1.602176634, GEV = 1.602176634e-3, d = 5.5e3 * PC;
  const g = distGrid({ shape: 'cut', index: 2.55, Ec: 385 * TEV, Emin: GEV, Emax: 1e4 * TEV, W: 1.3e50 }, 20);
  for (const e of [1, 5, 20, 50]) { const E = e * TEV, L = pionDecay(g, 100, [E], 1.8)[0], dnde = (L / (E * E * 4 * Math.PI * d * d)) * TEV, ref = 1.29e-15 * Math.pow(e / 20, -2.48) * Math.exp(-e / 61.05);
    check(`radiation-processes: W51 hadronic model at ${e} TeV: ${dnde.toExponential(2)} against the fitted LHAASO spectrum ${ref.toExponential(2)} cm-2 s-1 TeV-1`, Math.abs(dnde / ref - 1) < 0.2); }
  for (const p of [2.0, 2.2, 2.4]) { const gg = distGrid({ shape: 'pl', index: p, Emin: GEV, Emax: 1e4 * TEV, W: 3.2e47 }, 20), E = Array.from({ length: 200 }, (_, i) => 0.1 * GEV * Math.pow(1e5 * TEV / (0.1 * GEV), i / 199)), L = pionDecay(gg, 1.2e3, E, 1); let s = 0;
    for (let i = 1; i < E.length; i++) s += 0.5 * (L[i] / E[i] + L[i - 1] / E[i - 1]) * (E[i] - E[i - 1]);
    check(`radiation-processes: W41 gamma-ray luminosity ${s.toExponential(2)} for index ${p} (paper 8.27e34 erg/s)`, Math.abs(s / 8.27e34 - 1) < 0.17); }
};

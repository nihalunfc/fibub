// invariant-mass paper test (builder 11, 2026-12-07): significance conversions and thresholds quoted in recent papers.
// CMS 2306.07164: local 6.5, 9.4, 4.1 sigma. LHCb 2411.19781 (CC BY 4.0): 5.3 sigma and 6.4 sigma. CMS 2602.02252: 7.7 sigma.
// ATLAS 2601.21361: 2.3 sigma local -> p0 = 0.0107.
import * as I from '../../src/lib/sci/invariant-mass.ts';

export default async (check) => {
  const near = (a, b) => Math.abs(a / b - 1) < 2e-3;
  check('pValue: 6.5 sigma = 4.016e-11, 9.4 sigma = 2.728e-21 (scipy norm.sf)', near(I.pValue(6.5), 4.016e-11) && near(I.pValue(9.4), 2.728e-21));
  check('pValue: 5.3 sigma = 5.79e-8 and 6.4 sigma = 7.77e-11 (LHCb Tcs0(2870))', near(I.pValue(5.3), 5.790e-8) && near(I.pValue(6.4), 7.769e-11));
  check('pValue: 2.3 sigma = 0.010724 (ATLAS 35-75 GeV excess)', near(I.pValue(2.3), 0.010724));
  // ATLAS arXiv:2612.11444 (CC BY 4.0, ArticlePipeline01 2026-12-20): mH 125.09 GeV; 87 % of the signal in 120-130 GeV.
  const p = Math.sqrt(125.09 ** 2 / 4 - I.PDG.muon ** 2);
  check('pairMass: two back-to-back muons of 62.54 GeV rebuild mH = 125.09 GeV', Math.abs(I.pairMass(I.fromPtEtaPhiM(p, 0, 0, I.PDG.muon), I.fromPtEtaPhiM(p, 0, Math.PI, I.PDG.muon)) - 125.09) < 1e-6);
  check('gaussCdf: sigma 3.30 GeV puts 87 % of a 125.09 GeV peak in 120-130 GeV', Math.abs(I.gaussCdf(130, 125.09, 3.301) - I.gaussCdf(120, 125.09, 3.301) - 0.87) < 1e-3);
  check('pValue: 4.3 sigma = 8.54e-6 (ATLAS H -> mu mu combined)', near(I.pValue(4.3), 8.540e-6));
};

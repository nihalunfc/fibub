// Cosmic history (#T2222, src/lib/sci/cosmic-history.ts): the time grid against the Cosmology calculator's ages,
// exact results for simple universes (closed matter crunch, de Sitter event horizon, Einstein–de Sitter growth),
// the start of acceleration in ΛCDM, a Big Rip time against a separate integral, and every model running.
import { history, cosmoFor, timeAt, progressAt } from '../../src/lib/sci/cosmic-history.ts';
import { DE_MODELS } from '../../src/lib/sci/darkenergy.ts';
import { cosmology, omegaR } from '../../src/lib/sci/cosmo.ts';

export default async (check) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1e-12, Math.abs(b));
  const base = { H0: 67.66, Om: 0.3111, Or: omegaR(67.66) };
  const HG = 977.792;
  for (const m of DE_MODELS) {
    const c = cosmoFor(m.id, base), s = history(c);
    check(`cosmic history: ${m.short} age matches the calculator`, near(s.t0, cosmology(c, 0).age0, 2e-4));
    check(`cosmic history: ${m.short} chapters run in order`, s.chapters.every((k, i) => k.t1 > k.t0 && (i === 0 || k.t0 >= s.chapters[i - 1].t1)));
    check(`cosmic history: ${m.short} today state has a = 1`, near(s.at(s.t0).a, 1, 1e-3));
    const p = 4.37; check(`cosmic history: ${m.short} play bar maps back`, near(progressAt(s, timeAt(s, p)), p, 1e-6));
  }
  // Particle horizon today = comoving distance to the Big Bang.
  { const c = cosmoFor('lcdm', base), s = history(c), now = s.at(s.t0);
    check('cosmic history: particle horizon today = comoving distance to z = 1e8', near(now.dPH, cosmology(c, 1e8).dc, 3e-3));
    check('cosmic history: ΛCDM fate is a Big Freeze', s.fate === 'freeze' && !Number.isFinite(s.tEnd));
    const acc = s.events.find((e) => e.id === 'acc');
    const c2 = { H0: 70, Om: 0.3, OL: 0.7, Or: 0 }, s2 = history(c2), a2 = s2.events.find((e) => e.id === 'acc');
    check('cosmic history: ΛCDM acceleration starts at a = (Ωm/2ΩΛ)^(1/3)', near(a2.z, 1 / Math.cbrt(0.3 / 1.4) - 1, 4e-3) && acc);
    check('cosmic history: ΛCDM growth rate f ≈ Ωm^0.55 today', (() => { const h = 1e-3; const f = (Math.log(s2.growth(h)) - Math.log(s2.growth(-h))) / (2 * h); return near(f, 0.3 ** 0.55, 0.01); })());
  }
  // Einstein–de Sitter: age 2/(3H0), growth D = a.
  { const s = history({ H0: 70, Om: 1, OL: 0, Or: 0 });
    check('cosmic history: Einstein–de Sitter age = 2/(3 H0)', near(s.t0, (2 / 3) * HG / 70, 1e-4));
    check('cosmic history: Einstein–de Sitter growth D = a', near(s.growth(Math.log(0.25)), 0.25, 2e-3));
    check('cosmic history: Einstein–de Sitter coasts forever', s.fate === 'coast'); }
  // Closed matter universe Ω0 = 2: Big Crunch at π Ω0 / (H0 (Ω0 − 1)^(3/2)) = 2π/H0.
  { const s = history({ H0: 70, Om: 2, OL: 0, Or: 0 });
    check('cosmic history: closed matter universe crunches at 2π/H0', s.fate === 'crunch' && near(s.tEnd, (2 * Math.PI * HG) / 70, 2e-3));
    check('cosmic history: largest size at a = Ω0/(Ω0 − 1) = 2', near(Math.exp(s.xMax), 2, 1e-6));
    check('cosmic history: crunch is the Big Bang run backwards', near(s.at(s.tEnd - 1).a, s.at(1).a, 2e-3) && s.at(s.tEnd - 1).collapsing); }
  // de Sitter-like (almost no matter): comoving event horizon today = c/H0.
  { const s = history({ H0: 70, Om: 1e-7, OL: 1 - 1e-7, Or: 0 });
    check('cosmic history: de Sitter event horizon = c/H0', near(s.at(s.t0).dEH, 299792.458 / 70, 2e-3)); }
  // Big Rip: phantom w = −1.5 with matter; rip time against a separate integral ∫ da/(a H) in u = 1/a.
  { const c = { H0: 70, Om: 0.3, OL: 0.7, Or: 0, de: { model: 'wcdm', p: [-1.5] } }, s = history(c);
    // t_rip − t0 = (1/H0) ∫ from 0 to 1 du / (u E(1/u)), E² = Ωm u^-3... with a = 1/u: E² = Ωm/a³ + ΩΛ a^1.5.
    let I = 0; const N = 200000; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, a = 1 / u; I += (1 / N) / (u * Math.sqrt(0.3 / a ** 3 + 0.7 * a ** 1.5)); }
    check('cosmic history: w = −1.5 Big Rip time matches a direct integral', s.fate === 'rip' && near(s.tEnd - s.t0, I * HG / 70, 3e-3));
    const mw = s.events.find((e) => e.id === 'rip-mw');
    check('cosmic history: Milky Way torn apart ~60 Myr before the Rip (CKW 2003)', mw && near(s.tEnd - mw.t, 0.23 * Math.sqrt(7) / (3 * Math.PI), 1e-6)); }
  // Planck 2018 constant w = −1.03 rips; DESI DR2 + DES-SN5YR stops accelerating in the future.
  { const s = history(cosmoFor('planck18-w', base)); check('cosmic history: Planck 2018 w = −1.03 ends in a Big Rip after a few hundred Gyr', s.fate === 'rip' && s.tEnd > 200 && s.tEnd < 800); }
  { const s = history(cosmoFor('desi2-y5', base)); check('cosmic history: DESI DR2 CPL fit, taken literally, stops accelerating later', s.fate === 'coast' && s.events.some((e) => e.id === 'acc-end' && e.t > s.t0)); }
  { const s = history(cosmoFor('linear', base)); check('cosmic history: linear-z model warns about its early universe', s.warn.length === 1); }
};

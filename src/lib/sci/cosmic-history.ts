// The whole life of a Friedmann universe, from the hot Big Bang to its far future, for any background the
// Cosmology calculator accepts (matter, radiation, curvature and one of the dark energy models in darkenergy.ts).
// Everything here is worked out from the Friedmann equation; the very early events (before about one second)
// and a few astrophysical milestones are standard textbook values, and each event says which it is.
//
// Units: H0 in km/s/Mpc, times in Gyr, comoving distances in Mpc. The time grid is built in x = ln a:
// dt = dx / H(x). Terms are kept in logs so steep dark energy models (phantom fits with w → −∞) neither
// overflow nor give NaN.
import { DE_BY_ID } from './darkenergy.ts';
import type { Cosmo } from './cosmo.ts';

export const HUBBLE_GYR = 3.0856775814913673e19 / 3.15576e16; // 977.79: 1/H0 in Gyr for H0 in km/s/Mpc
export const GYR_S = 3.15576e16;
const C_KMS = 299792.458;
export const T_CMB = 2.7255;

/** ln(rho_DE(a)/rho_DE0). The Doran–Robbers early dark energy form is written for the past only (its Ωe term
 *  turns negative for a > 1), so in the future it continues as constant w = w0. */
export function lnF(c: Cosmo, a: number): number {
  if (!c.de || c.OL === 0) return 0;
  const m = DE_BY_ID[c.de.model];
  if (!m) throw new Error(`Unknown dark energy model ${c.de.model}`);
  if (m.id === 'ede' && a > 1) return -3 * (1 + c.de.p[0]) * Math.log(a);
  return m.lnf(a, c.de.p, c);
}
/** Equation of state of dark energy, w = −1 − (1/3) d ln rho / d ln a. */
export function wDE(c: Cosmo, a: number) {
  if (!c.de) return -1;
  const m = DE_BY_ID[c.de.model];
  if (m.w && !(m.id === 'ede')) return m.w(a, c.de.p);
  const h = 1e-4;
  return -1 - (lnF(c, a * Math.exp(h)) - lnF(c, a * Math.exp(-h))) / (6 * h);
}

/** E² = H²/H0² at x = ln a, as e^M · s (so it cannot overflow), with each part's fraction of the critical density. */
export function e2(c: Cosmo, x: number) {
  const Ok = 1 - c.Om - c.OL - c.Or;
  const L = [c.Or > 0 ? Math.log(c.Or) - 4 * x : -Infinity, c.Om > 0 ? Math.log(c.Om) - 3 * x : -Infinity, c.OL > 0 ? Math.log(c.OL) + lnF(c, Math.exp(x)) : -Infinity];
  const kTerm = Math.abs(Ok) > 1e-12 ? Ok * Math.exp(-2 * x) : 0;
  let M = Math.max(...L);
  if (!Number.isFinite(M)) M = Math.log(Math.abs(kTerm) || 1);
  const parts = L.map((l) => Math.exp(l - M)), k = kTerm * Math.exp(-M);
  const s = parts[0] + parts[1] + parts[2] + k;
  return { M, s, r: parts[0] / s, m: parts[1] / s, de: parts[2] / s, k: k / s, huge: M > 600 };
}
/** 1/E at x, or 0 where H has run off to infinity. */
const invE = (c: Cosmo, x: number) => { const v = e2(c, x); return v.s > 0 ? Math.exp(-v.M / 2) / Math.sqrt(v.s) : NaN; };

/** Deceleration parameter q = −ä a / ȧ² = Ωr + Ωm/2 + Ω_DE (1 + 3w)/2. */
export function qAt(c: Cosmo, x: number) {
  const v = e2(c, x);
  return v.r + v.m / 2 + (v.de * (1 + 3 * wDE(c, Math.exp(x)))) / 2;
}

export type FateKind = 'freeze' | 'coast' | 'rip' | 'crunch';
export type Ev = {
  id: string; name: string; t: number; how: 'computed' | 'standard' | 'schematic' | 'local'; text: string;
  /** Redshift (as seen from today), where it means something. */
  z?: number;
};
export type Chapter = { id: string; name: string; t0: number; t1: number; mode: 'log' | 'lin' | 'end'; text: string };
export type State = {
  t: number; a: number; z: number; T: number; H: number; r: number; m: number; de: number; k: number; w: number; q: number;
  D: number; dEH: number; dPH: number; collapsing: boolean;
};

const SEC = 1 / GYR_S; // one second in Gyr
const lerp = (xs: ArrayLike<number>, ys: ArrayLike<number>, v: number) => {
  // xs increasing
  const n = xs.length;
  if (v <= xs[0]) return ys[0];
  if (v >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= v) lo = mid; else hi = mid; }
  const f = (v - xs[lo]) / (xs[hi] - xs[lo] || 1);
  return ys[lo] + f * (ys[hi] - ys[lo]);
};

/**
 * Builds the history. `window` is how far to follow a universe that never ends (Gyr after the Big Bang);
 * a Rip or Crunch is followed to the end.
 */
export function history(c: Cosmo, opts: { window?: number; dx?: number } = {}) {
  if (!(c.H0 > 0)) throw new Error('H0 must be above zero');
  const tH = HUBBLE_GYR / c.H0, dx = opts.dx ?? 0.004;
  const X0 = -36; // a = 2.3e-16: deep in the radiation era (or matter era with no radiation)
  // Past: check H² > 0 all the way back (no bounce).
  for (let x = 0; x > X0; x -= 0.25) if (!(e2(c, x).s > 0)) throw new Error('This universe has no Big Bang: going back in time it bounces before it gets hot. Check Ωm and Ω_DE.');
  // Start: in the earliest era E ∝ a^-n with n from the local slope, so t = 1/(n H).
  const slope = (x: number) => { const h = 1e-3; const A = e2(c, x + h), B = e2(c, x - h); return -((A.M + Math.log(A.s)) - (B.M + Math.log(B.s))) / (4 * h); };
  const xs: number[] = [], ts: number[] = [];
  let x = X0, t = invE(c, X0) / Math.max(0.5, slope(X0));
  // Particle horizon (comoving, in c/H0): ∫ dx / (a E), started the same way: a/(aE) ∝ a^(n−1) → e^-x invE /(n − 1).
  let ph = Math.exp(-X0) * invE(c, X0) / Math.max(0.5, slope(X0) - 1);
  const phs: number[] = [];
  xs.push(x); ts.push(t); phs.push(ph);
  const f = (xx: number) => invE(c, xx);
  const g = (xx: number) => Math.exp(-xx) * invE(c, xx);
  // March to today with Simpson steps.
  const step = (x1: number, h: number) => {
    const fa = f(x1), fm = f(x1 + h / 2), fb = f(x1 + h);
    const ga = g(x1), gm = g(x1 + h / 2), gb = g(x1 + h);
    return [(h / 6) * (fa + 4 * fm + fb), (h / 6) * (ga + 4 * gm + gb)];
  };
  const nPast = Math.round(-X0 / dx), hP = -X0 / nPast;
  for (let i = 0; i < nPast; i++) { const [dt, dp] = step(x, hP); x = X0 + (i + 1) * hP; t += dt; ph += dp; xs.push(x); ts.push(t); phs.push(ph); }
  const iToday = xs.length - 1, t0 = t;
  // Future: until H runs away (rip), H² reaches zero (turnaround), x = 80 or the time window is passed.
  const tCapH = Math.max(1.5 * t0, ((opts.window ?? 150) / tH) * 1.05, 0);
  const XMAX = 80;
  let fate: FateKind = 'freeze', tEndH = Infinity, xMax = NaN;
  let stop = '';
  while (x < XMAX) {
    let h = dx * 2;
    const v1 = e2(c, x + h);
    if (!(v1.s > 0)) {
      // Turnaround between x and x + h: find it, then add the tail ∫ dx / E ≈ 2 (xmax − x)/E(x) near the turning point.
      let lo = x, hi = x + h;
      for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (e2(c, mid).s > 0) lo = mid; else hi = mid; }
      xMax = hi;
      const tail = (2 * (xMax - x)) * f(x), ptail = (2 * (xMax - x)) * g(x);
      t += tail; ph += ptail; x = xMax; xs.push(x); ts.push(t); phs.push(ph);
      stop = 'turn'; break;
    }
    if (v1.huge) { stop = 'huge'; break; }
    const [dt, dp] = step(x, h);
    x += h; t += dt; ph += dp; xs.push(x); ts.push(t); phs.push(ph);
    if (t > tCapH * 40) { stop = 'cap'; break; }
  }
  // Local slope of ln E at the end: positive means H is growing (phantom), so a Big Rip.
  const sEnd = -slope(x);
  const qEnd = stop === 'turn' ? NaN : qAt(c, x);
  if (stop === 'turn') { fate = 'crunch'; tEndH = 2 * t; }
  else if (stop === 'huge' || sEnd > 1e-4) { fate = 'rip'; tEndH = t + (stop === 'huge' ? 0 : f(x) / sEnd); }
  else fate = qEnd < 0 ? 'freeze' : 'coast';
  const tEnd = tEndH * tH;
  // Event horizon (comoving, in c/H0) from each x: ∫ from x to ∞ of dx/(aE). It exists only if the universe
  // ends up accelerating (or rips); then the tail beyond the grid is e^-x/(E (1 + s)).
  const nF = xs.length;
  const eh = new Float64Array(nF);
  if (fate === 'freeze' || fate === 'rip') {
    let acc = fate === 'rip' && stop === 'huge' ? 0 : g(x) / Math.max(1e-9, 1 + sEnd);
    eh[nF - 1] = acc;
    for (let i = nF - 2; i >= 0; i--) { const [, dp] = step(xs[i], xs[i + 1] - xs[i]); acc += dp; eh[i] = acc; }
  } else eh.fill(Infinity);
  // Linear growth of structure, D(a): D'' + (2 + dlnE/dx) D' = (3/2) Ωm(a) D in x = ln a, from the matter era
  // (a = 1e-3, D = a) on; normalised to 1 today. Radiation's small effect on the start is left out.
  const gx: number[] = [], gD: number[] = [];
  {
    const xg0 = Math.log(1e-3), xg1 = Math.min(12, stop === 'turn' ? xMax - 1e-3 : x);
    let D = Math.exp(xg0), Dp = D, xx = xg0;
    const acc = (xa: number, d: number, dp: number) => { const v = e2(c, xa); return -(2 - slope(xa)) * dp + 1.5 * v.m * d; };
    const hh = 0.01;
    gx.push(xx); gD.push(D);
    while (xx < xg1) {
      const h = Math.min(hh, xg1 - xx);
      const k1d = Dp, k1v = acc(xx, D, Dp);
      const k2d = Dp + (h / 2) * k1v, k2v = acc(xx + h / 2, D + (h / 2) * k1d, Dp + (h / 2) * k1v);
      const k3d = Dp + (h / 2) * k2v, k3v = acc(xx + h / 2, D + (h / 2) * k2d, Dp + (h / 2) * k2v);
      const k4d = Dp + h * k3v, k4v = acc(xx + h, D + h * k3d, Dp + h * k3v);
      D += (h / 6) * (k1d + 2 * k2d + 2 * k3d + k4d); Dp += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v); xx += h;
      if (!Number.isFinite(D)) break;
      gx.push(xx); gD.push(D);
    }
    const D0 = lerp(gx, gD, 0); for (let i = 0; i < gD.length; i++) gD[i] /= D0;
  }
  const growth = (xa: number) => (xa < gx[0] ? Math.exp(xa) / Math.exp(gx[0]) * gD[0] : lerp(gx, gD, xa));
  // Time in Gyr against x, on the expanding branch; the crunch mirrors it (H² depends on a only).
  const tG = ts.map((v) => v * tH);
  const tTurn = stop === 'turn' ? tG[nF - 1] : NaN;
  const tAtX = (xa: number) => lerp(xs, tG, xa);
  const DH = C_KMS / c.H0;

  /** The state of the universe at time tg (Gyr after the Big Bang). */
  function at(tg: number): State {
    let collapsing = false, tt = tg;
    if (fate === 'crunch' && tg > tTurn) { collapsing = true; tt = Math.max(2 * tTurn - tg, 1e-60); }
    let xa: number;
    if (tt < tG[0]) {
      // Before the grid: radiation (or matter) era power law.
      const n = Math.max(1, slope(xs[0]));
      xa = xs[0] + Math.log(tt / tG[0]) / n;
    } else xa = lerp(tG, xs, Math.min(tt, tG[nF - 1]));
    if (fate === 'rip' && tg > tG[nF - 1]) xa = xs[nF - 1];
    const a = Math.exp(xa), v = e2(c, xa);
    const E = v.s > 0 ? Math.exp(v.M / 2) * Math.sqrt(v.s) : 0;
    const ehv = xa >= xs[nF - 1] ? eh[nF - 1] : lerp(xs, eh, xa);
    return {
      t: tg, a, z: 1 / a - 1, T: T_CMB / a, H: (collapsing ? -1 : 1) * c.H0 * E,
      r: v.r, m: v.m, de: v.de, k: v.k, w: wDE(c, a), q: qAt(c, xa), D: growth(xa),
      dEH: collapsing || !Number.isFinite(ehv) ? Infinity : ehv * DH, dPH: (xa < xs[0] ? phs[0] * Math.exp(xa - xs[0]) : lerp(xs, phs, xa)) * DH,
      collapsing,
    };
  }

  // ---- Events ----
  const ev: Ev[] = [];
  const tz = (z: number) => tAtX(-Math.log(1 + z));
  const add = (e: Ev) => { if (Number.isFinite(e.t) && e.t > 0) ev.push(e); };
  add({ id: 'planck', name: 'Planck time', t: 5.39e-44 * SEC, how: 'schematic', text: 'About 10⁻⁴³ s. Before this, gravity itself needs a quantum theory nobody has yet; the clock starts here by convention.' });
  add({ id: 'inflation', name: 'Inflation ends', t: 1e-32 * SEC, how: 'schematic', text: 'A leading idea, not computed here: a burst of exponential expansion, perhaps between 10⁻³⁶ and 10⁻³² s, smooths and flattens space and stretches quantum ripples into the seeds of galaxies. Its energy turns into a hot soup of particles: the hot Big Bang.' });
  add({ id: 'electroweak', name: 'Electroweak transition', t: 1e-11 * SEC, how: 'standard', text: 'At about 10¹⁵ K the Higgs field switches on, and W and Z bosons and the other particles get their masses.' });
  add({ id: 'hadrons', name: 'Quarks form protons and neutrons', t: 2e-5 * SEC, how: 'standard', text: 'At about 2 × 10¹² K (150 MeV) the quark–gluon plasma condenses into protons, neutrons and other hadrons.' });
  add({ id: 'neutrinos', name: 'Neutrinos decouple', t: 1 * SEC, how: 'standard', text: 'At about 10¹⁰ K neutrinos stop interacting and stream freely; they are still all around us as a cosmic neutrino background at 1.95 K. Soon after, electrons and positrons annihilate, heating the photons.' });
  const tBBN = tz(9e8 / T_CMB - 1);
  add({ id: 'bbn', name: 'First nuclei', t: tBBN, z: 9e8 / T_CMB - 1, how: 'computed', text: 'At about 9 × 10⁸ K deuterium survives, and within minutes almost all free neutrons end up in helium-4: about a quarter of the mass in helium, the rest hydrogen, with traces of deuterium, helium-3 and lithium-7.' });
  const tBBNend = tz(3e8 / T_CMB - 1);
  add({ id: 'bbn-end', name: 'Nucleosynthesis ends', t: tBBNend, z: 3e8 / T_CMB - 1, how: 'computed', text: 'By about 3 × 10⁸ K the universe is too cool and thin for nuclei to fuse. The mix of light elements is set until stars form.' });
  // Radiation–matter equality: where rho_r = rho_m, a = Or/Om.
  if (c.Or > 0 && c.Om > 0) { const aeq = c.Or / c.Om; add({ id: 'equality', name: 'Matter overtakes radiation', t: tAtX(Math.log(aeq)), z: 1 / aeq - 1, how: 'computed', text: 'Matter, which thins as 1/a³, now outweighs light, which thins as 1/a⁴. Dark matter clumps can start to grow.' }); }
  const zCMB = 1090;
  add({ id: 'cmb', name: 'The universe becomes transparent', t: tz(zCMB), z: zCMB, how: 'computed', text: 'At about 3,000 K electrons join nuclei to make neutral atoms (recombination), and light streams free. That light is the cosmic microwave background we see today.' });
  add({ id: 'stars', name: 'First stars', t: tz(25), z: 25, how: 'schematic', text: 'In the densest dark matter clumps, gas cools and the first stars ignite, roughly at z ≈ 20 to 30 according to simulations. The dark ages end.' });
  add({ id: 'reion', name: 'Reionization complete', t: tz(6), z: 6, how: 'standard', text: 'Ultraviolet light from early galaxies has ionized the gas between them again; quasar spectra show it finished by about z ≈ 6.' });
  add({ id: 'noon', name: 'Cosmic noon', t: tz(2), z: 2, how: 'standard', text: 'Galaxies form stars fastest around z ≈ 2 (Madau & Dickinson 2014); since then star formation has fallen about tenfold.' });
  if (t0 * tH > 4.6) add({ id: 'sun', name: 'The Sun forms', t: t0 * tH - 4.57, how: 'local', text: 'Our Sun and Earth form from a gas cloud in the Milky Way, 4.57 billion years before today (from meteorite ages; the same in every model).' });
  // Crossings of matter = dark energy, and of q = 0 (acceleration starts or stops), on the expanding branch.
  const last = stop === 'turn' ? nF - 2 : nF - 1;
  // Scan in steps of x, then pin each crossing down by bisection.
  const pin = (fn: (xx: number) => number, lo: number, hi: number) => { const s0 = Math.sign(fn(lo)); for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2; if (Math.sign(fn(mid)) === s0) lo = mid; else hi = mid; } return (lo + hi) / 2; };
  const dm = (xx: number) => { const v = e2(c, xx); return v.m - v.de; };
  const xStart = Math.log(1e-3);
  let jPrev = -1;
  for (let j = 0; j <= last; j += 5) {
    if (xs[j] < xStart) continue;
    if (jPrev < 0) { jPrev = j; continue; }
    const xa = xs[jPrev], xb = xs[j];
    const qa = qAt(c, xa), qb = qAt(c, xb), da = dm(xa), db = dm(xb);
    const mk = (fn: (xx: number) => number) => { const xx = pin(fn, xa, xb); return { xx, tt: tAtX(xx), z: Math.exp(-xx) - 1, future: tAtX(xx) > t0 * tH + 1e-9 }; };
    if (da > 0 && db <= 0) { const k = mk(dm); add({ id: k.future ? 'de-eq2' : 'de-eq', name: 'Dark energy overtakes matter', t: k.tt, z: k.z, how: 'computed', text: 'Dark energy now makes up more of the universe than matter does.' }); }
    if (da < 0 && db >= 0) { const k = mk(dm); add({ id: k.future ? 'de-fade' : 'm-eq', name: k.future ? 'Dark energy fades below matter' : 'Matter overtakes dark energy', t: k.tt, z: k.z, how: 'computed', text: k.future ? 'In this model dark energy thins faster than matter from here on (its w has climbed above 0), so matter rules again.' : 'Taken literally, this model\'s dark energy outweighed matter before this.' }); }
    const qf = (xx: number) => qAt(c, xx);
    if (qa > 0 && qb <= 0) { const k = mk(qf); add({ id: k.future ? 'acc2' : 'acc', name: 'Expansion starts to speed up', t: k.tt, z: k.z, how: 'computed', text: 'The push of dark energy beats the pull of matter: the expansion accelerates (q < 0). The 1998 supernova surveys discovered this.' }); }
    if (qa < 0 && qb >= 0) { const k = mk(qf); add({ id: 'acc-end', name: 'Acceleration ends', t: k.tt, z: k.z, how: 'computed', text: 'The expansion slows down again (q > 0) because dark energy has weakened.' }); }
    jPrev = j;
  }
  add({ id: 'today', name: 'Today', t: t0 * tH, z: 0, how: 'computed', text: 'Now. The age of the universe in this model.' });
  if (t0 * tH + 5 < tEnd) add({ id: 'sun-giant', name: 'The Sun becomes a red giant', t: t0 * tH + 5, how: 'local', text: 'In about 5 billion years the Sun runs out of hydrogen in its core and swells into a red giant (stellar physics, the same in every model).' });
  // Virgo cluster (about 16.5 Mpc away) crosses the event horizon: after this, no signal sent from here can ever reach it.
  if (fate === 'freeze' || fate === 'rip') {
    const dV = 16.5 / DH;
    for (let j = iToday; j < nF; j++) if (eh[j] < dV) { add({ id: 'virgo', name: 'Virgo cluster slips behind the horizon', t: tG[j], how: 'computed', text: 'The comoving event horizon has shrunk below the distance to the Virgo cluster (16.5 Mpc): light we send now can never reach it, and its image fades and reddens forever. Every galaxy beyond our Local Group goes the same way.' }); break; }
  }
  const tTurnG = tTurn;
  if (fate === 'crunch') {
    add({ id: 'turn', name: 'Largest size: expansion stops', t: tTurnG, how: 'computed', text: 'Gravity wins: the expansion halts and the universe starts to fall back in.' });
    const aT = 3000 / T_CMB;
    if (Math.exp(xMax) > 1 / aT) add({ id: 'opaque', name: 'Space glows again', t: 2 * tTurnG - tz(zCMB), how: 'computed', text: 'The background light is blueshifted back above 3,000 K: the sky glows like the surface of a star and atoms are torn apart again.' });
    add({ id: 'crunch', name: 'Big Crunch', t: tEnd, how: 'computed', text: 'Everything falls together into a hot, dense state like the Big Bang run backwards.' });
  }
  if (fate === 'rip') {
    // Caldwell, Kamionkowski & Weinberg (2003): a bound system with period P is torn apart about
    // P √(2|1 + 3w|) / (6π |1 + w|) before the Rip, with w the (phantom) equation of state near the end.
    const wEnd = c.de ? wDE(c, Math.min(Math.exp(x), 1e30)) : -1;
    const k = Math.sqrt(2 * Math.abs(1 + 3 * wEnd)) / (6 * Math.PI * Math.abs(1 + wEnd));
    const YR = 1e-9;
    const sys: [string, string, number][] = [
      ['rip-clusters', 'Galaxy clusters torn apart', 3],
      ['rip-mw', 'The Milky Way is torn apart', 0.23],
      ['rip-solar', 'Planets fly off their stars', 1 * YR],
      ['rip-earth', 'Planets and stars explode', 84 / 60 / 24 / 365.25 * YR],
    ];
    for (const [id, name, P] of sys) add({ id, name, t: tEnd - P * k, how: 'computed', text: `About ${fmtDur(P * k)} before the Rip (Caldwell, Kamionkowski & Weinberg 2003 estimate, using w ≈ ${wEnd < -50 ? '−∞' : wEnd.toFixed(2)} near the end).` });
    add({ id: 'rip', name: 'Big Rip', t: tEnd, how: 'computed', text: 'Phantom dark energy (w < −1) grows denser as space grows, so the expansion rate runs off to infinity in a finite time and tears apart even atoms.' });
  }
  ev.sort((p, q) => p.t - q.t);

  // ---- Chapters (equal playing time each) ----
  const find = (id: string) => ev.find((e) => e.id === id)?.t;
  const t0G = t0 * tH;
  const winEnd = fate === 'rip' || fate === 'crunch' ? tEnd : Math.max(t0G * 1.2, opts.window ?? 150);
  const ch: Chapter[] = [];
  const push = (id: string, name: string, a: number | undefined, b: number | undefined, mode: Chapter['mode'], text: string) => { if (a !== undefined && b !== undefined && b > a) ch.push({ id, name, t0: a, t1: b, mode, text }); };
  push('bang', 'The Big Bang and inflation', 1e-45 * SEC, 1e-32 * SEC, 'log', 'Space appears hot and dense everywhere at once; it is not an explosion at a point. Inflation (if it happened) stretches a tiny patch to larger than everything we can see.');
  push('soup', 'Quark soup', 1e-32 * SEC, 2e-5 * SEC, 'log', 'Too hot for protons: quarks, gluons, leptons and light all fly around freely.');
  push('hadrons', 'Protons and neutrons', 2e-5 * SEC, 1 * SEC, 'log', 'Quarks are locked into protons and neutrons. Neutrinos stop interacting at the end.');
  push('nuclei', 'The first nuclei', 1 * SEC, tBBNend, 'log', 'Protons and neutrons fuse into helium and a little deuterium and lithium.');
  push('plasma', 'A glowing fog', tBBNend, find('cmb'), 'log', 'Light keeps bouncing off free electrons, so the universe is an opaque glowing fog, like the inside of a star, cooling as it grows.');
  const tStars = find('stars'), tReion = find('reion'), tAcc = find('acc'), tToday = t0G;
  push('dark', 'The dark ages', find('cmb'), tStars, 'log', 'Atoms are neutral and light flies free, but there are no stars yet. Dark matter pulls gas into growing clumps.');
  push('dawn', 'Cosmic dawn', tStars, tReion, 'log', 'The first stars and galaxies light up and ionize the gas around them.');
  if (tAcc !== undefined && tReion !== undefined && tAcc > tReion && tAcc < tToday) {
    push('galaxies', 'Galaxies grow', tReion, tAcc, 'lin', 'Matter rules: gravity slows the expansion while galaxies merge and grow into clusters.');
    push('de', 'Dark energy takes over', tAcc, tToday, 'lin', 'The expansion speeds up; growth of new structure slows down.');
  } else push('galaxies', 'Galaxies grow', tReion, tToday, 'lin', 'Matter rules: gravity slows the expansion while galaxies merge and grow into clusters.');
  if (fate === 'crunch') {
    push('slow', 'Slowing to a stop', tToday, tTurnG, 'lin', 'Gravity slows the expansion until it stops.');
    push('crunch', 'The Big Crunch', tTurnG, tEnd, 'end', 'The universe falls back in, heats up and ends in a crunch.');
  } else if (fate === 'rip') {
    const tr = find('rip-clusters') ?? tEnd;
    push('phantom', 'Phantom dark energy', tToday, Math.max(tToday + (tr - tToday) * 0.98, tToday + 1e-9), 'lin', 'Dark energy grows denser as space expands, and the expansion rate climbs.');
    push('rip', 'The Big Rip', Math.max(tToday + (tr - tToday) * 0.98, tToday + 1e-9), tEnd, 'end', 'Clusters, galaxies, planetary systems, stars and finally atoms are pulled apart.');
  } else {
    push('future', fate === 'freeze' ? 'The cold, dark future' : 'Slowing forever', tToday, winEnd, 'lin', fate === 'freeze' ? 'Dark energy keeps the expansion accelerating. Distant galaxies slip behind the event horizon one by one; our Local Group merges into one galaxy and is left alone.' : 'Dark energy has faded in this model, so the expansion keeps slowing but never stops: no event horizon, and far galaxies come back into view, very faint.');
  }
  // Keep chapters in order: a model whose dark energy rules the early universe can move a computed time
  // (such as the end of nucleosynthesis) before a fixed early one.
  const chapters: Chapter[] = [];
  for (const k of ch) { const prev = chapters[chapters.length - 1]; const a0 = prev ? Math.max(k.t0, prev.t1) : k.t0; if (k.t1 > a0 * (1 + 1e-9)) chapters.push({ ...k, t0: a0 }); }
  // Honest warnings: how much of the universe the model's dark energy makes up when the light elements form and
  // when the CMB is released. Data keep both to a few per cent at most.
  const warn: string[] = [];
  const pc = (fr: number) => (fr > 0.995 ? 'almost all' : `${Math.round(fr * 100)}%`);
  const frB = e2(c, -Math.log(9e8 / T_CMB)).de, frC = e2(c, -Math.log(1 + zCMB)).de;
  if (frB > 0.05 || frC > 0.05) warn.push(`Taken literally to high redshift, this model makes dark energy ${pc(frB)} of the universe when the first nuclei form and ${pc(frC)} when the CMB is released, far more than the light elements and the CMB allow (a few per cent at most). The form was written for the late universe; the animation follows the formula anyway, so its early times are not realistic.`);
  return { c, tH, t0: t0G, warn, fate, tEnd, winEnd, events: ev, chapters, at, tAtX, tAtZ: tz, xs, tG, growth, xMax, sEnd, qEnd };
}
export type Story = ReturnType<typeof history>;

/** A plain-English duration from Gyr. */
export function fmtDur(g: number): string {
  const s = g * GYR_S;
  if (!(s > 0)) return '0 s';
  if (s < 1e-3) return `${sci(s)} s`;
  if (s < 120) return `${s < 10 ? +s.toPrecision(3) : Math.round(s)} seconds`;
  if (s < 7200) return `${Math.round(s / 60)} minutes`;
  if (s < 172800) return `${Math.round(s / 3600)} hours`;
  const y = s / 3.15576e7;
  if (y < 2) return `${Math.round(s / 86400)} days`;
  if (y < 1e4) return `${Math.round(y).toLocaleString('en')} years`;
  if (y < 1e6) return `${Math.round(y / 1000).toLocaleString('en')} thousand years`;
  if (y < 1e9) return `${+(y / 1e6).toPrecision(3)} million years`;
  return `${+(y / 1e9).toPrecision(3)} billion years`;
}
export function sci(v: number, d = 2) {
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / 10 ** e;
  const sup = (n: number) => String(n).replace(/-/g, '⁻').replace(/\d/g, (k) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+k]);
  return `${+m.toFixed(d - 1)} × 10${sup(e)}`;
}

/** Where `p` (0 to chapters.length) on the play bar falls in time, and back. */
export function timeAt(s: Story, p: number) {
  const n = s.chapters.length, i = Math.max(0, Math.min(n - 1, Math.floor(p))), f = Math.max(0, Math.min(1, p - i)), ch = s.chapters[i];
  if (ch.mode === 'log') return Math.exp(Math.log(ch.t0) + f * (Math.log(ch.t1) - Math.log(ch.t0)));
  if (ch.mode === 'end') { const d0 = ch.t1 - ch.t0, dmin = Math.max(d0 * 1e-12, (ch.t1) * 1e-15); return ch.t1 - Math.exp(Math.log(d0) + f * (Math.log(dmin) - Math.log(d0))); }
  return ch.t0 + f * (ch.t1 - ch.t0);
}
export function progressAt(s: Story, t: number) {
  const ch = s.chapters;
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (t <= c.t1 || i === ch.length - 1) {
      if (t <= c.t0) return i;
      if (c.mode === 'log') return i + Math.log(t / c.t0) / Math.log(c.t1 / c.t0);
      if (c.mode === 'end') { const d0 = c.t1 - c.t0, dmin = Math.max(d0 * 1e-12, c.t1 * 1e-15), d = Math.max(c.t1 - t, dmin); return i + Math.min(1, Math.log(d / d0) / Math.log(dmin / d0)); }
      return i + Math.min(1, (t - c.t0) / (c.t1 - c.t0));
    }
  }
  return ch.length;
}

/** The Cosmo for a model id with its default (or given) parameters. */
export function cosmoFor(id: string, base: { H0: number; Om: number; Or: number; OL?: number }, p?: number[]): Cosmo {
  const m = DE_BY_ID[id];
  if (!m) throw new Error('Pick a dark energy model');
  const OL = base.OL ?? 1 - base.Om - base.Or;
  return { H0: base.H0, Om: base.Om, Or: base.Or, OL, de: id === 'lcdm' ? undefined : { model: m.uses ?? m.id, p: p ?? m.params.map((q) => q.def) } };
}

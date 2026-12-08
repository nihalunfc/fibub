// Stellar evolution of single stars from the analytic formulae of Hurley, Pols and Tout (2000, MNRAS 315, 543, "SSE"): luminosity, radius and
// effective temperature against age for 0.1 to 100 solar masses and metallicities Z = 0.0001 to 0.03, with the main-sequence and giant lifetimes,
// stellar types, tracks, isochrones, turn-off mass and the remnant, with the SSE stellar winds (Reimers/Nieuwenhuijzen-de Jager/Vassiliadis-Wood/
// Wolf-Rayet/LBV) switchable. Plain TypeScript, no DOM.
// The formulae are in stellar-evolution-sse.ts (translated from the published routines); this file is the driver and the remnant rules.
import * as S from './stellar-evolution-sse.ts';

export const KW_NAMES: Record<number, string> = { 0: 'Low-mass main sequence', 1: 'Main sequence', 2: 'Hertzsprung gap', 3: 'First giant branch', 4: 'Core helium burning', 5: 'Early AGB', 6: 'Thermally pulsing AGB', 7: 'Helium main sequence', 8: 'Helium Hertzsprung gap', 9: 'Helium giant branch', 10: 'Helium white dwarf', 11: 'Carbon-oxygen white dwarf', 12: 'Oxygen-neon white dwarf', 13: 'Neutron star', 14: 'Black hole', 15: 'Nothing left (supernova)' };
export const MXNS = 3.0; // the largest neutron-star mass, in solar masses (SSE value)
export const MCH = 1.44;
export const ZSUN = 0.02; // the solar metallicity of the SSE formulae (Z of the Sun is about 0.014 in newer work)

// ---- remnants (SSE: Hurley et al. 2000, section 6.3 to 6.5 and 7)
export type SnModel = 'sse' | 'rapid' | 'delayed';
let snModel: SnModel = 'sse';
const REMBAR_MAX_LOSS = 0.5; // largest mass lost to neutrinos when going from baryonic to gravitational mass (solar masses)
const gravMass = (mt: number) => Math.max(6.6666667 * (Math.sqrt(1 + 0.3 * mt) - 1), mt - REMBAR_MAX_LOSS);
S.hooks.assign = (V: any) => {
  // a0 zpars, a1 mc (CO core mass at the end of the AGB), a2 mcbagb, a3 mass, a4 mt (total mass), a5 kw
  const mc = V.a1, mcbagb = V.a2;
  if (mc < MCH) { V.a4 = mc; V.a3 = mc; V.a5 = mcbagb < 1.6 ? 11 : 12; return; }
  if (mcbagb < 1.6) { V.a5 = 15; return; }
  let mt = V.a4;
  if (snModel === 'sse') mt = 1.17 + 0.09 * mc; // Hurley et al. 2000, equation 75 area
  else if (snModel === 'rapid') {
    const mp = 1.1;
    if (mc < 2.5) mt = mp + 0.2;
    else if (mc < 6) mt = mp + 0.286 * mc - 0.514;
    else if (mc < 7) { /* all falls back */ }
    else if (mc < 11) { const a = 0.25 - 1.275 / (mt - mp), b = 1 - 11 * a; mt = mp + (a * mc + b) * (mt - mp); }
  } else {
    const mp = mc < 3.5 ? 1.2 : mc < 6 ? 1.3 : mc < 11 ? 1.4 : 1.6;
    if (mc < 2.5) mt = mp + 0.2;
    else if (mc < 3.5) mt = mp + 0.5 * mc - 1.05;
    else if (mc < 11) { const a = 0.133 - 0.093 / (mt - mp), b = 1 - 11 * a; mt = mp + (a * mc + b) * (mt - mp); }
  }
  if (snModel !== 'sse') mt = gravMass(mt);
  V.a4 = mt; V.a3 = mt; V.a5 = mt <= MXNS ? 13 : 14;
};
S.hooks.remnant = (V: any) => {
  // a0 zpars, a1 mt, a2 mc, a3 lum, a4 r, a5 aj, a6 kw
  const zp = V.a0; let kw = V.a6, mt = V.a1, aj = V.a5, lum = V.a3, r = V.a4, mc = V.a2;
  if (kw >= 10 && kw <= 12) {
    mc = mt; const mch = MCH;
    if (mc >= mch) {
      if (kw === 12) { kw = 13; aj = 0; mt = 1.3; } else { kw = 15; aj = 0; mt = 0; lum = 1e-10; r = 1e-10; }
    } else {
      const xx = kw === 10 ? 4 : 16;
      if (aj < 9000) lum = 300 * mt * zp[14] / Math.pow(xx * (aj + 0.1), 1.18);
      else { const fac = Math.pow(9000.1 * xx, 5.3); lum = 300 * fac * mt * zp[14] / Math.pow(xx * (aj + 0.1), 6.48); }
      r = 0.0115 * Math.sqrt(Math.max(1.48204e-6, Math.pow(mch / mt, 2 / 3) - Math.pow(mt / mch, 2 / 3)));
      r = Math.min(0.1, r); if (mt < 0.0005) r = 0.09; if (mt < 0.000005) r = 0.009;
    }
  }
  if (kw === 13) { mc = mt; if (mc > MXNS) { kw = 14; aj = 0; } else { lum = 0.02 * Math.pow(mt, 0.67) / Math.pow(Math.max(aj, 0.1), 2); r = 1.4e-5; } }
  if (kw === 14) { mc = mt; lum = 1e-10; r = 4.24e-6 * mt; }
  if (kw === 15) { aj = 0; mt = 0; lum = 1e-10; r = 1e-10; }
  V.a1 = mt; V.a2 = mc; V.a3 = lum; V.a4 = r; V.a5 = aj; V.a6 = kw;
};

export const teffOf = (lum: number, r: number) => 1000 * Math.pow((1130 * lum) / (r * r), 0.25);


export const teffOfStar = teffOf;
let lastZ = NaN; const zcache = new Map<number, number[]>();
/** Set the metallicity (the coefficient tables are global in the formulae) and return its parameter list. */
export function setZ(z: number): number[] {
  if (!(z >= 1e-4 && z <= 0.03)) throw new Error('The metallicity Z must be between 0.0001 and 0.03 (the Sun is about 0.014 to 0.02).');
  if (z !== lastZ || !zcache.has(z)) { const zp = new Array(21).fill(0); S.sse_zcnsts({ z }, zp); zcache.set(z, zp); lastZ = z; if (zcache.size > 12) zcache.delete(zcache.keys().next().value!); }
  return zcache.get(z)!;
}
const arr = (n: number) => new Array(n).fill(0);

// ---- stellar winds (SSE: Hurley et al. 2000, section 7.1)
export type Winds = { on: boolean; eta: number; hewind: number; lbv: boolean };
export const SN_MODELS: Record<SnModel, string> = { sse: 'SSE (Hurley et al. 2000)', rapid: 'Rapid (Fryer et al. 2012)', delayed: 'Delayed (Fryer et al. 2012)' };
export const DEFAULT_WINDS: Winds = { on: true, eta: 0.5, hewind: 0.5, lbv: true };
/** Mass-loss rate in solar masses per year. */
export function windRate(kw: number, lum: number, r: number, mt: number, mc: number, z: number, w: Winds): number {
  if (!w.on) return 0;
  const lum0 = 7e4, kap = -0.5;
  let dms = 0;
  if (lum > 4000) { const x = Math.min(1, (lum - 4000) / 500); dms = 9.6e-15 * x * Math.pow(r, 0.81) * Math.pow(lum, 1.24) * Math.pow(mt, 0.16) * Math.pow(z / 0.02, 0.5); }
  if (kw >= 2 && kw <= 9) {
    let dml = w.eta * 4e-13 * r * lum / mt;
    if (kw === 5 || kw === 6) {
      let p0 = Math.pow(10, -2.07 - 0.9 * Math.log10(mt) + 1.94 * Math.log10(r)); p0 = Math.min(p0, 2000);
      let dmt = Math.pow(10, -11.4 + 0.0125 * (p0 - 100 * Math.max(mt - 2.5, 0))); dmt = Math.min(dmt, 1.36e-9 * lum); dml = Math.max(dml, dmt);
    }
    if (kw > 6) dms = Math.max(dml, 1e-13 * w.hewind * Math.pow(lum, 1.5));
    else {
      dms = Math.max(dml, dms);
      const mew = ((mt - mc) / mt) * Math.min(5, Math.max(1.2, Math.pow(lum / lum0, kap)));
      if (mew < 1) dms = Math.max(1e-13 * Math.pow(lum, 1.5) * (1 - mew), dms);
      if (w.lbv) { const x = 1e-5 * r * Math.sqrt(lum); if (lum > 6e5 && x > 1) dms += 0.1 * Math.pow(x - 1, 3) * (lum / 6e5 - 1); }
    }
  }
  return dms;
}

export type Point = { t: number; kw: number; lum: number; r: number; teff: number; mt: number; mc: number };
export type Run = { pts: Point[]; mass0: number; z: number; tMS: number; tBGB: number; tHeIgn: number; tHeEnd: number; tEnd: number; remnant: { kw: number; mass: number } | null; zams: Point; tosc: { lum: number; r: number; teff: number }; phases: { kw: number; t: number }[]; steps: number };

const PTS1 = 0.001, PTS2 = 0.01, PTS3 = 0.02;
function deltat(kw: number, age: number, tm: number, tn: number, ts: number[]): { dt: number; dtr: number } {
  if (kw <= 1) return { dt: PTS1 * tm, dtr: tm - age };
  if (kw === 2) return { dt: PTS1 * (ts[1] - tm), dtr: ts[1] - age };
  if (kw === 3) return { dt: PTS2 * ((age < ts[6] ? ts[4] : ts[5]) - age), dtr: Math.min(ts[2], tn) - age };
  if (kw === 4) return { dt: PTS2 * ts[3], dtr: Math.min(tn, ts[2] + ts[3]) - age };
  if (kw === 5) return { dt: PTS3 * ((age < ts[9] ? ts[7] : ts[8]) - age), dtr: Math.min(tn, ts[13]) - age };
  if (kw === 6) { let dt = PTS3 * ((age < ts[12] ? ts[10] : ts[11]) - age); dt = Math.min(dt, 0.005); return { dt, dtr: tn - age }; }
  if (kw === 7) return { dt: PTS1 * tm, dtr: tm - age };
  if (kw === 8 || kw === 9) return { dt: PTS2 * ((age < ts[6] ? ts[4] : ts[5]) - age), dtr: tn - age };
  return { dt: 10, dtr: 10 };
}

/** Evolve one star from the zero-age main sequence to age tMax (Myr), with SSE winds if on. Returns the track and the characteristic times. */
export function evolve(mass0: number, z: number, o: { tMax?: number; winds?: Winds; maxPoints?: number; sn?: SnModel } = {}): Run {
  snModel = o.sn ?? 'sse';
  if (!(mass0 >= 0.1 && mass0 <= 100)) throw new Error('The formulae cover 0.1 to 100 solar masses.');
  const zp = setZ(z), winds = o.winds ?? DEFAULT_WINDS, tMax = o.tMax ?? 1.4e4, maxPts = o.maxPoints ?? 6000;
  const ts = arr(21), lums = arr(11), GB = arr(11);
  const V: any = { kw: mass0 < 0.7 ? 0 : 1, mass: mass0, mt: mass0, tm: 0, tn: 0 };
  const pts: Point[] = [], phases: { kw: number; t: number }[] = [];
  const star = () => { setZ(z); S.sse_star(V, ts, lums, GB, zp); };
  star();
  const info = { tMS: V.tm, tBGB: ts[1], tHeIgn: ts[2], tHeEnd: ts[2] + ts[3] };
  let kw = V.kw, mass = mass0, mt = mass0, mc = 0, epoch = 0, tphys = 0, aj = 0, tm = V.tm, tn = V.tn, steps = 0, tEnd = Infinity, remnant: Run['remnant'] = null;
  let r = 0, lum = 0;
  const hr = (a: number, k: number) => {
    const W: any = { mass, aj: a, mt, tm, tn, r: 0, lum: 0, kw: k, mc, rc: 0, menv: 0, renv: 0, k2: 0, bhspin: 0, kidx: 1 };
    S.sse_hrdiag(W, ts, lums, GB, zp); return W;
  };
  const sync = (W: any) => { r = W.r; lum = W.lum; mc = W.mc; mass = W.mass; mt = W.mt; tm = V.tm; tn = V.tn; };
  // first state
  let W = hr(aj, kw); kw = W.kw; sync(W);
  const rec = () => pts.push({ t: tphys, kw, lum, r, teff: teffOf(lum, r), mt, mc });
  rec(); phases.push({ kw, t: 0 });
  const tosc = { lum: 0, r: 0, teff: 0 };
  let remStart = -1;
  while (tphys < tMax && steps < 200000) {
    steps++;
    if (kw >= 10) {
      // a remnant: cool or sit; steps grow by tens of per cent
      if (remStart < 0) { remStart = tphys; remnant = { kw, mass: mt }; tEnd = tphys; }
      if (kw === 15) break;
      const dt = Math.max(0.1, 0.15 * Math.max(tphys - remStart, 1)); const tn2 = Math.min(tMax, tphys + dt); tphys = tn2; aj = tphys - epoch;
      const kwold = kw; W = hr(aj, kw); kw = W.kw; sync(W); if (kw !== kwold) { epoch = tphys - W.aj; if (kw !== kwold) phases.push({ kw, t: tphys }); remnant = { kw, mass: mt }; }
      rec(); continue;
    }
    let { dt, dtr } = deltat(kw, aj, tm, tn, ts);
    let dtm = Math.max(Math.min(dt, dtr), 1e-9 * Math.max(aj, 1e-3));
    if (dtr <= 0) dtm = 1e-9 * Math.max(aj, 1);
    const kwold = kw, aj0 = aj, mt0 = mt, mass0s = mass, mc0 = mc, tm0 = tm, tbg0 = ts[1], r0 = r, epoch0 = epoch;
    let dms = windRate(kw, lum, r, mt, mc, z, winds) * dtm * 1e6;
    if (dms > 0 && kw < 10) { const dml = mt - mc; if (dml < dms) { dtm = (dml / dms) * dtm; dms = dml; } }
    if (dms > 0.01 * mt) { dtm = (0.01 * mt * dtm) / dms; dms = 0.01 * mt; }
    let tries = 0;
    for (;;) {
      mt = mt0 - dms; mass = mass0s; mc = mc0; epoch = epoch0;
      V.kw = kw; V.mass = mass; V.mt = mt;
      if (dms > 1e-300 && (kw <= 2 || kw === 7)) {
        mass = mt; V.mass = mass; V.mt = mt; star();
        if (kw === 2) { epoch = V.tm + (ts[1] - V.tm) * (aj0 - tm0) / (tbg0 - tm0); epoch = tphys - epoch; }
        else epoch = tphys - aj0 * V.tm / tm0;
        tm = V.tm;
      }
      aj = tphys + dtm - epoch; V.kw = kw; V.mass = mass; V.mt = mt; star(); tm = V.tm; tn = V.tn;
      W = hr(aj, kw);
      const dr = W.r - r0;
      if (W.kw === kwold && dms > 0 && Math.abs(dr) > 0.1 * r0 && tries < 25 && dtm > 1e-7 * Math.max(aj, 1e-6)) { tries++; dtm *= 0.5; dms *= 0.5; continue; }
      break;
    }
    tphys += dtm;
    const hadAj = aj; kw = W.kw; sync(W);
    if (W.aj !== hadAj) { epoch = tphys - W.aj; aj = W.aj; } else aj = tphys - epoch;
    if (kw !== kwold) { phases.push({ kw, t: tphys }); V.kw = kw; V.mass = mass; V.mt = mt; star(); tm = V.tm; tn = V.tn; if (kw >= 10) { remnant = { kw, mass: mt }; tEnd = tphys; } }
    if (tosc.lum === 0 && kwold <= 1 && kw >= 2) { tosc.lum = pts[pts.length - 1].lum; tosc.r = pts[pts.length - 1].r; tosc.teff = pts[pts.length - 1].teff; }
    if (pts.length < maxPts * 4) rec(); else if (steps % 8 === 0) rec();
  }
  if (!remnant && kw >= 10) remnant = { kw, mass: mt };
  if (tosc.lum === 0) { tosc.lum = pts[pts.length - 1].lum; tosc.r = pts[pts.length - 1].r; tosc.teff = pts[pts.length - 1].teff; }
  // thin out a very long list evenly
  let out = pts; if (out.length > maxPts) { const step = out.length / maxPts; out = Array.from({ length: maxPts }, (_, i) => pts[Math.floor(i * step)]); out.push(pts[pts.length - 1]); }
  const z0 = pts[0];
  return { pts: out, mass0, z, ...info, tEnd, remnant, zams: z0, tosc, phases, steps };
}

/** Initial mass whose main-sequence lifetime equals the age (the turn-off mass); null if outside 0.1 to 100. */
export function msLifetime(mass: number, z: number): number { const zp = setZ(z), ts = arr(21), lums = arr(11), GB = arr(11); const V: any = { kw: mass < 0.7 ? 0 : 1, mass, mt: mass, tm: 0, tn: 0 }; S.sse_star(V, ts, lums, GB, zp); return V.tm; }
export function turnoffMass(ageMyr: number, z: number): number | null {
  const f = (m: number) => msLifetime(m, z) - ageMyr;
  if (f(100) > 0 || f(0.1) < 0) return null;
  let lo = Math.log(0.1), hi = Math.log(100);
  for (let i = 0; i < 60; i++) { const mid = 0.5 * (lo + hi); if (f(Math.exp(mid)) > 0) lo = mid; else hi = mid; }
  return Math.exp(0.5 * (lo + hi));
}
/** Linear interpolation of a track in log age for state at time t (clamped to the end). */
export function stateAt(run: Run, t: number): Point {
  const p = run.pts; if (t <= p[0].t) return p[0]; if (t >= p[p.length - 1].t) return p[p.length - 1];
  let lo = 0, hi = p.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m].t <= t) lo = m; else hi = m; }
  const a = p[lo], b = p[hi], f = (t - a.t) / (b.t - a.t || 1);
  if (a.kw !== b.kw) return f < 0.5 ? a : b;
  const lg = (x: number, y: number) => Math.exp(Math.log(x) + f * (Math.log(y) - Math.log(x)));
  const lum = lg(a.lum, b.lum), r = lg(a.r, b.r);
  return { t, kw: a.kw, lum, r, teff: teffOf(lum, r), mt: a.mt + f * (b.mt - a.mt), mc: a.mc + f * (b.mc - a.mc) };
}
/** The state of stars of every mass at one age. The ages are followed with winds if requested. */
export function isochrone(ageMyr: number, z: number, o: { mMin?: number; mMax?: number; n?: number; winds?: Winds; sn?: SnModel } = {}): (Point & { mass0: number })[] {
  const mMin = o.mMin ?? 0.1, mMax = o.mMax ?? 100, n = o.n ?? 160;
  const ms: number[] = Array.from({ length: n }, (_, i) => mMin * Math.pow(mMax / mMin, i / (n - 1)));
  const to = turnoffMass(ageMyr, z);
  if (to) for (let k = -24; k <= 24; k++) { const m = to * (1 + 0.0003 * k * Math.abs(k) / 4); if (m >= mMin && m <= mMax) ms.push(m); }
  ms.sort((a, b) => a - b);
  return ms.map((m) => { const run = evolve(m, z, { tMax: ageMyr * 1.0000001, winds: o.winds, sn: o.sn, maxPoints: 2500 }); return { mass0: m, ...run.pts[run.pts.length - 1], t: ageMyr }; });
}

// #T1662 Pulsar timing: a small timing model (spin, sky position, proper motion, parallax, dispersion, binary orbit,
// solar-system delays), residuals, weighted least-squares fitting and fake-TOA simulation. Plain TypeScript, no DOM.
//
// Model (the chain every pulsar-timing package follows, here in the same order as the usual tempo / tempo2 / PINT):
//   t_em = t_TDB - D,   D = Roemer + parallax + Shapiro(Sun) + dispersion + binary
//   phase(t_em) = PHOFF + F0 dt + F1 dt^2/2 + F2 dt^3/6,   dt = t_em - PEPOCH
//   residual = (phase - nearest whole pulse) / F0
// Earth's position comes from astronomy-engine (a semi-analytic ephemeris good to a few milliseconds of light travel
// time, not the nanosecond JPL DE ephemerides), so absolute accuracy is limited to that level; simulating and fitting
// with the same model is exact. TOAs are taken as UTC at the site (no observatory clock files); UTC to TDB uses the
// leap-second table and the leading Fairhead-Bretagnon terms (a few microseconds).
import * as A from 'astronomy-engine';
import { solveSPD, invSPD } from './fit.ts';

export const C_MS = 299792458, AU_M = 149597870700, AU_LS = AU_M / C_MS; // light-seconds per AU
export const T_SUN = 4.925490947e-6; // GM_sun / c^3, seconds
export const KPC_LS = 3.0856775814913673e19 / C_MS;
export const DM_CONST = 1 / 2.41e-4; // s MHz^2 cm^3 / pc (the tempo convention)
const D2R = Math.PI / 180, MAS = D2R / 3.6e6, YR_S = 365.25 * 86400;

// ------------------------------------------------------------------ parameters

export interface Par {
  name: string; raj: number; decj: number; pmra: number; pmdec: number; px: number; posepoch: number; // rad, rad, mas/yr, mas/yr, mas, MJD
  f0: number; f1: number; f2: number; pepoch: number; dm: number; phoff: number;
  binary: 'none' | 'BT' | 'ELL1';
  pb: number; a1: number; t0: number; ecc: number; om: number; tasc: number; eps1: number; eps2: number; m2: number; sini: number; pbdot: number;
}
export type Key = 'F0' | 'F1' | 'F2' | 'RAJ' | 'DECJ' | 'PMRA' | 'PMDEC' | 'PX' | 'DM' | 'PB' | 'A1' | 'T0' | 'TASC' | 'ECC' | 'OM' | 'EPS1' | 'EPS2' | 'M2' | 'SINI' | 'PBDOT' | 'PHOFF';
interface PInfo { key: Key; f: keyof Par; unit: string; label: string; step: number; binary?: boolean }
export const PARAMS: PInfo[] = [
  { key: 'F0', f: 'f0', unit: 'Hz', label: 'Spin frequency', step: 1e-9 },
  { key: 'F1', f: 'f1', unit: 'Hz/s', label: 'Spin-down rate', step: 1e-18 },
  { key: 'F2', f: 'f2', unit: 'Hz/s²', label: 'Second spin derivative', step: 1e-27 },
  { key: 'RAJ', f: 'raj', unit: 'rad', label: 'Right ascension (J2000)', step: 1e-8 },
  { key: 'DECJ', f: 'decj', unit: 'rad', label: 'Declination (J2000)', step: 1e-8 },
  { key: 'PMRA', f: 'pmra', unit: 'mas/yr', label: 'Proper motion in RA (× cos δ)', step: 1 },
  { key: 'PMDEC', f: 'pmdec', unit: 'mas/yr', label: 'Proper motion in Dec', step: 1 },
  { key: 'PX', f: 'px', unit: 'mas', label: 'Parallax', step: 0.5 },
  { key: 'DM', f: 'dm', unit: 'pc/cm³', label: 'Dispersion measure', step: 0.01 },
  { key: 'PB', f: 'pb', unit: 'd', label: 'Orbital period', step: 1e-8, binary: true },
  { key: 'A1', f: 'a1', unit: 'lt-s', label: 'Projected semi-major axis', step: 1e-6, binary: true },
  { key: 'T0', f: 't0', unit: 'MJD', label: 'Time of periastron', step: 1e-6, binary: true },
  { key: 'TASC', f: 'tasc', unit: 'MJD', label: 'Time of ascending node', step: 1e-6, binary: true },
  { key: 'ECC', f: 'ecc', unit: '', label: 'Eccentricity', step: 1e-6, binary: true },
  { key: 'OM', f: 'om', unit: '°', label: 'Longitude of periastron', step: 0.01, binary: true },
  { key: 'EPS1', f: 'eps1', unit: '', label: 'e sin ω (Laplace-Lagrange)', step: 1e-6, binary: true },
  { key: 'EPS2', f: 'eps2', unit: '', label: 'e cos ω (Laplace-Lagrange)', step: 1e-6, binary: true },
  { key: 'M2', f: 'm2', unit: 'M☉', label: 'Companion mass (Shapiro delay)', step: 0.01, binary: true },
  { key: 'SINI', f: 'sini', unit: '', label: 'sin of the inclination', step: 0.005, binary: true },
  { key: 'PBDOT', f: 'pbdot', unit: '', label: 'Orbital period derivative', step: 1e-12, binary: true },
];
const info = new Map(PARAMS.map((p) => [p.key, p]));
export const defaultPar = (): Par => ({ name: 'J0000+0000', raj: 0, decj: 0, pmra: 0, pmdec: 0, px: 0, posepoch: 55000, f0: 100, f1: 0, f2: 0, pepoch: 55000, dm: 0, phoff: 0, binary: 'none', pb: 0, a1: 0, t0: 55000, ecc: 0, om: 0, tasc: 55000, eps1: 0, eps2: 0, m2: 0, sini: 0, pbdot: 0 });

// sexagesimal helpers
export function parseSexa(s: string, hours: boolean): number {
  const m = s.trim().match(/^([+-]?)(\d+(?:\.\d*)?)(?::(\d+(?:\.\d*)?))?(?::(\d+(?:\.\d*)?))?$/);
  if (!m) return NaN;
  const sg = m[1] === '-' ? -1 : 1, v = Number(m[2]) + (m[3] ? Number(m[3]) / 60 : 0) + (m[4] ? Number(m[4]) / 3600 : 0);
  return sg * v * (hours ? 15 : 1) * D2R;
}
export function fmtSexa(rad: number, hours: boolean, dec = 5): string {
  let v = rad / D2R / (hours ? 15 : 1); const sg = v < 0 ? '-' : (hours ? '' : '+'); v = Math.abs(v);
  let h = Math.floor(v), m = Math.floor((v - h) * 60), s = ((v - h) * 60 - m) * 60; s = Number(s.toFixed(dec));
  if (s >= 60) { s -= 60; m++; } if (m >= 60) { m -= 60; h++; }
  const pad = (n: number, w: number) => String(n).padStart(w, '0');
  return `${sg}${pad(h, 2)}:${pad(m, 2)}:${s < 10 ? '0' : ''}${s.toFixed(dec)}`;
}

export interface ParFile { par: Par; fit: Set<Key>; unc: Partial<Record<Key, number>>; errors: string[] }
export function parsePar(text: string): ParFile {
  const par = defaultPar(), fit = new Set<Key>(), unc: Partial<Record<Key, number>> = {}, errors: string[] = [];
  const num = (s: string) => Number(s.replace(/[dD]/, 'e'));
  let haveDec = false, haveRa = false, havePep = false, havePos = false, have = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
    const w = line.split(/\s+/), k = w[0].toUpperCase(), v = w[1] ?? '';
    const flag = w[2] === '1', u = w[3] !== undefined ? num(w[3]) : undefined;
    const set = (key: Key, x: number) => {
      if (!Number.isFinite(x)) { errors.push(`Could not read "${k} ${v}" as a number.`); return; }
      (par as unknown as Record<string, number>)[info.get(key)!.f] = x; have.add(key);
      if (flag) fit.add(key); if (u !== undefined && Number.isFinite(u)) unc[key] = u;
    };
    switch (k) {
      case 'PSR': case 'PSRJ': case 'PSRB': case 'NAME': par.name = v; break;
      case 'RAJ': case 'RA': { const x = parseSexa(v, true); if (Number.isNaN(x)) errors.push(`Could not read the right ascension "${v}" (use hh:mm:ss.s).`); else { par.raj = x; haveRa = true; if (flag) fit.add('RAJ'); } break; }
      case 'DECJ': case 'DEC': { const x = parseSexa(v, false); if (Number.isNaN(x)) errors.push(`Could not read the declination "${v}" (use ±dd:mm:ss.s).`); else { par.decj = x; haveDec = true; if (flag) fit.add('DECJ'); } break; }
      case 'F0': case 'F': set('F0', num(v)); break;
      case 'F1': set('F1', num(v)); break;
      case 'F2': set('F2', num(v)); break;
      case 'P0': case 'P': { const p = num(v); if (p > 0) { par.f0 = 1 / p; have.add('F0'); } break; }
      case 'P1': { const p = num(v), p0 = 1 / par.f0; par.f1 = -p / (p0 * p0); have.add('F1'); break; }
      case 'PEPOCH': par.pepoch = num(v); havePep = true; break;
      case 'POSEPOCH': par.posepoch = num(v); havePos = true; break;
      case 'PMRA': set('PMRA', num(v)); break;
      case 'PMDEC': set('PMDEC', num(v)); break;
      case 'PX': set('PX', num(v)); break;
      case 'DM': set('DM', num(v)); break;
      case 'BINARY': { const b = v.toUpperCase(); if (b === 'BT') par.binary = 'BT'; else if (b === 'ELL1' || b === 'ELL1H') par.binary = 'ELL1'; else errors.push(`Binary model "${v}" is not supported (use BT or ELL1).`); break; }
      case 'PB': set('PB', num(v)); break; case 'A1': set('A1', num(v)); break; case 'T0': set('T0', num(v)); break; case 'TASC': set('TASC', num(v)); break;
      case 'ECC': case 'E': set('ECC', num(v)); break; case 'OM': set('OM', num(v)); break;
      case 'EPS1': set('EPS1', num(v)); break; case 'EPS2': set('EPS2', num(v)); break;
      case 'M2': set('M2', num(v)); break; case 'SINI': set('SINI', num(v)); break; case 'PBDOT': set('PBDOT', num(v) * (Math.abs(num(v)) > 1e-7 ? 1e-12 : 1)); break;
      default: break; // other tempo2 keywords (EPHEM, CLK, UNITS, START ...) are ignored
    }
  }
  if (!havePos) par.posepoch = par.pepoch; if (!havePep && have.has('F0')) { /* keep default */ }
  if (!havePep) errors.push('Add a PEPOCH line (the MJD the spin frequency refers to).');
  if (!haveRa || !haveDec) errors.push('The model needs RAJ and DECJ (the sky position).');
  if (!(par.f0 > 0)) errors.push('The model needs F0 above 0 (spin frequency in Hz).');
  if (par.binary !== 'none') {
    if (!(par.pb > 0) || !(par.a1 >= 0)) errors.push('A binary model needs PB (days) and A1 (light-seconds).');
    if (par.binary === 'BT' && !have.has('T0')) errors.push('The BT model needs T0 (MJD of periastron).');
    if (par.binary === 'ELL1' && !have.has('TASC')) errors.push('The ELL1 model needs TASC (MJD of the ascending node).');
  }
  return { par, fit, unc, errors };
}
const g = (x: number, n = 15) => { const s = x.toPrecision(n); return /e/.test(s) ? s : s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
export function formatPar(par: Par, fit: Set<Key>, unc: Partial<Record<Key, number>> = {}): string {
  const row = (key: Key, val: string) => `${key.padEnd(7)}${val}${fit.has(key) ? ' 1' : ''}${unc[key] !== undefined ? (fit.has(key) ? ' ' : ' 0 ') + g(unc[key]!, 4) : ''}`;
  const L = [`PSRJ   ${par.name}`, `RAJ    ${fmtSexa(par.raj, true, 8)}${fit.has('RAJ') ? ' 1' : ''}`, `DECJ   ${fmtSexa(par.decj, false, 7)}${fit.has('DECJ') ? ' 1' : ''}`];
  if (par.pmra || par.pmdec || fit.has('PMRA')) L.push(row('PMRA', g(par.pmra)), row('PMDEC', g(par.pmdec)));
  if (par.px || fit.has('PX')) L.push(row('PX', g(par.px)));
  if (par.pmra || par.pmdec || par.px) L.push(`POSEPOCH ${g(par.posepoch)}`);
  L.push(row('F0', g(par.f0, 17)), row('F1', g(par.f1)));
  if (par.f2 || fit.has('F2')) L.push(row('F2', g(par.f2)));
  L.push(`PEPOCH ${g(par.pepoch)}`, row('DM', g(par.dm)));
  if (par.binary !== 'none') {
    L.push(`BINARY ${par.binary}`, row('PB', g(par.pb, 17)), row('A1', g(par.a1)));
    if (par.binary === 'BT') L.push(row('T0', g(par.t0, 17)), row('ECC', g(par.ecc)), row('OM', g(par.om)));
    else L.push(row('TASC', g(par.tasc, 17)), row('EPS1', g(par.eps1)), row('EPS2', g(par.eps2)));
    if (par.pbdot || fit.has('PBDOT')) L.push(row('PBDOT', g(par.pbdot)));
    if (par.m2 || fit.has('M2')) L.push(row('M2', g(par.m2)), row('SINI', g(par.sini)));
  }
  return L.join('\n') + '\n';
}

// ------------------------------------------------------------------ TOAs and sites

export interface Toa { day: number; frac: number; err: number; freq: number; site: string; line: number }
export interface SiteInfo { name: string; lon: number; lat: number; h: number }
export const SITES: Record<string, SiteInfo> = {
  gbt: { name: 'Green Bank Telescope', lon: -79.8398, lat: 38.4331, h: 807 },
  parkes: { name: 'Parkes', lon: 148.2635, lat: -32.9984, h: 415 },
  effelsberg: { name: 'Effelsberg', lon: 6.8836, lat: 50.5249, h: 319 },
  jodrell: { name: 'Jodrell Bank (Lovell)', lon: -2.3085, lat: 53.2367, h: 78 },
  nancay: { name: 'Nançay', lon: 2.1960, lat: 47.3800, h: 150 },
  wsrt: { name: 'Westerbork', lon: 6.6030, lat: 52.9147, h: 16 },
  meerkat: { name: 'MeerKAT', lon: 21.4430, lat: -30.7130, h: 1086 },
  chime: { name: 'CHIME', lon: -119.6236, lat: 49.3208, h: 545 },
  fast: { name: 'FAST', lon: 106.8567, lat: 25.6529, h: 1110 },
  arecibo: { name: 'Arecibo (historic)', lon: -66.7528, lat: 18.3442, h: 497 },
};
const SITE_ALIAS: Record<string, string> = { '1': 'gbt', gb: 'gbt', '7': 'parkes', pks: 'parkes', '8': 'jodrell', jb: 'jodrell', '3': 'arecibo', ao: 'arecibo', eff: 'effelsberg', '3a': 'effelsberg', ncy: 'nancay' };
export const BARY = '@', GEO = 'geo';
export function normSite(code: string): string { const c = code.trim().toLowerCase(); return c === '@' || c === 'bary' || c === 'ssb' ? BARY : c === 'geo' || c === 'coe' || c === 'geocenter' || c === '0' ? GEO : SITE_ALIAS[c] ?? c; }

/** Read a tempo2 style .tim file (FORMAT 1: name freq MJD error site) or bare lines "MJD error [freq [site]]". */
export function parseTim(text: string, defaultSite: string): { toas: Toa[]; errors: string[] } {
  const toas: Toa[] = [], errors: string[] = [];
  const ln = text.split(/\r?\n/);
  for (let i = 0; i < ln.length; i++) {
    const line = ln[i].trim();
    if (!line || line.startsWith('#') || /^(C |CC )/i.test(line) || /^(FORMAT|MODE|TIME|EFAC|EQUAD|JUMP|SKIP|NOSKIP|END|INCLUDE|PHASE|TRACK)/i.test(line)) continue;
    const w = line.split(/[\s,]+/);
    let mjd: string, err: string, freq: string, site: string;
    const isMjd = (s: string) => /^\d{4,5}(\.\d+)?$/.test(s);
    if (w.length >= 5 && isMjd(w[2])) [, freq, mjd, err, site] = w; // name freq mjd err site
    else if (w.length >= 4 && isMjd(w[0])) [mjd, err, freq, site] = w; // mjd err freq site
    else if (w.length >= 3 && isMjd(w[0])) { [mjd, err, freq] = w; site = defaultSite; }
    else if (w.length === 2 && isMjd(w[0])) { [mjd, err] = w; freq = '0'; site = defaultSite; }
    else { errors.push(`Line ${i + 1}: could not read "${line.slice(0, 40)}". Use: name frequency(MHz) MJD error(µs) site.`); continue; }
    const [d, f = ''] = mjd.split('.'), e = Number(err), fr = Number(freq);
    if (!(e > 0) || !Number.isFinite(fr)) { errors.push(`Line ${i + 1}: the error must be above 0 µs and the frequency a number.`); continue; }
    toas.push({ day: Number(d), frac: f ? Number('0.' + f) : 0, err: e, freq: fr, site: normSite(site), line: i + 1 });
  }
  return { toas, errors };
}
export function formatTim(toas: Toa[], name = 'fake'): string {
  const L = ['FORMAT 1'];
  for (const t of toas) {
    let d = t.day, f = t.frac; if (f >= 1) { d += Math.floor(f); f -= Math.floor(f); } if (f < 0) { d += Math.floor(f); f -= Math.floor(f); }
    L.push(`${name} ${t.freq} ${d}.${f.toFixed(13).slice(2)} ${t.err.toFixed(3)} ${t.site}`);
  }
  return L.join('\n') + '\n';
}

// ------------------------------------------------------------------ time scales

const LEAPS: [number, number][] = [[41317, 10], [41499, 11], [41683, 12], [42048, 13], [42413, 14], [42778, 15], [43144, 16], [43509, 17], [43874, 18], [44239, 19], [44786, 20], [45151, 21], [45516, 22], [46247, 23], [47161, 24], [47892, 25], [48257, 26], [48804, 27], [49169, 28], [49534, 29], [50083, 30], [50630, 31], [51179, 32], [53736, 33], [54832, 34], [56109, 35], [57204, 36], [57754, 37]];
/** TAI minus UTC in seconds for a UTC MJD (whole-number part). */
export function taiMinusUtc(mjd: number): number { let v = 0; for (const [m, s] of LEAPS) if (mjd >= m) v = s; return v; }
const FB: [number, number, number][] = [[1656.674564e-6, 6283.075849991, 6.240054195], [22.417471e-6, 5753.384884897, 4.296977442], [13.839792e-6, 12566.151699983, 6.196904410], [4.770086e-6, 529.690965095, 0.444401603], [4.676740e-6, 6069.776754553, 4.021195093], [2.256707e-6, 213.299095438, 5.543113262], [1.694205e-6, -3.523118349, 5.025132748]];
/** TDB minus TT in seconds at TT = J2000 + T Julian millennia (leading terms of Fairhead and Bretagnon 1990, good to a few microseconds). */
export function tdbMinusTt(mjdTT: number): number { const T = (mjdTT - 51544.5) / 365250; let s = 0; for (const [a, w, p] of FB) s += a * Math.sin(w * T + p); return s; }

// ------------------------------------------------------------------ preparing TOAs: Earth's position

export interface Prep {
  site: string;
  /** seconds since the reference day: TDB (barycentric time at the site), s = sd + sf; sd is a whole number of days in seconds (exact) */
  s: number; sd: number; sf: number;
  /** observer position relative to the solar-system barycentre, light-seconds, J2000 equatorial; null for barycentric TOAs */
  r: [number, number, number] | null;
  /** observer position relative to the Sun, light-seconds */
  rs: [number, number, number] | null;
  freq: number; err: number;
}
// the engine's Terrestrial Time is set exactly; its own delta-T model then gives Earth's rotation (good to ~0.1 s, 50 m)
const timeOf = (ttDays: number): A.AstroTime => A.AstroTime.FromTerrestrialTime(ttDays);
/** Seconds-since-reference of every TOA in TDB, and the observer's barycentric position. The reference day is the model's PEPOCH day. */
export function prepare(toas: Toa[], refDay: number, own?: { lon: number; lat: number; h: number }): Prep[] {
  const out: Prep[] = [], cache = new Map<string, A.Observer>();
  for (const t of toas) {
    if (t.site === BARY) { out.push({ site: t.site, s: (t.day - refDay) * 86400 + t.frac * 86400, sd: (t.day - refDay) * 86400, sf: t.frac * 86400, r: null, rs: null, freq: t.freq, err: t.err }); continue; }
    const taiutc = taiMinusUtc(t.day + Math.floor(t.frac)), ttOff = taiutc + 32.184;
    const mjdTT = t.day + t.frac + ttOff / 86400, ttDays = mjdTT - 51544.5; // days since J2000 TT
    const sd = (t.day - refDay) * 86400, sf = t.frac * 86400 + ttOff + tdbMinusTt(mjdTT), s = sd + sf;
    const time = timeOf(ttDays);
    const earth = A.BaryState(A.Body.Earth, time), sun = A.BaryState(A.Body.Sun, time);
    let ox = 0, oy = 0, oz = 0;
    if (t.site !== GEO) {
      let ob = cache.get(t.site);
      if (!ob) { const si = t.site === 'own' ? own : SITES[t.site]; if (!si) throw new Error(`Unknown observatory "${t.site}" in line ${t.line}. Use one of ${Object.keys(SITES).join(', ')}, geo, @ (barycentre) or own.`); ob = new A.Observer(si.lat, si.lon, si.h); cache.set(t.site, ob); }
      const v = A.ObserverVector(time, ob, false); ox = v.x; oy = v.y; oz = v.z;
    }
    const r: [number, number, number] = [(earth.x + ox) * AU_LS, (earth.y + oy) * AU_LS, (earth.z + oz) * AU_LS];
    out.push({ site: t.site, s, sd, sf, r, rs: [r[0] - sun.x * AU_LS, r[1] - sun.y * AU_LS, r[2] - sun.z * AU_LS], freq: t.freq, err: t.err });
  }
  return out;
}

// ------------------------------------------------------------------ the model

export interface Delays { roemer: number; parallax: number; shapiro: number; dm: number; binary: number; total: number }
const dot3 = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Unit vector to the pulsar at time sRef seconds from the reference day. */
function direction(p: Par, refDay: number, s: number): [number, number, number] {
  const ca = Math.cos(p.raj), sa = Math.sin(p.raj), cd = Math.cos(p.decj), sd = Math.sin(p.decj);
  let n: [number, number, number] = [cd * ca, cd * sa, sd];
  if (p.pmra || p.pmdec) {
    const dt = (s - (p.posepoch - refDay) * 86400) / YR_S; // years
    const ea = [-sa, ca, 0], ed = [-sd * ca, -sd * sa, cd], ma = p.pmra * MAS * dt, md = p.pmdec * MAS * dt;
    n = [n[0] + ma * ea[0] + md * ed[0], n[1] + ma * ea[1] + md * ed[1], n[2] + ma * ea[2] + md * ed[2]];
    const L = Math.hypot(...n); n = [n[0] / L, n[1] / L, n[2] / L];
  }
  return n;
}
function kepler(M: number, e: number): number {
  M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  let E = e < 0.8 ? M : Math.PI * Math.sign(M || 1);
  for (let i = 0; i < 60; i++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-15) break; }
  return E;
}
/** Delay of the signal across the binary orbit (Roemer plus Shapiro), seconds, at pulsar emission time te (seconds from the reference day). */
export function binaryDelay(p: Par, refDay: number, te: number): number {
  if (p.binary === 'none') return 0;
  const pb = p.pb * 86400 * (1);
  if (p.binary === 'BT') {
    const x = (te - (p.t0 - refDay) * 86400) / pb, M = 2 * Math.PI * (x - 0.5 * p.pbdot * x * x), e = p.ecc, E = kepler(M, e), om = p.om * D2R;
    const so = Math.sin(om), co = Math.cos(om), cE = Math.cos(E), sE = Math.sin(E), q = Math.sqrt(1 - e * e);
    let d = p.a1 * (so * (cE - e) + q * co * sE);
    if (p.m2 && p.sini) d += -2 * T_SUN * p.m2 * Math.log(1 - e * cE - p.sini * (so * (cE - e) + q * co * sE));
    return d;
  }
  const x = (te - (p.tasc - refDay) * 86400) / pb, Phi = 2 * Math.PI * (x - 0.5 * p.pbdot * x * x);
  let d = p.a1 * (Math.sin(Phi) + 0.5 * (p.eps2 * Math.sin(2 * Phi) - p.eps1 * Math.cos(2 * Phi)));
  if (p.m2 && p.sini) d += -2 * T_SUN * p.m2 * Math.log(1 - p.sini * Math.sin(Phi));
  return d;
}
/** All delays at one TOA, seconds. */
export function delays(p: Par, refDay: number, q: Prep): Delays {
  let roemer = 0, parallax = 0, shapiro = 0;
  if (q.r && q.rs) {
    const n = direction(p, refDay, q.s), rn = dot3(q.r, n);
    roemer = -rn;
    if (p.px > 0) { const d = KPC_LS / p.px; parallax = (dot3(q.r, q.r) - rn * rn) / (2 * d); }
    const rho = Math.hypot(...q.rs); shapiro = -2 * T_SUN * Math.log(Math.max(1e-30, (rho + dot3(q.rs, n)) / AU_LS * 0.5));
  }
  const dm = q.freq > 0 && p.dm ? DM_CONST * p.dm / (q.freq * q.freq) : 0;
  let binary = 0;
  if (p.binary !== 'none') {
    const tb = q.s - (roemer + parallax + shapiro + dm); // barycentric time at the binary's frame before the orbit
    let te = tb; for (let i = 0; i < 4; i++) { binary = binaryDelay(p, refDay, te); te = tb - binary; }
  }
  return { roemer, parallax, shapiro, dm, binary, total: roemer + parallax + shapiro + dm + binary };
}
/** Phase at one TOA as a whole number of cycles plus a fraction in [-0.5, 0.5]. F0 times the (huge) time since PEPOCH is
 *  formed exactly with an error-free product, so the fraction keeps about 1e-9 cycle however long the data span is. */
const SPLIT = 134217729; // 2^27 + 1
function twoProd(a: number, b: number): [number, number] {
  const p = a * b, ca = SPLIT * a, ah = ca - (ca - a), al = a - ah, cb = SPLIT * b, bh = cb - (cb - b), bl = b - bh;
  return [p, ((ah * bh - p) + ah * bl + al * bh) + al * bl];
}
export function phaseParts(p: Par, refDay: number, q: Prep): { n: number; frac: number } {
  const pepS = (p.pepoch - refDay) * 86400, small = q.sf - delays(p, refDay, q).total - pepS, dt = q.sd + small;
  const [h, l] = twoProd(p.f0, q.sd);
  const rest = p.f0 * small + 0.5 * p.f1 * dt * dt + (p.f2 * dt * dt * dt) / 6 + p.phoff + l;
  const n0 = Math.round(h), whole = Math.round(rest);
  return { n: n0 + whole, frac: h - n0 + (rest - whole) };
}
/** Phase in cycles (loses the last digits for long spans; use phaseParts for residuals). */
export function phase(p: Par, refDay: number, q: Prep): number { const { n, frac } = phaseParts(p, refDay, q); return n + frac; }
export const pulsarFreq = (p: Par, refDay: number, q: Prep) => { const dt = q.s - delays(p, refDay, q).total - (p.pepoch - refDay) * 86400; return p.f0 + p.f1 * dt + 0.5 * p.f2 * dt * dt; };

/** Residuals in seconds (phase minus nearest whole pulse, divided by F0) and the whole-pulse numbers. */
export function residuals(p: Par, refDay: number, preps: Prep[], pulse?: number[]): { res: number[]; pulse: number[] } {
  const res: number[] = [], pn: number[] = [];
  preps.forEach((q, i) => {
    const { n, frac } = phaseParts(p, refDay, q);
    if (pulse) { res.push((n - pulse[i] + frac) / p.f0); pn.push(pulse[i]); }
    else { const w = Math.round(frac); res.push((frac - w) / p.f0); pn.push(n + w); }
  });
  return { res, pulse: pn };
}

// ------------------------------------------------------------------ fitting

export interface FitResult {
  ok: boolean; why?: string; par: Par; keys: (Key | 'PHOFF')[];
  value: number[]; sigma: number[]; sigmaFormal: number[]; start: number[];
  pre: number[]; post: number[]; chi2: number; dof: number; rms: number; wrms: number; iterations: number; converged: boolean;
  cov: number[][]; corr: number[][]; scaled: boolean; pulse: number[];
}
const clonePar = (p: Par): Par => ({ ...p });
const setK = (p: Par, k: Key | 'PHOFF', v: number) => { (p as unknown as Record<string, number>)[k === 'PHOFF' ? 'phoff' : info.get(k)!.f as string] = v; };
const getK = (p: Par, k: Key | 'PHOFF') => (p as unknown as Record<string, number>)[k === 'PHOFF' ? 'phoff' : info.get(k)!.f as string];

/** Weighted least-squares fit of the chosen parameters (plus the overall phase offset). Iterated Gauss-Newton with a numerical
 *  Jacobian; pulse numbers are re-counted every pass from the current model. */
export function fit(par0: Par, keys: Key[], refDay: number, preps: Prep[], opts: { scaleErrors?: boolean; maxIter?: number } = {}): FitResult {
  const n = preps.length, all: (Key | 'PHOFF')[] = ['PHOFF', ...keys];
  const out = (why: string, par = par0): FitResult => ({ ok: false, why, par, keys: all, value: [], sigma: [], sigmaFormal: [], start: [], pre: [], post: [], chi2: NaN, dof: 0, rms: NaN, wrms: NaN, iterations: 0, converged: false, cov: [], corr: [], scaled: false, pulse: [] });
  if (n < all.length + 1) return out(`Need at least ${all.length + 1} TOAs to fit ${all.length} parameters (you have ${n}).`);
  if (n < 2) return out('Need at least 2 TOAs.');
  let par = clonePar(par0);
  const start = all.map((k) => getK(par0, k));
  const sig = preps.map((q) => q.err * 1e-6), w = sig.map((s) => 1 / (s * par.f0));
  const pre = residuals(par, refDay, preps).res;
  let converged = false, iter = 0, cov: number[][] = [], lastSig: number[] = [], prevChi = Infinity;
  const maxIter = opts.maxIter ?? 12;
  for (iter = 1; iter <= maxIter; iter++) {
    const { res } = residuals(par, refDay, preps); // re-counts pulses
    const chiNow = res.reduce((s2, r, i) => s2 + (r / sig[i]) ** 2, 0);
    if (Math.abs(prevChi - chiNow) < 0.01 && iter > 1) { converged = true; iter--; break; }
    prevChi = chiNow;
    const J: number[][] = all.map(() => new Array(n).fill(0));
    const q0 = preps.map((q) => pulsarFreq(par, refDay, q));
    for (let j = 0; j < all.length; j++) {
      const k = all[j];
      if (k === 'PHOFF') { for (let i = 0; i < n; i++) J[j][i] = 1; continue; }
      if (k === 'F0' || k === 'F1' || k === 'F2') {
        const e = k === 'F0' ? 1 : k === 'F1' ? 2 : 3, fac = k === 'F0' ? 1 : k === 'F1' ? 0.5 : 1 / 6;
        for (let i = 0; i < n; i++) { const dt = preps[i].s - delays(par, refDay, preps[i]).total - (par.pepoch - refDay) * 86400; J[j][i] = fac * dt ** e; }
        continue;
      }
      const h = info.get(k)!.step, pp = clonePar(par), pm = clonePar(par), v = getK(par, k);
      setK(pp, k, v + h); setK(pm, k, v - h);
      for (let i = 0; i < n; i++) J[j][i] = -q0[i] * (delays(pp, refDay, preps[i]).total - delays(pm, refDay, preps[i]).total) / (2 * h);
    }
    // columns scaled to unit length, weighted
    const m = all.length, scale = J.map((row) => Math.sqrt(row.reduce((s, x, i) => s + (x * w[i]) ** 2, 0)) || 1);
    const N = Array.from({ length: m }, () => new Array(m).fill(0)), b = new Array(m).fill(0);
    for (let i = 0; i < n; i++) for (let a = 0; a < m; a++) {
      const ja = (J[a][i] * w[i]) / scale[a]; b[a] += ja * (-res[i] * par.f0 * w[i]);
      for (let c = 0; c <= a; c++) N[a][c] += ja * ((J[c][i] * w[i]) / scale[c]);
    }
    for (let a = 0; a < m; a++) for (let c = a + 1; c < m; c++) N[a][c] = N[c][a];
    const x = solveSPD(N, b), inv = invSPD(N);
    if (!x || !inv) return out('The fit is degenerate: two of the chosen parameters cannot be told apart with these TOAs (for example a short time span cannot separate position, proper motion and parallax). Untick some parameters.', par);
    const dx = x.map((v, a) => v / scale[a]);
    cov = inv.map((r, a) => r.map((v, c) => v / (scale[a] * scale[c])));
    lastSig = cov.map((r, a) => Math.sqrt(Math.max(0, r[a])));
    all.forEach((k, a) => setK(par, k, getK(par, k) + dx[a]));
    if (!dx.every(Number.isFinite)) return out('The fit diverged. Start from a closer model (check F0 and the position).', par);
    if (dx.every((d, a) => Math.abs(d) <= 0.01 * lastSig[a])) { converged = true; break; }
  }
  const { res: post, pulse } = residuals(par, refDay, preps);
  const chi2 = post.reduce((s, r, i) => s + (r / sig[i]) ** 2, 0), dof = n - all.length;
  const scaleF = opts.scaleErrors && dof > 0 ? Math.sqrt(chi2 / dof) : 1;
  const sigma = lastSig.map((s) => s * scaleF);
  const wsum = sig.reduce((s, x) => s + 1 / (x * x), 0), wmean = post.reduce((s, r, i) => s + r / (sig[i] * sig[i]), 0) / wsum;
  const rms = Math.sqrt(post.reduce((s, r) => s + r * r, 0) / n);
  const wr = Math.sqrt(post.reduce((s, r, i) => s + (r - wmean) ** 2 / (sig[i] * sig[i]), 0) / wsum);
  const corr = cov.map((r, a) => r.map((v, c) => v / Math.sqrt((cov[a][a] * cov[c][c]) || 1)));
  return { ok: true, par, keys: all, value: all.map((k) => getK(par, k)), sigma, sigmaFormal: lastSig, start, pre, post, chi2, dof, rms, wrms: wr, iterations: iter > maxIter ? maxIter : iter, converged, cov, corr, scaled: scaleF !== 1, pulse };
}

// ------------------------------------------------------------------ simulating TOAs

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export interface SimSpec { start: number; days: number; n: number; err: number; freqs: number[]; site: string; seed: number; noise?: boolean }
/** Make TOAs that the model hits exactly (every TOA falls on a whole pulse), then add Gaussian noise of the stated size. */
export function simulate(par: Par, spec: SimSpec, own?: { lon: number; lat: number; h: number }): Toa[] {
  const r = rng(spec.seed), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const refDay = Math.floor(par.pepoch), toas: Toa[] = [];
  const nT = Math.max(1, Math.round(spec.n));
  for (let i = 0; i < nT; i++) {
    // spread over the span, with some clumping like real observing campaigns
    const u = (i + 0.2 + 0.6 * r()) / nT, t = spec.start + u * spec.days;
    const day = Math.floor(t), frac = Math.round((t - day) * 1e13) / 1e13;
    const f = spec.freqs.length ? spec.freqs[i % spec.freqs.length] : 1400;
    toas.push({ day, frac, err: spec.err, freq: f, site: spec.site, line: i + 1 });
  }
  const shift = (t: Toa, sec: number) => { t.frac += sec / 86400; const d = Math.floor(t.frac); t.day += d; t.frac -= d; };
  const fixed = toas.map((t) => ({ ...t }));
  for (let pass = 0; pass < 4; pass++) {
    const pr = prepare(fixed, refDay, own), { res } = residuals(par, refDay, pr);
    fixed.forEach((t, i) => shift(t, -res[i]));
  }
  if (spec.noise !== false) fixed.forEach((t) => shift(t, gauss() * spec.err * 1e-6));
  return fixed;
}

// ------------------------------------------------------------------ helpers for the page

/** Orbital phase (0 to 1) of each TOA, from the barycentric time before the orbit (good enough for plotting). */
export function orbitalPhase(p: Par, refDay: number, preps: Prep[]): number[] {
  if (p.binary === 'none') return preps.map(() => NaN);
  const ref = p.binary === 'BT' ? p.t0 : p.tasc, off = p.binary === 'BT' ? 0 : 0;
  return preps.map((q) => { const d = delays(p, refDay, q); const x = (q.s - (d.roemer + d.parallax + d.shapiro + d.dm) - (ref - refDay) * 86400) / (p.pb * 86400) + off; return ((x % 1) + 1) % 1; });
}
/** Mass function in solar masses, from PB (days) and A1 (light-seconds). */
export const massFunction = (pb: number, a1: number) => (4 * Math.PI * Math.PI * a1 ** 3) / (T_SUN * (pb * 86400) ** 2);
/** Characteristic age (years) P/(2 Pdot), surface dipole field (gauss) 3.2e19 sqrt(P Pdot), and spin-down power (erg/s) from F0, F1. */
export function spinFacts(f0: number, f1: number) {
  const P = 1 / f0, Pd = -f1 / (f0 * f0);
  return { P, Pdot: Pd, age: Pd > 0 ? P / (2 * Pd) / YR_S : NaN, B: Pd > 0 ? 3.2e19 * Math.sqrt(P * Pd) : NaN, Edot: 4 * Math.PI * Math.PI * 1e45 * (-f1) * f0 };
}

// ------------------------------------------------------------------ Shklovskii and Galactic acceleration corrections to the period derivative
const KPC_M = 3.0856775814913673e19, MASYR_RAD_S = MAS / YR_S; // mas/yr in rad/s
/** Galactic longitude and latitude (radians) from J2000 right ascension and declination (radians), using the IAU north-pole definition. */
export function galacticLB(ra: number, dec: number): { l: number; b: number } {
  const raP = 192.85948 * D2R, decP = 27.12825 * D2R, lNCP = 122.93192 * D2R;
  const sb = Math.sin(dec) * Math.sin(decP) + Math.cos(dec) * Math.cos(decP) * Math.cos(ra - raP);
  const y = Math.cos(dec) * Math.sin(ra - raP), x = Math.sin(dec) * Math.cos(decP) - Math.cos(dec) * Math.sin(decP) * Math.cos(ra - raP);
  let l = lNCP - Math.atan2(y, x); l = ((l % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return { l, b: Math.asin(Math.max(-1, Math.min(1, sb))) };
}
export const GAL = { R0: 8.0, Omega0: 27.2 } as const; // kpc, km/s/kpc (Lazaridis et al. 2009, from Eisenhauer et al. 2003 and Feast and Whitelock 1997)
/** Shklovskii term: Pdot_Shk = P mu^2 d / c, with mu total proper motion in mas/yr, d in kpc. */
export function shklovskii(P: number, muMasYr: number, dKpc: number): number { const mu = muMasYr * MASYR_RAD_S; return (P * mu * mu * dKpc * KPC_M) / C_MS; }
/** Fractional change of the period derivative from Galactic acceleration, (Pdot/P)_Gal = a_los / c. Vertical part: Holmberg and Flynn (2004) K_z (valid to about |z| = 1.5 kpc); planar part: flat rotation curve (Damour and Taylor 1991); the form is Eq. 16 and 17 of Lazaridis et al. (2009), MNRAS 400, 805. Returns s^-1. */
export function galacticAccel(l: number, b: number, dKpc: number): { fracZ: number; fracPlane: number; frac: number; z: number } {
  const z = dKpc * Math.abs(Math.sin(b)), Kz = (2.27 * z + 3.68 * (1 - Math.exp(-4.31 * z))) * 1e-9 * 1e-2; // cm s^-2 -> m s^-2
  const fracZ = -(Kz * Math.abs(Math.sin(b))) / C_MS;
  const beta = (dKpc / GAL.R0) * Math.cos(b) - Math.cos(l), om = (GAL.Omega0 * 1e3) / KPC_M; // rad/s
  const fracPlane = -((om * om * GAL.R0 * KPC_M) / C_MS) * (Math.cos(l) + beta / (beta * beta + Math.sin(l) ** 2)) * Math.cos(b);
  return { fracZ, fracPlane, frac: fracZ + fracPlane, z };
}
/** Intrinsic spin-down numbers after removing the Shklovskii term and (optionally) the Galactic acceleration. I = 1e45 g cm^2. */
export function intrinsicSpin(P: number, PdotObs: number, muMasYr: number, dKpc: number, lb: { l: number; b: number } | null) {
  const shk = shklovskii(P, muMasYr, dKpc), gal = lb ? galacticAccel(lb.l, lb.b, dKpc) : null, galTerm = gal ? P * gal.frac : 0, Pdot = PdotObs - shk - galTerm;
  return { shk, galTerm, gal, Pdot, age: Pdot > 0 ? P / (2 * Pdot) / YR_S : NaN, B: Pdot > 0 ? 3.2e19 * Math.sqrt(P * Pdot) : NaN, Edot: Pdot > 0 ? (4 * Math.PI * Math.PI * 1e45 * Pdot) / (P * P * P) : NaN };
}

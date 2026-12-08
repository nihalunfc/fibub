// Monte Carlo transport of light in layered tissue (MCML style: Wang, Jacques and Zheng 1995) and of gamma rays
// through a slab (photoelectric, Compton by Klein-Nishina sampling, pair production), plus diffusion theory for
// comparison (Farrell, Patterson and Wilson 1992). Lengths in cm, coefficients in 1/cm. Plain TypeScript, no DOM.

export interface Layer { n: number; mua: number; mus: number; g: number; d: number } // d may be Infinity
export interface LightSetup { layers: Layer[]; nTop: number; nBottom: number; beamRadius: number; nr: number; nz: number; rmax: number; zmax: number }
export function rng(seed: number) {
  let a = (seed | 0) ^ 0x9e3779b9, b = 0x243f6a88, c = 0xb7e15162, d = 0x85a308d3;
  const next = () => { // sfc32
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; let t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0; return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 20; i++) next();
  return next;
}

export interface LightResult {
  n: number; Rsp: number; Rd: number; A: number; Tt: number; err: { Rd: number; A: number; Tt: number };
  Az: Float64Array; Arz: Float64Array; Rr: Float64Array; Tr: Float64Array; dr: number; dz: number; nr: number; nz: number;
  boundaries: number[]; fluenceRZ: Float64Array; fluenceZ: Float64Array;
}

/** Fresnel reflectance for light going from index ni to nt with cosine ci of the angle of incidence (unpolarised). Returns [R, cos(transmitted)]. */
export function fresnel(ni: number, nt: number, ci: number): [number, number] {
  if (ni === nt) return [0, ci];
  if (ci > 0.99999) { const r = (ni - nt) / (ni + nt); return [r * r, ci]; }
  const si = Math.sqrt(1 - ci * ci), st = ni * si / nt;
  if (st >= 1) return [1, 0];
  const ct = Math.sqrt(1 - st * st), cp = ci * ct - si * st, cm = ci * ct + si * st, sp = si * ct + ci * st, sm = si * ct - ci * st;
  return [0.5 * sm * sm / (sp * sp) * (cm * cm + cp * cp) / (cm * cm), ct];
}

export class Mcml {
  readonly S: LightSetup; readonly rand: () => number; readonly z0: number[] = []; readonly z1: number[] = [];
  n = 0; Rsp = 0; Rd = 0; A = 0; Tt = 0; Az: Float64Array; Arz: Float64Array; Rr: Float64Array; Tr: Float64Array; dr: number; dz: number;
  batches: { n: number; Rd: number; A: number; Tt: number }[] = [];
  constructor(S: LightSetup, seed = 1) {
    this.S = S; this.rand = rng(seed); let z = 0;
    for (const L of S.layers) { this.z0.push(z); z += L.d; this.z1.push(z); }
    this.dr = S.rmax / S.nr; this.dz = S.zmax / S.nz;
    this.Az = new Float64Array(S.nz + 1); this.Arz = new Float64Array(S.nr * S.nz); this.Rr = new Float64Array(S.nr + 1); this.Tr = new Float64Array(S.nr + 1);
  }
  /** Run n more photon packets. */
  run(count: number) {
    const S = this.S, L = S.layers, rnd = this.rand, nl = L.length, b = { n: count, Rd: 0, A: 0, Tt: 0 };
    const nIn = (k: number) => (k < 0 ? S.nTop : k >= nl ? S.nBottom : L[k].n);
    const rsp = (() => { const a = S.nTop, c = L[0].n; return ((a - c) / (a + c)) ** 2; })();
    for (let p = 0; p < count; p++) {
      let x = 0, y = 0;
      if (S.beamRadius > 0) { const r = S.beamRadius * Math.sqrt(rnd()), f = 2 * Math.PI * rnd(); x = r * Math.cos(f); y = r * Math.sin(f); }
      let z = 0, ux = 0, uy = 0, uz = 1, w = 1 - rsp, k = 0, sleft = 0; this.Rsp += rsp;
      let alive = true;
      while (alive) {
        const l = L[k], mut = l.mua + l.mus;
        let s: number;
        if (sleft === 0) { let r = rnd(); while (r === 0) r = rnd(); s = mut > 0 ? -Math.log(r) / mut : 1e300; } else { s = mut > 0 ? sleft / mut : 1e300; sleft = 0; }
        const db = uz > 0 ? (this.z1[k] - z) / uz : uz < 0 ? (this.z0[k] - z) / uz : Infinity;
        if (s > db && Number.isFinite(db)) {
          // move to the boundary, then reflect or cross
          x += ux * db; y += uy * db; z += uz * db; sleft = mut > 0 ? (s - db) * mut : 0;
          const up = uz < 0, nt = nIn(up ? k - 1 : k + 1), [R, ct] = fresnel(l.n, nt, Math.abs(uz));
          if (rnd() <= R) uz = -uz;
          else if (up ? k === 0 : k === nl - 1) {
            const ir = Math.min(S.nr, Math.floor(Math.sqrt(x * x + y * y) / this.dr));
            if (up) { b.Rd += w; this.Rr[ir] += w; } else { b.Tt += w; this.Tr[ir] += w; }
            alive = false;
          } else { ux *= l.n / nt; uy *= l.n / nt; uz = up ? -ct : ct; k += up ? -1 : 1; }
        } else {
          x += ux * s; y += uy * s; z += uz * s;
          // absorb
          const dw = mut > 0 ? w * l.mua / mut : w; w -= dw; b.A += dw;
          const iz = Math.min(S.nz, Math.floor(z / this.dz)), ir = Math.min(S.nr, Math.floor(Math.sqrt(x * x + y * y) / this.dr));
          this.Az[iz] += dw; if (iz < S.nz && ir < S.nr) this.Arz[ir * S.nz + iz] += dw;
          // scatter
          const g = l.g; let cost: number;
          if (g === 0) cost = 2 * rnd() - 1; else { const t = (1 - g * g) / (1 - g + 2 * g * rnd()); cost = (1 + g * g - t * t) / (2 * g); }
          cost = Math.max(-1, Math.min(1, cost)); const sint = Math.sqrt(1 - cost * cost), phi = 2 * Math.PI * rnd(), cp = Math.cos(phi), sp = Math.sin(phi);
          if (Math.abs(uz) > 0.99999) { ux = sint * cp; uy = sint * sp; uz = Math.sign(uz) * cost; }
          else { const tmp = Math.sqrt(1 - uz * uz), nx = sint * (ux * uz * cp - uy * sp) / tmp + ux * cost, ny = sint * (uy * uz * cp + ux * sp) / tmp + uy * cost, nz = -sint * cp * tmp + uz * cost; ux = nx; uy = ny; uz = nz; }
          // roulette
          if (w < 1e-4) { if (rnd() <= 0.1) w /= 0.1; else alive = false; }
        }
        if (alive && w === 0) alive = false;
      }
    }
    this.n += count; this.Rd += b.Rd; this.A += b.A; this.Tt += b.Tt; this.batches.push(b);
  }
  result(): LightResult {
    const S = this.S, N = this.n, nz = S.nz, nr = S.nr, dr = this.dr, dz = this.dz;
    const rel = (f: (b: { n: number; Rd: number; A: number; Tt: number }) => number) => { const v = this.batches.map((b) => f(b) / b.n), m = v.reduce((a, c) => a + c, 0) / v.length; return v.length > 1 ? Math.sqrt(v.reduce((a, c) => a + (c - m) ** 2, 0) / (v.length - 1) / v.length) : 0; };
    const Az = new Float64Array(nz + 1), Rr = new Float64Array(nr + 1), Tr = new Float64Array(nr + 1), fl = new Float64Array(nr * nz), flz = new Float64Array(nz);
    const layerAt = (z: number) => { for (let k = 0; k < S.layers.length; k++) if (z < this.z1[k]) return k; return S.layers.length - 1; };
    for (let i = 0; i < nz; i++) Az[i] = this.Az[i] / (N * dz);
    for (let j = 0; j < nr; j++) { const a = Math.PI * ((j + 1) ** 2 - j * j) * dr * dr; Rr[j] = this.Rr[j] / (N * a); Tr[j] = this.Tr[j] / (N * a); }
    for (let i = 0; i < nz; i++) { const mua = S.layers[layerAt((i + 0.5) * dz)].mua; for (let j = 0; j < nr; j++) { const vol = Math.PI * ((j + 1) ** 2 - j * j) * dr * dr * dz; fl[j * nz + i] = mua > 0 ? this.Arz[j * nz + i] / (N * vol * mua) : 0; } flz[i] = mua > 0 ? Az[i] / mua : 0; }
    // on-axis-ish fluence versus depth: take the full-radius mean via the depth profile (Az / mua)
    return { n: N, Rsp: this.Rsp / N, Rd: this.Rd / N, A: this.A / N, Tt: this.Tt / N, err: { Rd: rel((b) => b.Rd), A: rel((b) => b.A), Tt: rel((b) => b.Tt) }, Az, Arz: this.Arz, Rr, Tr, dr, dz, nr, nz, boundaries: this.z1.slice(0, -1), fluenceRZ: fl, fluenceZ: flz };
  }
}
/** One-call convenience: run n photons in 10 batches. */
export function runLight(S: LightSetup, n: number, seed = 1): LightResult { const m = new Mcml(S, seed), per = Math.max(1, Math.floor(n / 10)); for (let i = 0; i < 10; i++) m.run(per); return m.result(); }

// ---------- diffusion theory (Farrell, Patterson and Wilson 1992) ----------
export function diffusionParams(mua: number, mus: number, g: number, nTissue: number, nOut: number) {
  const mutp = mua + mus * (1 - g), ap = mus * (1 - g) / mutp, D = 1 / (3 * mutp), mueff = Math.sqrt(3 * mua * mutp), n = nTissue / nOut;
  const rd = -1.44 / (n * n) + 0.710 / n + 0.668 + 0.0636 * n, A = (1 + rd) / (1 - rd), z0 = 1 / mutp, zb = 2 * A * D;
  return { mutp, ap, D, mueff, A, z0, zb, rd };
}
/** Diffuse reflectance per unit area (1/cm²) at radius rho (cm) for a semi-infinite medium. */
export function farrellR(rho: number, P: ReturnType<typeof diffusionParams>): number {
  const { ap, mueff, z0, zb } = P, r1 = Math.sqrt(z0 * z0 + rho * rho), r2 = Math.sqrt((z0 + 2 * zb) ** 2 + rho * rho);
  return ap / (4 * Math.PI) * (z0 * (mueff + 1 / r1) * Math.exp(-mueff * r1) / (r1 * r1) + (z0 + 2 * zb) * (mueff + 1 / r2) * Math.exp(-mueff * r2) / (r2 * r2));
}
/** Total diffuse reflectance of a semi-infinite medium by diffusion theory. */
export function diffusionTotalR(P: ReturnType<typeof diffusionParams>): number { const t = Math.sqrt(3 * (1 - P.ap)); return P.ap / 2 * (1 + Math.exp(-4 / 3 * P.A * t)) * Math.exp(-t); }

// ---------- gamma rays ----------
export const ME_C2_KEV = 510.99895;
/** Klein-Nishina total cross section per electron in units of r_e^2 (a = E / 511 keV). */
export function kleinNishina(E_keV: number): number {
  const a = E_keV / ME_C2_KEV; if (a < 1e-6) return 8 * Math.PI / 3;
  const l = Math.log(1 + 2 * a);
  return 2 * Math.PI * ((1 + a) / (a * a) * (2 * (1 + a) / (1 + 2 * a) - l / a) + l / (2 * a) - (1 + 3 * a) / (1 + 2 * a) ** 2);
}
/** Sample epsilon = E/E' and cos(theta) from the Klein-Nishina distribution (Kahn's rejection method). */
export function sampleCompton(E_keV: number, rnd: () => number): { ratio: number; cost: number } {
  const a = E_keV / ME_C2_KEV;
  for (;;) {
    const r1 = rnd(), r2 = rnd(), r3 = rnd(); let eps: number;
    if (r1 <= (1 + 2 * a) / (9 + 2 * a)) { eps = 1 + 2 * a * r2; if (r3 > 4 * (1 / eps - 1 / eps ** 2)) continue; }
    else { eps = (1 + 2 * a) / (1 + 2 * a * r2); const c = 1 - (eps - 1) / a; if (r3 > 0.5 * (c * c + 1 / eps)) continue; }
    return { ratio: 1 / eps, cost: 1 - (eps - 1) / a };
  }
}
export interface GammaSetup { E: number; mupe: number; muc: number; mupp: number; d: number }
export interface GammaResult { n: number; uncollided: number; transmitted: number; energyTransmitted: number; reflected: number; energyReflected: number; absorbedEnergy: number; buildup: number; buildupEnergy: number; mutot: number; exact: number; err: number; meanScatters: number; escapedPhotons: number }
export function runGamma(S: GammaSetup, n: number, seed = 1): GammaResult {
  const rnd = rng(seed), mutot0 = S.mupe + S.muc + S.mupp, kn0 = kleinNishina(S.E);
  let nUn = 0, nTr = 0, eTr = 0, nRf = 0, eRf = 0, eAbs = 0, sc = 0;
  const batch: number[] = new Array(10).fill(0), per = Math.ceil(n / 10);
  for (let p = 0; p < n; p++) {
    let E = S.E, z = 0, uz = 1, scattered = false, uxy = 0; void uxy;
    let ux = 0, uy = 0;
    for (;;) {
      // coefficients at the current energy: Compton scales with the Klein-Nishina cross section, photoelectric roughly as E^-3, pairs only above 1022 keV (kept as typed at the source energy)
      const kn = kleinNishina(E), muc = S.muc * kn / kn0, mupe = S.mupe * (S.E / E) ** 3, mupp = E > 1021.998 ? S.mupp * Math.max(0, (E - 1021.998) / Math.max(1e-9, S.E - 1021.998)) : 0, mut = muc + mupe + mupp;
      if (mut <= 0) { z = uz > 0 ? S.d + 1 : -1; } else { let r = rnd(); while (r === 0) r = rnd(); z += uz * (-Math.log(r) / mut); }
      if (z >= S.d) { nTr++; eTr += E; if (!scattered) nUn++; batch[Math.min(9, Math.floor(p / per))] += 1; break; }
      if (z < 0) { nRf++; eRf += E; break; }
      const u = rnd() * mut;
      if (u < mupe) { eAbs += E; break; }
      if (u < mupe + mupp) { eAbs += E; break; }
      const c = sampleCompton(E, rnd); eAbs += E - E * c.ratio; E *= c.ratio; scattered = true; sc++;
      const sint = Math.sqrt(1 - c.cost * c.cost), phi = 2 * Math.PI * rnd(), cp = Math.cos(phi), sp = Math.sin(phi);
      const tmp = Math.sqrt(Math.max(0, 1 - uz * uz)); let nx: number, ny: number, nz: number;
      if (tmp < 1e-9) { nx = sint * cp; ny = sint * sp; nz = Math.sign(uz) * c.cost; } else { nx = sint * (ux * uz * cp - uy * sp) / tmp + ux * c.cost; ny = sint * (uy * uz * cp + ux * sp) / tmp + uy * c.cost; nz = -sint * cp * tmp + uz * c.cost; }
      ux = nx; uy = ny; uz = nz;
    }
  }
  const mean = nTr / n, bv = batch.map((b) => b / per), m = bv.reduce((a, c) => a + c, 0) / 10, err = Math.sqrt(bv.reduce((a, c) => a + (c - m) ** 2, 0) / 9 / 10);
  const exact = Math.exp(-mutot0 * S.d);
  return { n, uncollided: nUn / n, transmitted: mean, energyTransmitted: eTr / (n * S.E), reflected: nRf / n, energyReflected: eRf / (n * S.E), absorbedEnergy: eAbs / (n * S.E), buildup: nUn > 0 ? nTr / nUn : NaN, buildupEnergy: nUn > 0 ? eTr / (nUn * S.E) : NaN, mutot: mutot0, exact, err, meanScatters: sc / n, escapedPhotons: nTr + nRf };
}

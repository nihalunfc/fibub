// Lattice Monte Carlo: Ising (with field), q-state Potts, XY and classical Heisenberg models on square, triangular and cubic lattices
// with periodic ends. Metropolis, heat bath, Wolff and Swendsen-Wang cluster updates; binned and jackknife errors; integrated
// autocorrelation times; Binder crossings; single-histogram reweighting. Plain TypeScript, no DOM. Units k_B = 1.
//   Ising   H = -J sum s_i s_j - h sum s_i,   s = +-1
//   Potts   H = -J sum delta(s_i, s_j),       s = 0..q-1
//   XY      H = -J sum cos(th_i - th_j) - h sum cos(th_i)
//   Heis.   H = -J sum S_i.S_j - h sum S_i^z, |S| = 1
// References: Metropolis et al. 1953 J. Chem. Phys. 21, 1087; Swendsen and Wang 1987 Phys. Rev. Lett. 58, 86; Wolff 1989 Phys. Rev. Lett. 62, 361;
// Ferrenberg and Swendsen 1988 Phys. Rev. Lett. 61, 2635; Binder 1981 Z. Phys. B 43, 119; Sokal 1997 (autocorrelation windows);
// Onsager 1944 Phys. Rev. 65, 117; Yang 1952 Phys. Rev. 85, 808; Wu 1982 Rev. Mod. Phys. 54, 235 (Potts); Weber and Minnhagen 1988 (XY helicity).

export type ModelKind = 'ising' | 'potts' | 'xy' | 'heisenberg';
export type LatticeKind = 'square' | 'triangular' | 'cubic';
export type Algo = 'metropolis' | 'heatbath' | 'wolff' | 'sw';
export type Setup = { model: ModelKind; lattice: LatticeKind; L: number; q: number; J: number; h: number };

export const MAXN = 70000; // sites
export function validate(s: Setup, algo: Algo): string {
  if (!Number.isInteger(s.L) || s.L < 3) return 'The lattice size L must be a whole number of at least 3.';
  const N = s.lattice === 'cubic' ? s.L ** 3 : s.L ** 2;
  if (N > MAXN) return `That lattice has ${N.toLocaleString('en')} sites; the limit is ${MAXN.toLocaleString('en')}. Use a smaller L.`;
  if (s.model === 'potts' && (!Number.isInteger(s.q) || s.q < 2 || s.q > 12)) return 'The number of Potts states q must be a whole number from 2 to 12.';
  if (!Number.isFinite(s.J) || s.J === 0) return 'The coupling J must be a non-zero number.';
  if (s.J < 0) return 'Use a positive (ferromagnetic) coupling J; the sign only mirrors the temperature scale.';
  if (!Number.isFinite(s.h)) return 'The field h must be a number.';
  if (s.h !== 0 && s.model === 'potts') return 'The Potts model here has no field. Set h = 0.';
  if (s.h !== 0 && (algo === 'wolff' || algo === 'sw')) return 'Cluster updates need h = 0 (a field breaks the cluster rule). Use Metropolis or heat bath with a field.';
  if (algo === 'sw' && (s.model === 'xy' || s.model === 'heisenberg')) return 'Swendsen-Wang here is for Ising and Potts. Use Wolff for XY and Heisenberg.';
  if (algo === 'heatbath' && s.model === 'xy') return 'Heat bath is available for Ising, Potts and Heisenberg. Use Metropolis or Wolff for XY.';
  return '';
}

// ---------------------------------------------------------------- random numbers (sfc32, seeded with splitmix)
export function makeRng(seed: number) {
  let s = (seed >>> 0) + 0x9e3779b9;
  const sm = () => { s = (s + 0x9e3779b9) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 16), 0x85ebca6b); z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35); return (z ^ (z >>> 16)) >>> 0; };
  let a = sm(), b = sm(), c = sm(), d = 1;
  const u = () => { const t = (((a + b) >>> 0) + d) >>> 0; d = (d + 1) >>> 0; a = b ^ (b >>> 9); b = (c + (c << 3)) >>> 0; c = ((c << 21) | (c >>> 11)) >>> 0; c = (c + t) >>> 0; return t / 4294967296; };
  for (let i = 0; i < 12; i++) u();
  return u;
}

// ---------------------------------------------------------------- lattices
export type Lattice = { kind: LatticeKind; L: number; N: number; z: number; nbr: Int32Array; bi: Int32Array; bj: Int32Array; bx: Float64Array; by: Float64Array; dim: number };
export function buildLattice(kind: LatticeKind, L: number): Lattice {
  const dim = kind === 'cubic' ? 3 : 2, N = L ** dim, z = kind === 'square' ? 4 : 6;
  const nbr = new Int32Array(N * z), bi: number[] = [], bj: number[] = [], bx: number[] = [], by: number[] = [];
  const w = (v: number) => ((v % L) + L) % L;
  const id2 = (x: number, y: number) => w(y) * L + w(x), id3 = (x: number, y: number, k: number) => (w(k) * L + w(y)) * L + w(x);
  if (dim === 2) {
    const vec = kind === 'square' ? [[1, 0, 1, 0], [0, 1, 0, 1]] : [[1, 0, 1, 0], [0, 1, 0.5, 0.8660254037844386], [-1, 1, -0.5, 0.8660254037844386]];
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const i = y * L + x; let p = 0;
      for (const [dx, dy, cx, cy] of vec) { const j = id2(x + dx, y + dy), j2 = id2(x - dx, y - dy); nbr[i * z + p++] = j; nbr[i * z + p++] = j2; bi.push(i); bj.push(j); bx.push(cx); by.push(cy); }
    }
  } else {
    for (let k = 0; k < L; k++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const i = (k * L + y) * L + x; let p = 0;
      for (const [dx, dy, dk] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const j = id3(x + dx, y + dy, k + dk), j2 = id3(x - dx, y - dy, k - dk); nbr[i * z + p++] = j; nbr[i * z + p++] = j2; bi.push(i); bj.push(j); bx.push(dx); by.push(dy); }
    }
  }
  return { kind, L, N, z, nbr, bi: Int32Array.from(bi), bj: Int32Array.from(bj), bx: Float64Array.from(bx), by: Float64Array.from(by), dim };
}

// ---------------------------------------------------------------- exact and reference values
/** Critical temperature in units of J/k_B where it is known exactly. */
export function criticalT(s: Pick<Setup, 'model' | 'lattice' | 'q' | 'J'>): { T: number; text: string } | null {
  const J = s.J || 1;
  if (s.model === 'ising') {
    if (s.lattice === 'square') return { T: (2 * J) / Math.log(1 + Math.SQRT2), text: 'Onsager 1944: 2J / ln(1 + sqrt 2) = 2.2692 J' };
    if (s.lattice === 'triangular') return { T: (4 * J) / Math.log(3), text: 'Houtappel 1950: 4J / ln 3 = 3.6410 J' };
    return { T: 4.5115 * J, text: 'Series and Monte Carlo (Talapov and Blote 1996): 4.5115 J' };
  }
  if (s.model === 'potts' && s.lattice === 'square') return { T: J / Math.log(1 + Math.sqrt(s.q)), text: `Potts 1952, Wu 1982: J / ln(1 + sqrt q) = ${(1 / Math.log(1 + Math.sqrt(s.q))).toFixed(4)} J` };
  if (s.model === 'xy' && s.lattice === 'square') return { T: 0.8929 * J, text: 'Berezinskii-Kosterlitz-Thouless transition near 0.893 J (Hasenbusch 2005)' };
  if (s.model === 'xy' && s.lattice === 'cubic') return { T: 2.2018 * J, text: 'Critical point near 2.2018 J (Campostrini et al. 2006)' };
  if (s.model === 'heisenberg' && s.lattice === 'cubic') return { T: 1.4430 * J, text: 'Critical point near 1.4430 J (Campostrini et al. 2002)' };
  return null;
}
/** Complete elliptic integral of the first kind K(k) by the arithmetic-geometric mean. */
export function ellipK(k: number): number { let a = 1, b = Math.sqrt(1 - k * k); for (let i = 0; i < 40; i++) { const an = (a + b) / 2; b = Math.sqrt(a * b); a = an; if (Math.abs(a - b) < 1e-16) break; } return Math.PI / (2 * a); }
/** Onsager's internal energy per site of the square-lattice Ising model (infinite lattice, h = 0). */
export function onsagerEnergy(T: number, J = 1): number {
  const K = J / T, k = (2 * Math.sinh(2 * K)) / Math.cosh(2 * K) ** 2, th = Math.tanh(2 * K);
  const kk = Math.min(k, 1 - 1e-15);
  return -J * (1 / th) * (1 + ((2 / Math.PI) * (2 * th * th - 1)) * ellipK(kk));
}
/** Yang's spontaneous magnetisation of the square-lattice Ising model (below T_c; 0 above). */
export function yangMagnetisation(T: number, J = 1): number { const s = Math.sinh((2 * J) / T); const x = 1 - s ** -4; return x > 0 ? x ** 0.125 : 0; }

// ---------------------------------------------------------------- a simulation
export type Sample = { e: number; m: number; mx: number; ups: number; vort: number; sz: number };
export class Sim {
  readonly s: Setup; readonly lat: Lattice; readonly rng: () => number; beta = 1; T = 1;
  spin: Uint8Array; th: Float64Array; vx: Float64Array; vy: Float64Array; vz: Float64Array;
  step = 0.5; accepted = 0; tried = 0; // proposal width for XY/Heisenberg, tuned to about 40 to 50 percent
  private stack: Int32Array; private mark: Uint8Array; private parent: Int32Array; private w: Float64Array;
  constructor(s: Setup, seed: number, hot = true) {
    this.s = s; this.lat = buildLattice(s.lattice, s.L); this.rng = makeRng(seed); const N = this.lat.N;
    this.spin = new Uint8Array(N); this.th = new Float64Array(s.model === 'xy' ? N : 0);
    const hv = s.model === 'heisenberg'; this.vx = new Float64Array(hv ? N : 0); this.vy = new Float64Array(hv ? N : 0); this.vz = new Float64Array(hv ? N : 0);
    this.stack = new Int32Array(N); this.mark = new Uint8Array(N); this.parent = new Int32Array(N); this.w = new Float64Array(Math.max(s.q, 2));
    this.reset(hot);
  }
  reset(hot: boolean) {
    const { s, lat } = this, N = lat.N, u = this.rng;
    if (s.model === 'ising') for (let i = 0; i < N; i++) this.spin[i] = hot ? (u() < 0.5 ? 0 : 1) : 1;
    else if (s.model === 'potts') for (let i = 0; i < N; i++) this.spin[i] = hot ? Math.floor(u() * s.q) : 0;
    else if (s.model === 'xy') for (let i = 0; i < N; i++) this.th[i] = hot ? 2 * Math.PI * u() : 0;
    else for (let i = 0; i < N; i++) { if (hot) { const c = 2 * u() - 1, ph = 2 * Math.PI * u(), r = Math.sqrt(1 - c * c); this.vx[i] = r * Math.cos(ph); this.vy[i] = r * Math.sin(ph); this.vz[i] = c; } else { this.vx[i] = 0; this.vy[i] = 0; this.vz[i] = 1; } }
  }
  setT(T: number) { this.T = T; this.beta = 1 / T; }
  /** Ising spin value of site i (+1 or -1). */
  private sg(i: number) { return this.spin[i] ? 1 : -1; }

  // ---- single-site updates, one sweep = N attempts
  sweep(algo: Algo) {
    if (algo === 'wolff') return this.wolffSweep();
    if (algo === 'sw') return this.swSweep();
    const { s, lat, rng: u, beta } = this, N = lat.N, z = lat.z, nb = lat.nbr, J = s.J, h = s.h;
    if (s.model === 'ising') {
      if (algo === 'metropolis') {
        // precompute acceptance for each local field value (sum of neighbours -z..z) and spin
        for (let n = 0; n < N; n++) {
          const i = Math.floor(u() * N); let f = 0; for (let k = 0; k < z; k++) f += this.sg(nb[i * z + k]);
          const si = this.sg(i), dE = 2 * si * (J * f + h);
          if (dE <= 0 || u() < Math.exp(-beta * dE)) this.spin[i] ^= 1;
        }
      } else {
        for (let n = 0; n < N; n++) {
          const i = Math.floor(u() * N); let f = 0; for (let k = 0; k < z; k++) f += this.sg(nb[i * z + k]);
          const pUp = 1 / (1 + Math.exp(-2 * beta * (J * f + h))); this.spin[i] = u() < pUp ? 1 : 0;
        }
      }
    } else if (s.model === 'potts') {
      const q = s.q, cnt = this.w;
      for (let n = 0; n < N; n++) {
        const i = Math.floor(u() * N);
        if (algo === 'metropolis') {
          const old = this.spin[i]; let nw = Math.floor(u() * (q - 1)); if (nw >= old) nw++;
          let a = 0, b = 0; for (let k = 0; k < z; k++) { const t = this.spin[nb[i * z + k]]; if (t === old) a++; else if (t === nw) b++; }
          const dE = -J * (b - a);
          if (dE <= 0 || u() < Math.exp(-beta * dE)) { this.spin[i] = nw; }
        } else {
          for (let a = 0; a < q; a++) cnt[a] = 0;
          for (let k = 0; k < z; k++) cnt[this.spin[nb[i * z + k]]]++;
          let mx = 0; for (let a = 0; a < q; a++) if (cnt[a] > mx) mx = cnt[a];
          let tot = 0; for (let a = 0; a < q; a++) { cnt[a] = Math.exp(beta * J * (cnt[a] - mx)); tot += cnt[a]; }
          let r = u() * tot, a = 0; for (; a < q - 1; a++) { r -= cnt[a]; if (r < 0) break; }
          this.spin[i] = a;
        }
      }
    } else if (s.model === 'xy') {
      const th = this.th, st = this.step;
      for (let n = 0; n < N; n++) {
        const i = Math.floor(u() * N), old = th[i], nw = old + st * (2 * u() - 1);
        let fx = 0, fy = 0; for (let k = 0; k < z; k++) { const t = th[nb[i * z + k]]; fx += Math.cos(t); fy += Math.sin(t); }
        const dE = -J * (fx * (Math.cos(nw) - Math.cos(old)) + fy * (Math.sin(nw) - Math.sin(old))) - h * (Math.cos(nw) - Math.cos(old));
        this.tried++;
        if (dE <= 0 || u() < Math.exp(-beta * dE)) { th[i] = nw; this.accepted++; }
      }
    } else {
      const { vx, vy, vz } = this, st = this.step;
      const gauss = () => { const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u(); return [r * Math.cos(a), r * Math.sin(a)]; };
      for (let n = 0; n < N; n++) {
        const i = Math.floor(u() * N); let fx = 0, fy = 0, fz = 0;
        for (let k = 0; k < z; k++) { const j = nb[i * z + k]; fx += vx[j]; fy += vy[j]; fz += vz[j]; }
        fx *= J; fy *= J; fz = fz * J + h;
        if (algo === 'heatbath') {
          const H = Math.sqrt(fx * fx + fy * fy + fz * fz);
          if (H < 1e-12) { const c = 2 * u() - 1, ph = 2 * Math.PI * u(), r = Math.sqrt(1 - c * c); vx[i] = r * Math.cos(ph); vy[i] = r * Math.sin(ph); vz[i] = c; continue; }
          const bH = beta * H, c = 1 + Math.log(u() + (1 - u()) * Math.exp(-2 * bH)) / bH, sn = Math.sqrt(Math.max(0, 1 - c * c)), ph = 2 * Math.PI * u();
          // build an orthonormal frame around the field direction
          const ex = fx / H, ey = fy / H, ez = fz / H; let ax = 1, ay = 0, az = 0; if (Math.abs(ex) > 0.9) { ax = 0; ay = 1; }
          let p1x = ey * az - ez * ay, p1y = ez * ax - ex * az, p1z = ex * ay - ey * ax; const n1 = Math.hypot(p1x, p1y, p1z); p1x /= n1; p1y /= n1; p1z /= n1;
          const p2x = ey * p1z - ez * p1y, p2y = ez * p1x - ex * p1z, p2z = ex * p1y - ey * p1x;
          vx[i] = c * ex + sn * (Math.cos(ph) * p1x + Math.sin(ph) * p2x); vy[i] = c * ey + sn * (Math.cos(ph) * p1y + Math.sin(ph) * p2y); vz[i] = c * ez + sn * (Math.cos(ph) * p1z + Math.sin(ph) * p2z);
        } else {
          const [g1, g2] = gauss(), [g3] = gauss();
          let nx = vx[i] + st * g1, ny = vy[i] + st * g2, nz = vz[i] + st * g3; const r = Math.hypot(nx, ny, nz); nx /= r; ny /= r; nz /= r;
          const dE = -((nx - vx[i]) * fx + (ny - vy[i]) * fy + (nz - vz[i]) * fz);
          this.tried++;
          if (dE <= 0 || u() < Math.exp(-beta * dE)) { vx[i] = nx; vy[i] = ny; vz[i] = nz; this.accepted++; }
        }
      }
    }
  }
  /** Adjust the proposal width of XY and Heisenberg Metropolis moves towards about 45 percent acceptance. */
  tune() {
    if (this.tried < 200) return;
    const a = this.accepted / this.tried; this.accepted = 0; this.tried = 0;
    this.step = Math.min(this.s.model === 'xy' ? Math.PI : 3, Math.max(0.02, this.step * (a > 0.45 ? 1.15 : 0.87)));
  }

  // ---- cluster updates
  /** One Wolff "sweep": cluster flips until at least N sites have been flipped (the work of one Metropolis sweep). */
  frozen = false; avgCluster = 1;
  private wolffSweep() {
    // A fixed number of cluster flips per sweep (a stopping rule that depends on the cluster sizes would bias the averages).
    const N = this.lat.N, nf = Math.max(1, Math.round(N / this.avgCluster)); let tot = 0;
    for (let k = 0; k < nf; k++) tot += this.wolffCluster();
    if (!this.frozen) this.avgCluster = Math.max(1, 0.7 * this.avgCluster + 0.3 * (tot / nf));
  }
  wolffCluster(): number {
    const { s, lat, rng: u, beta } = this, z = lat.z, nb = lat.nbr, J = s.J, st = this.stack, mark = this.mark; mark.fill(0);
    const seed = Math.floor(u() * lat.N); let sp = 0, size = 0; st[sp++] = seed; mark[seed] = 1;
    if (s.model === 'ising') {
      const pb = 1 - Math.exp(-2 * beta * J), v = this.spin[seed];
      while (sp) { const i = st[--sp]; this.spin[i] ^= 1; size++; for (let k = 0; k < z; k++) { const j = nb[i * z + k]; if (!mark[j] && this.spin[j] === v && u() < pb) { mark[j] = 1; st[sp++] = j; } } }
      // note: spin[i] was flipped when popped; neighbours compare with the original value v, and flipped sites are marked
    } else if (s.model === 'potts') {
      const pb = 1 - Math.exp(-beta * J), v = this.spin[seed]; let nw = Math.floor(u() * (s.q - 1)); if (nw >= v) nw++;
      while (sp) { const i = st[--sp]; this.spin[i] = nw; size++; for (let k = 0; k < z; k++) { const j = nb[i * z + k]; if (!mark[j] && this.spin[j] === v && u() < pb) { mark[j] = 1; st[sp++] = j; } } }
    } else if (s.model === 'xy') {
      const th = this.th, phi = 2 * Math.PI * u(), rx = Math.cos(phi), ry = Math.sin(phi);
      const proj = (t: number) => Math.cos(t) * rx + Math.sin(t) * ry;
      while (sp) {
        const i = st[--sp], pi = proj(th[i]); th[i] = 2 * phi + Math.PI - th[i]; size++;
        for (let k = 0; k < z; k++) { const j = nb[i * z + k]; if (mark[j]) continue; const pj = proj(th[j]), a = -2 * beta * J * pi * pj; if (a < 0 && u() < 1 - Math.exp(a)) { mark[j] = 1; st[sp++] = j; } }
      }
    } else {
      const { vx, vy, vz } = this, c = 2 * u() - 1, ph = 2 * Math.PI * u(), r0 = Math.sqrt(1 - c * c), rx = r0 * Math.cos(ph), ry = r0 * Math.sin(ph), rz = c;
      while (sp) {
        const i = st[--sp], pi = vx[i] * rx + vy[i] * ry + vz[i] * rz; vx[i] -= 2 * pi * rx; vy[i] -= 2 * pi * ry; vz[i] -= 2 * pi * rz; size++;
        for (let k = 0; k < z; k++) { const j = nb[i * z + k]; if (mark[j]) continue; const pj = vx[j] * rx + vy[j] * ry + vz[j] * rz, a = -2 * beta * J * pi * pj; if (a < 0 && u() < 1 - Math.exp(a)) { mark[j] = 1; st[sp++] = j; } }
      }
    }
    return size;
  }
  private find(x: number): number { const p = this.parent; while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; }
  private swSweep() {
    const { s, lat, rng: u, beta } = this, N = lat.N, p = this.parent, pb = 1 - Math.exp(-beta * s.J * (s.model === 'ising' ? 2 : 1));
    for (let i = 0; i < N; i++) p[i] = i;
    for (let b = 0; b < lat.bi.length; b++) { const i = lat.bi[b], j = lat.bj[b]; if (this.spin[i] === this.spin[j] && u() < pb) { const a = this.find(i), c = this.find(j); if (a !== c) p[a] = c; } }
    const lab = new Int32Array(N).fill(-1), q = s.model === 'ising' ? 2 : s.q;
    for (let i = 0; i < N; i++) { const r = this.find(i); if (lab[r] < 0) lab[r] = Math.floor(u() * q); this.spin[i] = lab[r]; }
  }

  // ---- measurement
  measure(): Sample {
    const { s, lat } = this, N = lat.N, J = s.J;
    let e = 0, m = 0, mx = 0, ups = 0, vort = 0, sz = 0;
    if (s.model === 'ising') {
      let sum = 0, bond = 0; for (let i = 0; i < N; i++) sum += this.sg(i); for (let b = 0; b < lat.bi.length; b++) bond += this.sg(lat.bi[b]) * this.sg(lat.bj[b]);
      e = (-J * bond - s.h * sum) / N; mx = sum / N; m = Math.abs(mx);
    } else if (s.model === 'potts') {
      const q = s.q, c = new Float64Array(q); let bond = 0; for (let i = 0; i < N; i++) c[this.spin[i]]++; for (let b = 0; b < lat.bi.length; b++) if (this.spin[lat.bi[b]] === this.spin[lat.bj[b]]) bond++;
      let mxc = 0; for (let a = 0; a < q; a++) if (c[a] > mxc) mxc = c[a];
      e = (-J * bond) / N; m = ((q * mxc) / N - 1) / (q - 1); mx = m;
    } else if (s.model === 'xy') {
      const th = this.th; let cx = 0, sy = 0, bond = 0, Ix = 0, Cx = 0;
      for (let i = 0; i < N; i++) { cx += Math.cos(th[i]); sy += Math.sin(th[i]); }
      for (let b = 0; b < lat.bi.length; b++) { const d = th[lat.bi[b]] - th[lat.bj[b]], c = Math.cos(d), sn = Math.sin(d); bond += c; Cx += lat.bx[b] * lat.bx[b] * c; Ix += lat.bx[b] * sn; }
      e = (-J * bond - s.h * cx) / N; m = Math.hypot(cx, sy) / N; mx = cx / N;
      // helicity modulus (stiffness) for a twist along x: (1/N) [ J sum bx^2 cos - beta J^2 (sum bx sin)^2 ]; for the square lattice and cubic the x-bonds only
      const dimNorm = lat.kind === 'triangular' ? 1 : 1; ups = (J * Cx - this.beta * J * J * Ix * Ix) / N / dimNorm;
      if (lat.kind === 'square') vort = this.vortexCount();
    } else {
      let ax = 0, ay = 0, az = 0, bond = 0;
      for (let i = 0; i < N; i++) { ax += this.vx[i]; ay += this.vy[i]; az += this.vz[i]; }
      for (let b = 0; b < lat.bi.length; b++) { const i = lat.bi[b], j = lat.bj[b]; bond += this.vx[i] * this.vx[j] + this.vy[i] * this.vy[j] + this.vz[i] * this.vz[j]; }
      e = (-J * bond - s.h * az) / N; m = Math.hypot(ax, ay, az) / N; mx = ax / N; sz = az / N;
    }
    return { e, m, mx, ups, vort, sz };
  }
  /** Number of vortices plus antivortices on the plaquettes of a square lattice. */
  vortexCount(): number { const g = this.vortexGrid(); let n = 0; for (let i = 0; i < g.length; i++) if (g[i] !== 0) n++; return n; }
  /** Winding number of every plaquette (x, y to x+1, y+1): +1 vortex, -1 antivortex. */
  vortexGrid(): Int8Array {
    const L = this.s.L, th = this.th, out = new Int8Array(L * L);
    const wrap = (d: number) => { while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; };
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const a = th[y * L + x], b = th[y * L + ((x + 1) % L)], c = th[((y + 1) % L) * L + ((x + 1) % L)], d = th[((y + 1) % L) * L + x];
      out[y * L + x] = Math.round((wrap(b - a) + wrap(c - b) + wrap(d - c) + wrap(a - d)) / (2 * Math.PI));
    }
    return out;
  }
}

// ---------------------------------------------------------------- statistics
export const mean = (a: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : NaN; };
/** Standard error of the mean from block averages (binning). */
export function binnedError(a: ArrayLike<number>, nb = 20): number {
  const n = a.length, bs = Math.floor(n / nb); if (bs < 1) return NaN; const bm: number[] = [];
  for (let b = 0; b < nb; b++) { let s = 0; for (let i = 0; i < bs; i++) s += a[b * bs + i]; bm.push(s / bs); }
  const mu = mean(bm); let v = 0; for (const x of bm) v += (x - mu) ** 2; return Math.sqrt(v / (nb - 1) / nb);
}
/** Integrated autocorrelation time (in measurements) by Sokal's automatic window (c = 6). Returns tau_int where tau_int = 1/2 for white noise. */
export function tauInt(a: ArrayLike<number>, c = 6): number {
  const n = a.length; if (n < 16) return NaN;
  const mu = mean(a); const x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = a[i] - mu;
  let c0 = 0; for (let i = 0; i < n; i++) c0 += x[i] * x[i]; c0 /= n; if (c0 === 0) return 0.5;
  let tau = 0.5; const maxT = Math.min(n >> 1, 2000);
  for (let t = 1; t < maxT; t++) { let s = 0; for (let i = 0; i + t < n; i++) s += x[i] * x[i + t]; tau += s / (n - t) / c0; if (t >= c * tau) break; }
  return Math.max(0.5, tau);
}
export type Moments = { e: number; e2: number; m: number; m2: number; m4: number; ups: number; ups2: number; vort: number; mx: number };
/** Per-block raw moments of a series of samples. */
export function blockMoments(S: Sample[], nb = 20): Moments[] {
  const bs = Math.floor(S.length / nb), out: Moments[] = [];
  for (let b = 0; b < nb && bs > 0; b++) {
    const o: Moments = { e: 0, e2: 0, m: 0, m2: 0, m4: 0, ups: 0, ups2: 0, vort: 0, mx: 0 };
    for (let i = 0; i < bs; i++) { const s = S[b * bs + i]; o.e += s.e; o.e2 += s.e * s.e; o.m += s.m; o.m2 += s.m * s.m; o.m4 += s.m ** 4; o.ups += s.ups; o.ups2 += s.ups * s.ups; o.vort += s.vort; o.mx += s.mx; }
    for (const k of Object.keys(o) as (keyof Moments)[]) o[k] /= bs; out.push(o);
  }
  return out;
}
export type Derived = { e: number; m: number; m2: number; C: number; chi: number; chiAbs: number; U: number; ups: number; vort: number };
/** Derived observables from the averaged moments. N sites, beta = 1/T. */
export function derive(mo: Moments, N: number, beta: number, g = 3): Derived {
  return { e: mo.e, m: mo.m, m2: mo.m2, C: beta * beta * N * (mo.e2 - mo.e * mo.e), chi: beta * N * (mo.m2 - mo.m * mo.m), chiAbs: beta * N * mo.m2, U: 1 - mo.m4 / (g * mo.m2 * mo.m2), ups: mo.ups, vort: mo.vort };
}
/** Binder cumulant constant g = (n + 2) / n for an n-component order parameter: 3 (Ising, Potts), 2 (XY), 5/3 (Heisenberg). */
export const binderG = (m: ModelKind) => (m === 'xy' ? 2 : m === 'heisenberg' ? 5 / 3 : 3);
export type Est = { v: number; err: number };
export type Result = Record<keyof Derived, Est>;
/** Values and jackknife errors (blocks left out one at a time) of every derived observable. */
export function jackknife(blocks: Moments[], N: number, beta: number, g = 3): Result {
  const nb = blocks.length, keys = Object.keys(blocks[0]) as (keyof Moments)[], tot = {} as Moments;
  for (const k of keys) tot[k] = blocks.reduce((s, b) => s + b[k], 0);
  const full = derive(Object.fromEntries(keys.map((k) => [k, tot[k] / nb])) as Moments, N, beta, g);
  const jk: Derived[] = blocks.map((b) => derive(Object.fromEntries(keys.map((k) => [k, (tot[k] - b[k]) / (nb - 1)])) as Moments, N, beta, g));
  const out = {} as Result;
  for (const k of Object.keys(full) as (keyof Derived)[]) {
    const mu = jk.reduce((s, d) => s + d[k], 0) / nb; let v = 0; for (const d of jk) v += (d[k] - mu) ** 2;
    out[k] = { v: full[k], err: Math.sqrt(((nb - 1) / nb) * v) };
  }
  return out;
}
/** Jackknife error of an arbitrary function of the series (used by the checks against numpy). */
export function jackknifeGeneric(x: ArrayLike<number>, nb: number, f: (blocks: number[][]) => number): { v: number; err: number } {
  const bs = Math.floor(x.length / nb), blocks: number[][] = [];
  for (let b = 0; b < nb; b++) blocks.push(Array.from({ length: bs }, (_, i) => x[b * bs + i]));
  const v = f(blocks), jk: number[] = [];
  for (let b = 0; b < nb; b++) jk.push(f(blocks.filter((_, j) => j !== b)));
  const mu = mean(jk); let s = 0; for (const t of jk) s += (t - mu) ** 2;
  return { v, err: Math.sqrt(((nb - 1) / nb) * s) };
}

// ---------------------------------------------------------------- one temperature point
export type PointOpts = { equil: number; meas: number; every: number; algo: Algo; nb: number };
export type Point = { T: number; L: number; N: number; res: Result; tauE: number; tauM: number; samples: Sample[]; acc: number | null; meanCluster: number | null };
export function runPoint(sim: Sim, T: number, o: PointOpts, onSweep?: (n: number) => boolean | void): Point | null {
  sim.setT(T); sim.accepted = 0; sim.tried = 0; sim.frozen = false;
  const adapt = (sim.s.model === 'xy' || sim.s.model === 'heisenberg') && o.algo === 'metropolis';
  for (let i = 0; i < o.equil; i++) { sim.sweep(o.algo); if (adapt && i % 10 === 9) sim.tune(); if (onSweep?.(i)) return null; }
  sim.accepted = 0; sim.tried = 0; sim.frozen = true;
  const S: Sample[] = [];
  for (let i = 0; i < o.meas; i++) { for (let k = 0; k < o.every; k++) sim.sweep(o.algo); S.push(sim.measure()); if (onSweep?.(o.equil + i)) return null; }
  const nb = Math.max(4, Math.min(o.nb, Math.floor(S.length / 4)));
  const res = jackknife(blockMoments(S, nb), sim.lat.N, sim.beta, binderG(sim.s.model));
  return { T, L: sim.s.L, N: sim.lat.N, res, tauE: tauInt(S.map((x) => x.e)) * o.every, tauM: tauInt(S.map((x) => x.m)) * o.every, samples: S, acc: sim.tried ? sim.accepted / sim.tried : null, meanCluster: null };
}

// ---------------------------------------------------------------- Binder crossings and reweighting
/** Where the Binder curves of two sizes cross (linear interpolation of U_a - U_b), or null. */
export function binderCrossing(T: number[], Ua: number[], Ub: number[]): number | null {
  for (let i = 0; i + 1 < T.length; i++) {
    const d0 = Ua[i] - Ub[i], d1 = Ua[i + 1] - Ub[i + 1];
    if (Number.isFinite(d0) && Number.isFinite(d1) && d0 * d1 <= 0 && d0 !== d1) return T[i] + ((T[i + 1] - T[i]) * d0) / (d0 - d1);
  }
  return null;
}
/** Single-histogram reweighting (Ferrenberg and Swendsen 1988) of per-site samples taken at beta0 to the betas given. */
export function reweight(samples: { e: number; m: number }[], N: number, beta0: number, betas: number[], g = 3): Derived[] {
  const out: Derived[] = [];
  for (const b of betas) {
    // weights exp(-(b - b0) E) with E = N e; shift by the largest exponent for stability
    let mx = -Infinity; const ex = samples.map((s) => -(b - beta0) * N * s.e); for (const x of ex) if (x > mx) mx = x;
    const w = ex.map((x) => Math.exp(x - mx)); const Z = w.reduce((a, c) => a + c, 0);
    const av = (f: (s: { e: number; m: number }) => number) => samples.reduce((a, s, i) => a + w[i] * f(s), 0) / Z;
    const mo: Moments = { e: av((s) => s.e), e2: av((s) => s.e * s.e), m: av((s) => s.m), m2: av((s) => s.m * s.m), m4: av((s) => s.m ** 4), ups: 0, ups2: 0, vort: 0, mx: 0 };
    out.push(derive(mo, N, b, g));
  }
  return out;
}

export const MODEL_NAMES: Record<ModelKind, string> = { ising: 'Ising', potts: 'Potts', xy: 'XY', heisenberg: 'Heisenberg' };
export type Preset = { id: string; name: string; note: string; setup: Setup; algo: Algo; sizes: number[]; T0: number; T1: number; nT: number; equil: number; meas: number };
const S0 = (model: ModelKind, lattice: LatticeKind, p: Partial<Setup> = {}): Setup => ({ model, lattice, L: 16, q: 3, J: 1, h: 0, ...p });
export const PRESETS: Preset[] = [
  { id: 'ising2d', name: '2D Ising, square lattice (Onsager)', note: 'The exactly solved case. The Binder curves of different sizes cross at T_c = 2.2692 J; the exact energy and magnetisation (dashed) lie on the data.', setup: S0('ising', 'square'), algo: 'wolff', sizes: [8, 16, 32], T0: 1.6, T1: 3.2, nT: 17, equil: 300, meas: 1500 },
  { id: 'potts3', name: '3-state Potts, square lattice', note: 'Continuous transition at T_c = 1/ln(1 + sqrt 3) = 0.9950 J; Metropolis is slow near it, so use Swendsen-Wang or Wolff.', setup: S0('potts', 'square', { q: 3 }), algo: 'sw', sizes: [8, 16, 32], T0: 0.7, T1: 1.3, nT: 17, equil: 300, meas: 1500 },
  { id: 'potts5', name: '5-state Potts, square lattice (first order)', note: 'q = 5 is first order at T_c = 1/ln(1 + sqrt 5) = 0.8515 J with a very weak jump (correlation length about 2500 sites): the Binder cumulant dips instead of crossing cleanly.', setup: S0('potts', 'square', { q: 5 }), algo: 'sw', sizes: [12, 24], T0: 0.75, T1: 0.95, nT: 13, equil: 400, meas: 2000 },
  { id: 'xy2d', name: '2D XY model: BKT transition and vortices', note: 'No true order in 2D; the helicity modulus drops from 2T/pi at the BKT temperature near 0.893 J (the straight line is the universal jump), and vortex pairs unbind.', setup: S0('xy', 'square'), algo: 'wolff', sizes: [16, 32], T0: 0.4, T1: 1.4, nT: 15, equil: 400, meas: 1500 },
  { id: 'heis3d', name: '3D classical Heisenberg, cubic lattice', note: 'Continuous transition at T_c = 1.4430 J (Campostrini et al. 2002); Wolff reflections keep the correlation time short.', setup: S0('heisenberg', 'cubic', { L: 8 }), algo: 'wolff', sizes: [6, 8, 12], T0: 1.0, T1: 2.0, nT: 11, equil: 300, meas: 1200 },
  { id: 'isingtri', name: '2D Ising, triangular lattice', note: 'Ferromagnetic Ising on the triangular lattice: T_c = 4J / ln 3 = 3.641 J (Houtappel 1950).', setup: S0('ising', 'triangular'), algo: 'wolff', sizes: [12, 24, 36], T0: 3.0, T1: 4.4, nT: 15, equil: 300, meas: 1500 },
  { id: 'ising3d', name: '3D Ising, cubic lattice', note: 'T_c = 4.5115 J (series and Monte Carlo); the critical exponents are not exactly known, but numerically beta = 0.3265, nu = 0.6300.', setup: S0('ising', 'cubic', { L: 8 }), algo: 'wolff', sizes: [6, 8, 12], T0: 3.8, T1: 5.2, nT: 15, equil: 300, meas: 1500 },
  { id: 'ising-field', name: '2D Ising in a field (Metropolis)', note: 'A field h removes the transition: the magnetisation is smooth through 2.27 J. Cluster updates cannot be used with a field.', setup: S0('ising', 'square', { h: 0.2 }), algo: 'metropolis', sizes: [16, 32], T0: 1.6, T1: 3.2, nT: 13, equil: 500, meas: 2000 },
];

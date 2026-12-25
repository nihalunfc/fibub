// Time value of money, same sign rule as spreadsheets: money you pay out is negative, money you get is positive.
// pv*(1+r)^n + pmt*(1+r*t)*((1+r)^n-1)/r + fv = 0   (t = 1 for payments at the start of each period)
export type Unknown = 'pv' | 'fv' | 'pmt' | 'rate' | 'nper';
export type Tvm = { pv: number; fv: number; pmt: number; rate: number; nper: number; begin: boolean };

const growth = (r: number, n: number, t: number) => (r === 0 ? n : ((1 + r * t) * (Math.pow(1 + r, n) - 1)) / r);

export const fvOf = (r: number, n: number, pmt: number, pv: number, t: number) => -(pv * Math.pow(1 + r, n) + pmt * growth(r, n, t));
export const pvOf = (r: number, n: number, pmt: number, fv: number, t: number) => -(fv + pmt * growth(r, n, t)) / Math.pow(1 + r, n);
export const pmtOf = (r: number, n: number, pv: number, fv: number, t: number) => -(fv + pv * Math.pow(1 + r, n)) / growth(r, n, t);

export function nperOf(r: number, pmt: number, pv: number, fv: number, t: number): number {
  if (r === 0) return -(pv + fv) / pmt;
  const k = pmt * (1 + r * t) / r;
  const a = k - fv, b = k + pv;
  if (a / b <= 0 || !Number.isFinite(a / b)) return NaN;
  return Math.log(a / b) / Math.log(1 + r);
}

export function rateOf(n: number, pmt: number, pv: number, fv: number, t: number): number {
  const f = (r: number) => pv * Math.pow(1 + r, n) + pmt * growth(r, n, t) + fv;
  // scan for a sign change from -0.99 up, then bisect
  let prevR = -0.99, prev = f(prevR);
  const steps = [];
  for (let r = -0.9; r <= 10; r += 0.01) steps.push(r);
  for (let r = 10.5; r <= 1000; r *= 1.5) steps.push(r);
  let best = NaN, bestAbs = Infinity;
  for (const r of steps) {
    const v = f(r);
    if (Number.isFinite(prev) && Number.isFinite(v) && prev * v <= 0) {
      let lo = prevR, hi = r, flo = prev;
      for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
      const root = (lo + hi) / 2;
      if (Math.abs(root) < bestAbs) { best = root; bestAbs = Math.abs(root); }
    }
    prevR = r; prev = v;
  }
  return best;
}

export function solve(u: Unknown, x: Tvm): number {
  const t = x.begin ? 1 : 0;
  switch (u) {
    case 'pv': return pvOf(x.rate, x.nper, x.pmt, x.fv, t);
    case 'fv': return fvOf(x.rate, x.nper, x.pmt, x.pv, t);
    case 'pmt': return pmtOf(x.rate, x.nper, x.pv, x.fv, t);
    case 'nper': return nperOf(x.rate, x.pmt, x.pv, x.fv, t);
    case 'rate': return rateOf(x.nper, x.pmt, x.pv, x.fv, t);
  }
}

// Balance after each period, for the table (first 'rows' periods are fine, caller trims).
export function schedule(x: Tvm, periods: number): { n: number; balance: number }[] {
  const out = [{ n: 0, balance: x.pv }];
  let b = x.pv;
  for (let k = 1; k <= periods; k++) {
    if (x.begin) b = (b + x.pmt) * (1 + x.rate); else b = b * (1 + x.rate) + x.pmt;
    out.push({ n: k, balance: b });
  }
  return out;
}

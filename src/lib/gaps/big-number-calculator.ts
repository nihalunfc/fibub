// Arbitrary-precision decimals as BigInt scaled integers: value = n / 10^s. No DOM.
export type Dec = { n: bigint; s: number };
const P10 = (k: number): bigint => 10n ** BigInt(k);
const MAX_DIGITS = 200000;

export const parse = (text: string): Dec | null => {
  const t = text.trim().replace(/[,\s_]/g, '');
  const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(t);
  if (!m || (!m[2] && !m[3])) return null;
  const frac = m[3] || '', ex = m[4] ? parseInt(m[4], 10) : 0;
  if (Math.abs(ex) > 100000) return null;
  let n = BigInt((m[2] || '0') + frac);
  let s = frac.length - ex;
  if (s < 0) { n *= P10(-s); s = 0; }
  return { n: m[1] === '-' ? -n : n, s };
};
export const int = (n: bigint | number): Dec => ({ n: BigInt(n), s: 0 });

// Plain decimal text; trim drops trailing zeros after the point.
export const fmt = (d: Dec, trim = true): string => {
  const neg = d.n < 0n;
  let digits = (neg ? -d.n : d.n).toString();
  let out: string;
  if (d.s === 0) out = digits;
  else {
    digits = digits.padStart(d.s + 1, '0');
    out = digits.slice(0, digits.length - d.s) + '.' + digits.slice(digits.length - d.s);
    if (trim) out = out.replace(/\.?0+$/, '');
  }
  return (neg && /[1-9]/.test(out) ? '-' : '') + out;
};

const align = (a: Dec, b: Dec): [bigint, bigint, number] => {
  const s = Math.max(a.s, b.s);
  return [a.n * P10(s - a.s), b.n * P10(s - b.s), s];
};
export const add = (a: Dec, b: Dec): Dec => { const [x, y, s] = align(a, b); return { n: x + y, s }; };
export const sub = (a: Dec, b: Dec): Dec => { const [x, y, s] = align(a, b); return { n: x - y, s }; };
export const mul = (a: Dec, b: Dec): Dec => ({ n: a.n * b.n, s: a.s + b.s });

// Divide bigints, rounding half away from zero.
const divRound = (num: bigint, den: bigint): bigint => {
  const neg = (num < 0n) !== (den < 0n);
  const an = num < 0n ? -num : num, ad = den < 0n ? -den : den;
  const q = (2n * an + ad) / (2n * ad);
  return neg ? -q : q;
};
export const div = (a: Dec, b: Dec, places: number): Dec => {
  if (b.n === 0n) throw new Error('Cannot divide by zero.');
  const p = clampPlaces(places);
  // (a.n / 10^a.s) / (b.n / 10^b.s) * 10^p
  const num = a.n * P10(p + b.s), den = b.n * P10(a.s);
  return { n: divRound(num, den), s: p };
};
export const mod = (a: Dec, b: Dec): Dec => {
  if (b.n === 0n) throw new Error('Cannot take a remainder by zero.');
  const [x, y, s] = align(a, b);
  return { n: x % y, s };
};
const clampPlaces = (p: number): number => {
  const k = Math.floor(p);
  if (!(k >= 0) || k > 10000) throw new Error('Decimal places must be between 0 and 10000.');
  return k;
};
const needInt = (d: Dec, what: string): bigint => {
  const r = d.n % P10(d.s);
  if (d.s > 0 && r !== 0n) throw new Error(what + ' must be a whole number.');
  return d.n / P10(d.s);
};
export const isInt = (d: Dec): boolean => d.s === 0 || d.n % P10(d.s) === 0n;

export const pow = (a: Dec, e: Dec, places = 20): Dec => {
  const k = needInt(e, 'The exponent');
  if (k > 100000n || k < -100000n) throw new Error('Exponent must be between -100000 and 100000.');
  const m = Number(k < 0n ? -k : k);
  const est = (a.n < 0n ? -a.n : a.n).toString().length * m;
  if (est > MAX_DIGITS) throw new Error('That answer would have more than ' + MAX_DIGITS.toLocaleString('en-US') + ' digits.');
  if (k === 0n) { if (a.n === 0n) throw new Error('0 to the power 0 is not defined.'); return int(1); }
  const r: Dec = { n: a.n ** BigInt(m), s: a.s * m };
  return k > 0n ? r : div(int(1), r, places);
};
export const factorial = (x: Dec): Dec => {
  const k = needInt(x, 'The number');
  if (k < 0n) throw new Error('Factorial needs a number of 0 or more.');
  if (k > 5000n) throw new Error('Factorial is limited to 5000.');
  let r = 1n;
  for (let i = 2n; i <= k; i++) r *= i;
  return int(r);
};
const isqrt = (n: bigint): bigint => {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
};
// Square root rounded to `places` decimal places.
export const sqrt = (a: Dec, places: number): Dec => {
  if (a.n < 0n) throw new Error('Square root needs a number of 0 or more.');
  const p = clampPlaces(places);
  // sqrt(a.n / 10^s) * 10^(p+1) = sqrt(a.n * 10^(2(p+1) - s)); make the exponent even-safe
  let sh = 2 * (p + 1) - a.s, n = a.n;
  if (sh < 0) { n = a.n / P10(-sh); sh = 0; }
  const r = isqrt(n * P10(sh)); // p+1 decimals, cut
  return { n: (r + 5n) / 10n, s: p };
};
const babs = (x: bigint) => (x < 0n ? -x : x);
export const gcd = (a: Dec, b: Dec): Dec => {
  let x = babs(needInt(a, 'GCD needs whole numbers; the first number')), y = babs(needInt(b, 'GCD needs whole numbers; the second number'));
  while (y) [x, y] = [y, x % y];
  return int(x);
};
export const lcm = (a: Dec, b: Dec): Dec => {
  const g = gcd(a, b).n, x = babs(needInt(a, 'LCM')), y = babs(needInt(b, 'LCM'));
  return int(g === 0n ? 0n : (x / g) * y);
};
// Digits before and after the point (trailing zeros after the point ignored).
export const digitCount = (d: Dec) => {
  const t = fmt(d).replace('-', '');
  const [i, f = ''] = t.split('.');
  return { int: i === '0' ? 1 : i.length, frac: f.length, total: (i === '0' ? 0 : i.length) + f.length || 1 };
};
// Scientific notation with up to `sig` significant digits (rounded).
export const sci = (d: Dec, sig = 20): string => {
  if (d.n === 0n) return '0';
  const neg = d.n < 0n;
  const digits = babs(d.n).toString();
  let exp = digits.length - 1 - d.s;
  let mant = digits;
  if (mant.length > sig) {
    let r = (BigInt(mant.slice(0, sig)) + (mant[sig] >= '5' ? 1n : 0n)).toString();
    if (r.length > sig) { r = r.slice(0, sig); exp += 1; }
    mant = r;
  }
  mant = mant.replace(/0+$/, '') || '0';
  const m = mant[0] + (mant.length > 1 ? '.' + mant.slice(1) : '');
  return (neg ? '-' : '') + m + ' × 10^' + exp;
};

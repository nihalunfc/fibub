// Fraction maths with BigInt so big numbers never lose precision. No DOM.
export type Frac = { n: bigint; d: bigint }; // d > 0
const abs = (x: bigint) => (x < 0n ? -x : x);
export const gcd = (a: bigint, b: bigint): bigint => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a: bigint, b: bigint) => (a / gcd(a, b)) * b;
export const make = (n: bigint, d: bigint): Frac => (d < 0n ? { n: -n, d: -d } : { n, d });
export const simplify = (f: Frac): Frac => { const g = gcd(f.n, f.d) || 1n; return make(f.n / g, f.d / g); };
export const str = (f: Frac) => (f.d === 1n ? `${f.n}` : `${f.n}/${f.d}`);
export function mixed(f: Frac): string {
  const s = simplify(f); const w = abs(s.n) / s.d, r = abs(s.n) % s.d; const sign = s.n < 0n ? '-' : '';
  if (r === 0n) return `${s.n}`;
  return w === 0n ? `${sign}${r}/${s.d}` : `${sign}${w} ${r}/${s.d}`;
}
/** Decimal expansion with a repeating part in brackets, e.g. 1/6 -> "0.1(6)". */
export function decimal(f: Frac, maxDigits = 60): { text: string; repeats: boolean; cut: boolean } {
  const s = simplify(f); const sign = s.n < 0n ? '-' : ''; let r = abs(s.n) % s.d; const whole = abs(s.n) / s.d;
  if (r === 0n) return { text: `${s.n}`, repeats: false, cut: false };
  const seen = new Map<string, number>(); const digits: string[] = [];
  while (r !== 0n && !seen.has(String(r)) && digits.length < maxDigits) {
    seen.set(String(r), digits.length); r *= 10n; digits.push(String(r / s.d)); r %= s.d;
  }
  if (r === 0n) return { text: `${sign}${whole}.${digits.join('')}`, repeats: false, cut: false };
  if (seen.has(String(r))) { const at = seen.get(String(r))!; return { text: `${sign}${whole}.${digits.slice(0, at).join('')}(${digits.slice(at).join('')})`, repeats: true, cut: false }; }
  return { text: `${sign}${whole}.${digits.join('')}`, repeats: false, cut: true };
}
export const percent = (f: Frac) => { const d = decimal({ n: f.n * 100n, d: f.d }); return d.text + (d.cut ? '...' : '') + '%'; };

/** Read "3/4", "2 1/2", "-1 3/4", "5", "0.75", "0.(3)", "0.1(6)" or "12.5%". Returns an error string instead of throwing. */
export function parse(input: string): Frac | string {
  let s = input.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  if (!s) return 'Type a fraction such as 3/4 or 1 1/2.';
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) { const d = BigInt(m[4]); if (d === 0n) return 'The bottom number cannot be 0.'; const v = BigInt(m[2]) * d + BigInt(m[3]); return make(m[1] ? -v : v, d); }
  if ((m = s.match(/^(-?\d+)\/(-?\d+)$/))) { const d = BigInt(m[2]); if (d === 0n) return 'The bottom number cannot be 0.'; return make(BigInt(m[1]), d); }
  if ((m = s.match(/^(-?)(\d*)\.?(\d*)(?:\((\d+)\))?(%?)$/)) && (m[2] || m[3] || m[4])) {
    const sign = m[1] ? -1n : 1n; const ip = BigInt(m[2] || '0'); const fp = m[3] || ''; const rp = m[4] || '';
    const pre = 10n ** BigInt(fp.length);
    let f: Frac;
    if (rp) { // x.fp(rp) = (ip.fp rp - ip.fp) / (10^len(fp) * (10^len(rp) - 1))
      const all = BigInt((m[2] || '0') + fp + rp) - BigInt((m[2] || '0') + fp);
      f = make(all, pre * (10n ** BigInt(rp.length) - 1n));
    } else f = make(ip * pre + BigInt(fp || '0'), pre);
    f = make(sign * f.n, f.d);
    if (m[5]) f = make(f.n, f.d * 100n);
    return simplify(f);
  }
  return `"${input.trim()}" is not a fraction. Try 3/4, 1 1/2, 0.75 or 12.5%.`;
}

export type Op = '+' | '-' | '×' | '÷';
export type Result = { value: Frac; steps: string[] } | { error: string };
const show = (f: Frac) => (f.d === 1n ? `${f.n}` : `${f.n}/${f.d}`);
export function calc(a: Frac, op: Op, b: Frac): Result {
  const steps: string[] = [];
  steps.push(`Write mixed numbers as improper fractions: ${mixed(a) !== show(a) ? `${mixed(a)} = ${show(a)}` : show(a)}, ${mixed(b) !== show(b) ? `${mixed(b)} = ${show(b)}` : show(b)}.`);
  let r: Frac;
  if (op === '+' || op === '-') {
    const L = lcm(a.d, b.d);
    const an = a.n * (L / a.d), bn = b.n * (L / b.d);
    steps.push(a.d === b.d ? `The bottoms are already the same (${a.d}).` : `Find a common bottom: the lowest common multiple of ${a.d} and ${b.d} is ${L}.`);
    if (a.d !== b.d) steps.push(`Rewrite: ${show(a)} = ${an}/${L} and ${show(b)} = ${bn}/${L}.`);
    const n = op === '+' ? an + bn : an - bn;
    steps.push(`${op === '+' ? 'Add' : 'Subtract'} the tops: ${an} ${op === '+' ? '+' : '−'} ${bn < 0n ? '(' + bn + ')' : bn} = ${n}, so the answer is ${n}/${L}.`);
    r = make(n, L);
  } else if (op === '×') {
    steps.push(`Multiply the tops and the bottoms: (${a.n} × ${b.n}) / (${a.d} × ${b.d}) = ${a.n * b.n}/${a.d * b.d}.`);
    r = make(a.n * b.n, a.d * b.d);
  } else {
    if (b.n === 0n) return { error: 'You cannot divide by zero.' };
    steps.push(`Dividing is multiplying by the flipped fraction: ${show(a)} × ${show(make(b.d, b.n))}.`);
    steps.push(`Multiply the tops and the bottoms: (${a.n} × ${make(b.d, b.n).n}) / (${a.d} × ${make(b.d, b.n).d}) = ${a.n * make(b.d, b.n).n}/${a.d * make(b.d, b.n).d}.`);
    r = make(a.n * b.d, a.d * b.n);
  }
  const g = gcd(r.n, r.d);
  if (g > 1n) { steps.push(`Simplify: the biggest number that divides ${abs(r.n)} and ${r.d} is ${g}. ${r.n}/${r.d} = ${r.n / g}/${r.d / g}.`); r = simplify(r); }
  else steps.push(`It is already as simple as it can be.`);
  if (r.d !== 1n && abs(r.n) > r.d) steps.push(`As a mixed number: ${mixed(r)}.`);
  return { value: r, steps };
}

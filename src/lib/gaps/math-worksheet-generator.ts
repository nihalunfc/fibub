// Maths worksheet generator: pure logic. The same seed and settings always give the same sheet.
export type Kind = 'add' | 'sub' | 'mul' | 'div' | 'mixed' | 'frac';
export type Opts = {
  kind: Kind;
  count: number;        // 10 to 100
  digitsA: number;      // digits in the first number (1 to 6)
  digitsB: number;      // digits in the second number (1 to 6)
  seed: number;
  noNegatives?: boolean;   // subtraction: the answer is never below 0
  remainders?: boolean;    // division: allow a remainder (otherwise whole answers)
  unlike?: boolean;        // fractions: different denominators
  mixOps?: string[];       // mixed: which of + - × ÷ to use
};
export type Problem = { a: number; b: number; op: string; ans: string; fa?: [number, number]; fb?: [number, number] };

/** Small seeded random numbers (mulberry32): same seed, same sequence. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Turn what a person types into a seed: digits are used as they are, words are hashed. */
export function seedFrom(text: string): number {
  const t = text.trim();
  if (/^\d{1,9}$/.test(t)) return +t;
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 1000000000;
}
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Smallest and largest number with this many digits (1 digit is 1 to 9, so no zero problems). */
export const range = (d: number): [number, number] => { const n = Math.min(6, Math.max(1, Math.round(d))); return [n === 1 ? 1 : 10 ** (n - 1), 10 ** n - 1]; };
const pick = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

export const fracText = (n: number, d: number): string => {
  const g = gcd(n, d) || 1; n /= g; d /= g;
  if (d === 1) return String(n);
  if (n > d) return `${Math.floor(n / d)} ${n % d}/${d}`;
  return `${n}/${d}`;
};

function one(kind: Exclude<Kind, 'mixed'>, o: Opts, r: () => number): Problem {
  const [aLo, aHi] = range(o.digitsA), [bLo, bHi] = range(o.digitsB);
  if (kind === 'add') { const a = pick(r, aLo, aHi), b = pick(r, bLo, bHi); return { a, b, op: '+', ans: String(a + b) }; }
  if (kind === 'sub') {
    let a = pick(r, aLo, aHi), b = pick(r, bLo, bHi);
    if (o.noNegatives !== false && b > a) [a, b] = [b, a];
    return { a, b, op: '-', ans: String(a - b) };
  }
  if (kind === 'mul') { const a = pick(r, aLo, aHi), b = pick(r, bLo, bHi); return { a, b, op: '×', ans: String(a * b) }; }
  if (kind === 'div') {
    const b = pick(r, bLo, bHi);
    if (o.remainders) {
      const a = pick(r, Math.max(aLo, b), aHi);
      const q = Math.floor(a / b), rem = a % b;
      return { a, b, op: '÷', ans: rem ? `${q} r ${rem}` : String(q) };
    }
    let qLo = Math.ceil(aLo / b), qHi = Math.floor(aHi / b);
    if (qLo > qHi) { qLo = 1; qHi = Math.max(1, qHi); }
    const q = pick(r, Math.max(1, qLo), Math.max(1, qHi));
    return { a: b * q, b, op: '÷', ans: String(q) };
  }
  // fractions basics: add or subtract, like or unlike denominators, answers in lowest terms
  const sub = r() < 0.5;
  let d1 = pick(r, 2, 10), d2 = o.unlike ? pick(r, 2, 10) : d1;
  let n1 = pick(r, 1, d1 - 1), n2 = pick(r, 1, d2 - 1);
  if (sub && n1 * d2 < n2 * d1) { [n1, n2] = [n2, n1]; [d1, d2] = [d2, d1]; }
  const den = d1 * d2 / gcd(d1, d2), num1 = n1 * (den / d1), num2 = n2 * (den / d2);
  const top = sub ? num1 - num2 : num1 + num2;
  return { a: 0, b: 0, op: sub ? '-' : '+', ans: top === 0 ? '0' : fracText(top, den), fa: [n1, d1], fb: [n2, d2] };
}

/** Build the sheet. Mixed sheets rotate through the chosen operations. */
export function generate(o: Opts): Problem[] {
  const count = Math.min(100, Math.max(1, Math.round(o.count)));
  const r = rng(o.seed), out: Problem[] = [], seen = new Set<string>();
  const ops = (o.mixOps && o.mixOps.length ? o.mixOps : ['+', '-', '×', '÷']);
  const map: Record<string, Exclude<Kind, 'mixed' | 'frac'>> = { '+': 'add', '-': 'sub', '×': 'mul', '÷': 'div' };
  for (let i = 0; i < count; i++) {
    const kind: Exclude<Kind, 'mixed'> = o.kind === 'mixed' ? map[ops[i % ops.length]] : o.kind;
    let p = one(kind, o, r);
    // try a few times to avoid repeating the same question
    for (let t = 0; t < 12; t++) {
      const key = `${p.op}|${p.a}|${p.b}|${p.fa}|${p.fb}`;
      if (!seen.has(key)) { seen.add(key); break; }
      p = one(kind, o, r);
    }
    out.push(p);
  }
  return out;
}

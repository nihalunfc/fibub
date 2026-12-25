// Feet-inches-fractions arithmetic. Plain TypeScript, no DOM. All lengths are inches (a float).
// 1 inch = 25.4 mm exactly (international inch).
export const MM_PER_IN = 25.4;

// Read a length such as 5' 3 1/2", 5ft 3-1/2in, 3 1/2, 7/8", 63.5 or 5'. A bare number means inches.
export function parseLength(raw: string): number | null {
  let s = raw.trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/[′’]/g, "'").replace(/[″”]/g, '"').replace(/\b(feet|foot|ft)\b\.?/g, "'").replace(/\b(inches|inch|in)\b\.?/g, '"').replace(/''/g, '"');
  let sign = 1;
  if (s.startsWith('-')) { sign = -1; s = s.slice(1).trim(); }
  let feet = 0, rest = s;
  const i = s.indexOf("'");
  if (i >= 0) {
    const f = s.slice(0, i).trim();
    if (!/^\d+(\.\d+)?$/.test(f)) return null;
    feet = Number(f); rest = s.slice(i + 1).replace(/^\s*-\s*/, '').trim();
  }
  rest = rest.replace(/"$/, '').trim();
  let inch = 0;
  if (rest) {
    const m = rest.match(/^(?:(\d+)[\s-]+)?(\d+)\s*\/\s*(\d+)$/) || rest.match(/^(\d+(?:\.\d+)?)$/);
    if (!m) return null;
    if (m.length === 2) inch = Number(m[1]);
    else { if (Number(m[3]) === 0) return null; inch = (m[1] ? Number(m[1]) : 0) + Number(m[2]) / Number(m[3]); }
  } else if (i < 0) return null;
  return sign * (feet * 12 + inch);
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// Tape-measure style text, rounded to the nearest 1/denom of an inch (denom: 1, 2, 4, 8, 16, 32 or 64).
export function format(inches: number, denom = 16): string {
  const neg = inches < 0;
  let units = Math.round(Math.abs(inches) * denom + 1e-9); // number of 1/denom steps
  const whole = Math.floor(units / denom);
  const feet = Math.floor(whole / 12), inch = whole % 12;
  let frac = units % denom, d = denom;
  if (frac) { const g = gcd(frac, d); frac /= g; d /= g; }
  const parts: string[] = [];
  if (feet) parts.push(`${feet}'`);
  if (inch || frac || !feet) parts.push(`${inch || (frac ? '' : 0)}${frac ? `${inch ? ' ' : ''}${frac}/${d}` : ''}"`);
  return (neg && units ? '-' : '') + parts.join(' ');
}

export type Calc = { ok: true; inches: number; text: string; feet: number; metres: number; mm: number; errMm: number } | { ok: false; msg: string };
export type Op = 'add' | 'sub' | 'mul' | 'div';

export function calc(a: string, op: Op, b: string, denom = 16): Calc {
  const A = parseLength(a);
  if (A === null) return { ok: false, msg: 'Could not read the first length. Try 5\' 3 1/2" or 63 1/2.' };
  let r: number;
  if (op === 'add' || op === 'sub') {
    const B = parseLength(b);
    if (B === null) return { ok: false, msg: 'Could not read the second length. Try 2\' 7 3/4" or 31 3/4.' };
    r = op === 'add' ? A + B : A - B;
  } else {
    const B = Number(b.trim().replace(/^(\d+)\s+(\d+)\/(\d+)$/, (_, w, n, d) => String(+w + +n / +d)).replace(/^(\d+)\/(\d+)$/, (_, n, d) => String(+n / +d)));
    if (b.trim() === '' || !isFinite(B)) return { ok: false, msg: op === 'mul' ? 'Type the number to multiply by, such as 3 or 2.5.' : 'Type the number to divide by, such as 4.' };
    if (op === 'div' && B === 0) return { ok: false, msg: 'You cannot divide by 0.' };
    r = op === 'mul' ? A * B : A / B;
  }
  if (Math.abs(r) > 1e7) return { ok: false, msg: 'That answer is too big to be a real length.' };
  const text = format(r, denom);
  const back = parseLength(text) ?? r;
  return { ok: true, inches: r, text, feet: r / 12, metres: (r * MM_PER_IN) / 1000, mm: r * MM_PER_IN, errMm: Math.abs(r - back) * MM_PER_IN };
}

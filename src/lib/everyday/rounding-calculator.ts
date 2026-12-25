// #T1872 Rounding calculator: exact decimal rounding with whole numbers (BigInt), so 2.675 rounds to 2.68, not 2.67. No DOM.
export type Method = 'half-up' | 'half-down' | 'half-even' | 'up' | 'down' | 'truncate' | 'away';
export const METHODS: { id: Method; name: string; line: string }[] = [
  { id: 'half-up', name: 'Half up (school rule)', line: 'A tie (exactly half) goes away from zero: 2.5 becomes 3 and -2.5 becomes -3.' },
  { id: 'half-down', name: 'Half down', line: 'A tie goes toward zero: 2.5 becomes 2.' },
  { id: 'half-even', name: 'Half to even (banker\'s)', line: 'A tie goes to the even neighbour: 2.5 becomes 2 and 3.5 becomes 4. Used in accounting and many programs.' },
  { id: 'up', name: 'Always up (ceiling)', line: 'Always toward the bigger number: 2.1 becomes 3 and -2.9 becomes -2.' },
  { id: 'down', name: 'Always down (floor)', line: 'Always toward the smaller number: 2.9 becomes 2 and -2.1 becomes -3.' },
  { id: 'truncate', name: 'Cut off (toward zero)', line: 'Drops the extra digits: 2.9 becomes 2 and -2.9 becomes -2.' },
  { id: 'away', name: 'Away from zero', line: 'Always to the number farther from zero: 2.1 becomes 3 and -2.1 becomes -3.' },
];

export type Dec = { neg: boolean; n: bigint; s: number }; // value = (neg ? -1 : 1) * n / 10^s

export function parseDec(text: string): Dec | string {
  const t = text.trim().replace(/[\s,_]/g, '');
  if (!t) return 'Type a number to round.';
  const m = /^([+-])?(\d*)\.?(\d*)$/.exec(t);
  if (!m || (!m[2] && !m[3])) return 'That is not a plain number. Use digits and one decimal point, such as 3.14159 or -1,250.5.';
  const frac = m[3] ?? '', int = m[2] ?? '';
  if (int.length + frac.length > 60) return 'That number is too long. Use 60 digits or fewer.';
  return { neg: m[1] === '-', n: BigInt((int + frac) || '0'), s: frac.length };
}

const pow10 = (k: number) => 10n ** BigInt(k);

/** Digits of n/10^s as a plain string, with `dp` decimals when dp > 0. */
export function show(neg: boolean, m: bigint, e: number): string {
  // value = m * 10^e
  let out: string;
  if (e >= 0) out = (m === 0n ? '0' : m.toString() + '0'.repeat(e));
  else { const d = -e; let str = m.toString().padStart(d + 1, '0'); out = str.slice(0, str.length - d) + '.' + str.slice(str.length - d); }
  return (neg && m !== 0n ? '-' : '') + out;
}

export type Result = { text: string; exp: number; changed: boolean; steps: string[]; tie: boolean; exact: boolean; m?: bigint };

/** Round to a multiple of 10^e (e = -2 is 2 decimal places, e = 1 is the nearest 10). */
export function roundExp(d: Dec, e: number, method: Method): Result {
  const k = d.s + e; // digits of n that are dropped
  const orig = show(d.neg, d.n, -d.s);
  let m: bigint, tie = false, exact = false, dropped = 0n;
  if (k <= 0) { m = d.n * pow10(-k); exact = true; }
  else {
    const D = pow10(k), q = d.n / D; dropped = d.n % D;
    exact = dropped === 0n; m = q;
    if (!exact) {
      const twice = dropped * 2n; tie = twice === D;
      const half = twice > D ? 1 : twice < D ? -1 : 0; // above, below or at the half way point
      let inc: boolean;
      if (method === 'up') inc = !d.neg;
      else if (method === 'down') inc = d.neg;
      else if (method === 'truncate') inc = false;
      else if (method === 'away') inc = true;
      else if (half !== 0) inc = half > 0;
      else inc = method === 'half-up' ? true : method === 'half-down' ? false : q % 2n === 1n;
      if (inc) m = q + 1n;
    }
  }
  const text = show(d.neg, m, e);
  const unit = e >= 0 ? (e === 0 ? 'ones' : `${pow10(e).toString()}s`) : `1/${pow10(-e).toString()}s`;
  const steps: string[] = [];
  const place = e === 0 ? 'the whole number (the ones place)' : e > 0 ? `the nearest ${pow10(e).toString()}` : `${-e} decimal place${-e === 1 ? '' : 's'} (the ${unit} place)`;
  steps.push(`Round ${orig} to ${place}, using "${METHODS.find((x) => x.id === method)!.name.toLowerCase()}".`);
  if (exact) steps.push(k <= 0 ? 'The number has no digits past that place, so it does not change.' : 'Everything after that place is zero, so it does not change.');
  else {
    const dr = dropped.toString().padStart(k, '0');
    const kept = show(d.neg, d.n / pow10(k), e);
    steps.push(`Keep ${kept} and look at what is cut off: ${dr.length > 12 ? dr.slice(0, 12) + '...' : dr} (the first dropped digit is ${dr[0]}).`);
    const above = dropped * 2n > pow10(k), below = dropped * 2n < pow10(k);
    const why = ['up', 'down', 'truncate', 'away'].includes(method) ? 'This rule ignores how big the cut-off part is.' : tie ? 'The cut-off part is exactly half, a tie, so the rule decides.' : above ? 'The cut-off part is more than half, so it rounds away from the kept digits.' : below ? 'The cut-off part is less than half, so the kept digits stay.' : '';
    steps.push(why);
    steps.push(`Result: ${text}.`);
  }
  return { text, exp: e, changed: text !== orig && !exact, steps: steps.filter(Boolean), tie, exact, m };
}

/** Exponent for n significant figures: the place of the first non-zero digit minus n - 1. */
export function sigExp(d: Dec, sf: number): number | null {
  if (d.n === 0n) return null;
  const digits = d.n.toString(); // leading zeros are already gone
  return digits.length - 1 - d.s - (sf - 1); // exponent of the leading digit is digits.length-1-s
}

export type Mode = { kind: 'place'; e: number } | { kind: 'dp'; n: number } | { kind: 'sf'; n: number };

export function roundNumber(text: string, mode: Mode, method: Method): Result | { error: string } {
  const d = parseDec(text); if (typeof d === 'string') return { error: d };
  if (mode.kind === 'place') return roundExp(d, mode.e, method);
  if (!Number.isInteger(mode.n) || mode.n < (mode.kind === 'sf' ? 1 : 0) || mode.n > 30) return { error: mode.kind === 'sf' ? 'Significant figures must be a whole number from 1 to 30.' : 'Decimal places must be a whole number from 0 to 30.' };
  if (mode.kind === 'dp') return roundExp(d, -mode.n, method);
  const e = sigExp(d, mode.n);
  if (e === null) return { text: '0', exp: 0, changed: false, steps: ['Zero has no significant figures to round, so it stays 0.'], tie: false, exact: true };
  let r = roundExp(d, e, method);
  // A carry (9.96 to 2 s.f. is 10.0) adds a digit: move the place up one so the answer keeps n figures.
  if (r.m !== undefined && r.m.toString().length > mode.n && r.m !== 0n) r = roundExp(d, e + 1, method);
  // Rounding 9.96 to 2 s.f. gives 10: show it with the right number of places.
  r.steps.unshift(`Significant figures count from the first non-zero digit. For ${show(d.neg, d.n, -d.s)}, ${mode.n} significant figure${mode.n === 1 ? '' : 's'} means rounding to the ${e >= 0 ? (e === 0 ? 'ones' : pow10(e).toString() + 's') : '1/' + pow10(-e).toString() + 's'} place.`);
  return r;
}

/** All methods side by side for one number and place (the comparison table). */
export function compareAll(text: string, mode: Mode): { method: Method; name: string; text: string }[] | { error: string } {
  return METHODS.map((m) => { const r = roundNumber(text, mode, m.id); return 'error' in r ? null : { method: m.id, name: m.name, text: r.text }; }).filter(Boolean) as any;
}

// #T1875 Ratio calculator: pure maths, no DOM. Standard arithmetic, no outside rates.
export const fmt = (x: number, dp = 6): string => { if (!Number.isFinite(x)) return 'n/a'; const s = x.toFixed(dp); const t = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; return t === '-0' ? '0' : t; };
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Parse "3:2:1", "3 to 2", "3, 2" or "1.5 : 2" into non-negative numbers. */
export function parseRatio(text: string): number[] | string {
  const toks = text.trim().split(/\s*(?::|\bto\b|,|;|\s)\s*/i).filter(Boolean);
  if (toks.length < 2) return 'Type at least two parts, like 3:2 or 5:3:2.';
  const out: number[] = [];
  for (const t of toks) { if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return /^-/.test(t) ? 'Ratio parts cannot be negative.' : `"${t}" is not a number. Use digits, like 3:2 or 1.5:4.`; out.push(Number(t)); }
  if (out.length > 12) return 'Use 12 parts or fewer.';
  return out;
}

const dpOf = (v: number) => { const s = String(v); if (/e/i.test(s)) return 6; const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };

export type Simplified = { parts: number[]; simple: number[]; g: number; scale: number; firstOne: number[]; lastOne: number[]; steps: string[] } | { error: string };

export function simplify(parts: number[]): Simplified {
  if (parts.every((p) => p === 0)) return { error: 'At least one part must be more than 0.' };
  const dp = Math.max(...parts.map(dpOf)), scale = 10 ** Math.min(dp, 6);
  const ints = parts.map((p) => Math.round(p * scale));
  if (ints.some((v) => v > Number.MAX_SAFE_INTEGER / 10)) return { error: 'Those numbers are too big to simplify exactly.' };
  const g = ints.reduce((a, b) => gcd(a, b), 0), simple = ints.map((v) => v / g);
  const steps: string[] = [];
  if (scale > 1) steps.push(`Remove the decimals by multiplying every part by ${scale}: ${ints.join(' : ')}.`);
  steps.push(`The biggest number that divides every part (the greatest common divisor) is ${g}.`);
  steps.push(`Divide every part by ${g}: ${simple.join(' : ')}.`);
  const f = parts.find((p) => p > 0)!, firstNonZero = parts.indexOf(f);
  const firstOne = parts.map((p) => p / parts[0]), lastOne = parts.map((p) => p / parts[parts.length - 1]);
  void firstNonZero;
  return { parts, simple, g, scale, firstOne: parts[0] > 0 ? firstOne : [], lastOne: parts[parts.length - 1] > 0 ? lastOne : [], steps };
}

/** Solve a : b = c : d when exactly one of the four is missing (undefined). */
export function solveProportion(a?: number, b?: number, c?: number, d?: number): { value: number; name: string; steps: string[] } | { error: string } {
  const v = [a, b, c, d], miss = v.map((x, i) => (x === undefined ? i : -1)).filter((i) => i >= 0);
  if (miss.length !== 1) return { error: miss.length === 0 ? 'Leave exactly one box empty: that is the one to find.' : `Leave only one box empty (${miss.length} are empty).` };
  if (v.some((x) => x !== undefined && (!Number.isFinite(x) || x < 0))) return { error: 'Use numbers that are 0 or more.' };
  const i = miss[0];
  // a/b = c/d  ->  a*d = b*c
  let value: number, steps: string[];
  const [A, B, C, D] = v as number[];
  const names = ['A', 'B', 'C', 'D'];
  if (i === 3) { if (A === 0) return { error: 'The first number cannot be 0 when you are finding the last one.' }; value = (B * C) / A; steps = [`Set it up as fractions: ${fmt(A)}/${fmt(B)} = ${fmt(C)}/?.`, `Cross-multiply: ${fmt(A)} × ? = ${fmt(B)} × ${fmt(C)} = ${fmt(B * C)}.`, `Divide by ${fmt(A)}: ? = ${fmt(B * C)} ÷ ${fmt(A)} = ${fmt(value)}.`]; }
  else if (i === 2) { if (B === 0) return { error: 'The second number cannot be 0 when you are finding the third.' }; value = (A * D) / B; steps = [`Set it up as fractions: ${fmt(A)}/${fmt(B)} = ?/${fmt(D)}.`, `Cross-multiply: ${fmt(B)} × ? = ${fmt(A)} × ${fmt(D)} = ${fmt(A * D)}.`, `Divide by ${fmt(B)}: ? = ${fmt(A * D)} ÷ ${fmt(B)} = ${fmt(value)}.`]; }
  else if (i === 1) { if (C === 0) return { error: 'The third number cannot be 0 when you are finding the second.' }; value = (A * D) / C; steps = [`Set it up as fractions: ${fmt(A)}/? = ${fmt(C)}/${fmt(D)}.`, `Cross-multiply: ${fmt(C)} × ? = ${fmt(A)} × ${fmt(D)} = ${fmt(A * D)}.`, `Divide by ${fmt(C)}: ? = ${fmt(A * D)} ÷ ${fmt(C)} = ${fmt(value)}.`]; }
  else { if (D === 0) return { error: 'The fourth number cannot be 0 when you are finding the first.' }; value = (B * C) / D; steps = [`Set it up as fractions: ?/${fmt(B)} = ${fmt(C)}/${fmt(D)}.`, `Cross-multiply: ${fmt(D)} × ? = ${fmt(B)} × ${fmt(C)} = ${fmt(B * C)}.`, `Divide by ${fmt(D)}: ? = ${fmt(B * C)} ÷ ${fmt(D)} = ${fmt(value)}.`]; }
  return { value, name: names[i], steps };
}

export type Split = { shares: number[]; rounded: number[]; sumRounded: number; percents: number[]; steps: string[] } | { error: string };

/** Share an amount in a ratio. dp = decimals to show the shares to. */
export function split(parts: number[], total: number, dp = 2): Split {
  if (!Number.isFinite(total) || total < 0) return { error: 'The total must be 0 or more.' };
  const sum = parts.reduce((a, b) => a + b, 0); if (sum === 0) return { error: 'At least one part must be more than 0.' };
  const shares = parts.map((p) => (total * p) / sum), rounded = shares.map((s) => Math.round(s * 10 ** dp + 1e-9 * Math.sign(s)) / 10 ** dp);
  const steps = [
    `Add the parts: ${parts.map((p) => fmt(p)).join(' + ')} = ${fmt(sum)} parts in all.`,
    `One part is worth ${fmt(total)} ÷ ${fmt(sum)} = ${fmt(total / sum)}.`,
    ...parts.map((p, i) => `Share ${i + 1}: ${fmt(p)} × ${fmt(total / sum, 6)} = ${fmt(shares[i], 6)}.`),
  ];
  return { shares, rounded, sumRounded: rounded.reduce((a, b) => a + b, 0), percents: parts.map((p) => (p / sum) * 100), steps };
}

/** Scale a ratio so that part number `which` (0-based) equals `value`. */
export function scaleTo(parts: number[], which: number, value: number): { out: number[]; factor: number; steps: string[] } | { error: string } {
  if (!Number.isFinite(value) || value < 0) return { error: 'Type a value that is 0 or more.' };
  const p = parts[which]; if (p === undefined) return { error: 'That part is not in the ratio.' };
  if (p === 0) return { error: 'That part is 0, so it cannot be scaled to a different number.' };
  const factor = value / p, out = parts.map((x) => x * factor);
  return { out, factor, steps: [`Part ${which + 1} is ${fmt(p)} and should become ${fmt(value)}.`, `Scale factor = ${fmt(value)} ÷ ${fmt(p)} = ${fmt(factor)}.`, `Multiply every part by ${fmt(factor)}: ${parts.map((x, i) => `${fmt(x)} × ${fmt(factor)} = ${fmt(out[i])}`).join(', ')}.`] };
}

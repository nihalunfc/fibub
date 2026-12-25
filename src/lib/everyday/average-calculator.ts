// #T1871 Average calculator: pure maths, no DOM. Standard arithmetic, no outside rates.
export const fmt = (x: number, dp = 6): string => {
  if (!Number.isFinite(x)) return 'n/a';
  const s = (Math.round((x + Number.EPSILON * Math.sign(x)) * 10 ** dp) / 10 ** dp).toFixed(dp);
  const t = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
  return t === '-0' ? '0' : t;
};

/** Split on spaces, commas, semicolons and new lines. Returns the numbers and anything that is not a number. */
export function parseNums(text: string): { nums: number[]; bad: string[] } {
  const nums: number[] = [], bad: string[] = [];
  for (const tok of text.split(/[\s,;]+/)) {
    if (!tok) continue;
    if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(tok) && Number.isFinite(Number(tok))) nums.push(Number(tok)); else bad.push(tok);
  }
  return { nums, bad };
}

export type Stats = { n: number; sum: number; mean: number; median: number; modes: number[]; modeCount: number; min: number; max: number; range: number; sorted: number[]; steps: string[] };

const list = (a: number[], max = 12) => (a.length <= max ? a.map((v) => fmt(v)).join(' + ') : a.slice(0, max).map((v) => fmt(v)).join(' + ') + ` + ... (${a.length - max} more)`);

export function stats(nums: number[]): Stats | { error: string } {
  if (!nums.length) return { error: 'Type or paste some numbers, separated by spaces, commas or new lines.' };
  const sorted = [...nums].sort((a, b) => a - b), n = nums.length;
  const sum = nums.reduce((s, v) => s + v, 0), mean = sum / n;
  const mid = n >> 1, median = n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const counts = new Map<number, number>(); for (const v of nums) counts.set(v, (counts.get(v) ?? 0) + 1);
  const modeCount = Math.max(...counts.values());
  const modes = modeCount === 1 ? [] : [...counts].filter(([, c]) => c === modeCount).map(([v]) => v).sort((a, b) => a - b);
  const min = sorted[0], max = sorted[n - 1];
  const steps = [
    `Count: there are ${n} number${n === 1 ? '' : 's'}.`,
    `Add them up: ${list(nums)} = ${fmt(sum)}.`,
    `Mean = sum ÷ count = ${fmt(sum)} ÷ ${n} = ${fmt(mean)}.`,
    `Sort them: ${sorted.length <= 20 ? sorted.map((v) => fmt(v)).join(', ') : sorted.slice(0, 20).map((v) => fmt(v)).join(', ') + ', ...'}.`,
    n % 2 ? `Median = the middle one (number ${mid + 1} of ${n}) = ${fmt(median)}.` : `Median = the mean of the two middle ones (numbers ${mid} and ${mid + 1}: ${fmt(sorted[mid - 1])} and ${fmt(sorted[mid])}) = ${fmt(median)}.`,
    modes.length ? `Mode = the most common value${modes.length > 1 ? 's' : ''}: ${modes.map((v) => fmt(v)).join(', ')} (each appears ${modeCount} times).` : 'Mode: no value repeats, so there is no mode.',
    `Range = biggest − smallest = ${fmt(max)} − ${fmt(min)} = ${fmt(max - min)}.`,
  ];
  return { n, sum, mean, median, modes, modeCount, min, max, range: max - min, sorted, steps };
}

export type Weighted = { sumW: number; sumWX: number; weighted: number; simple: number; differs: boolean; steps: string[] };

/** Weighted mean = sum(value x weight) / sum(weights). Also gives the plain mean so a gap can be flagged. */
export function weightedMean(values: number[], weights: number[]): Weighted | { error: string } {
  if (!values.length) return { error: 'Type some values, and a weight for each.' };
  if (values.length !== weights.length) return { error: `You typed ${values.length} value${values.length === 1 ? '' : 's'} but ${weights.length} weight${weights.length === 1 ? '' : 's'}. They need to match.` };
  if (weights.some((w) => w < 0)) return { error: 'Weights cannot be negative.' };
  const sumW = weights.reduce((s, v) => s + v, 0);
  if (sumW === 0) return { error: 'The weights add up to 0, so there is nothing to average.' };
  const sumWX = values.reduce((s, v, i) => s + v * weights[i], 0), weighted = sumWX / sumW, simple = values.reduce((s, v) => s + v, 0) / values.length;
  const terms = values.slice(0, 8).map((v, i) => `${fmt(v)} × ${fmt(weights[i])}`).join(' + ') + (values.length > 8 ? ' + ...' : '');
  const steps = [
    `Multiply each value by its weight and add: ${terms} = ${fmt(sumWX)}.`,
    `Add the weights: ${fmt(sumW)}.`,
    `Weighted mean = ${fmt(sumWX)} ÷ ${fmt(sumW)} = ${fmt(weighted)}.`,
    `The plain mean of the values is ${fmt(simple)}.`,
  ];
  return { sumW, sumWX, weighted, simple, differs: Math.abs(weighted - simple) > 1e-9 * Math.max(1, Math.abs(simple)), steps };
}

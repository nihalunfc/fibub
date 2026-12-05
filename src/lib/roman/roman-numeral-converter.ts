// Roman numerals: 1 to 3,999 with letters, and up to 3,999,999 with a bar (vinculum) over the thousands.
const TABLE: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const STRICT = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

export type Step = { value: number; sym: string; over: boolean };

// Steps for 1..3999 in plain letters.
export const basicSteps = (n: number): Step[] => {
  const out: Step[] = [];
  for (const [v, s] of TABLE) while (n >= v) { out.push({ value: v, sym: s, over: false }); n -= v; }
  return out;
};

// Number (whole, 1 to 3,999,999) to steps. Numbers from 4,000 up put the thousands under a bar.
export const toRoman = (n: number): { steps: Step[]; plain: string; barred: string } | { error: string } => {
  if (!Number.isFinite(n) || Math.floor(n) !== n) return { error: 'Roman numerals have whole numbers only. Type a whole number.' };
  if (n < 1) return { error: 'Roman numerals have no zero or negative numbers. Type 1 or more.' };
  if (n > 3999999) return { error: 'The most this converter writes is 3,999,999 (with bars over the thousands).' };
  let steps: Step[];
  if (n < 4000) steps = basicSteps(n);
  else steps = [...basicSteps(Math.floor(n / 1000)).map((s) => ({ ...s, value: s.value * 1000, over: true })), ...basicSteps(n % 1000)];
  const plain = steps.map((s) => s.sym).join('');
  const barred = steps.map((s) => (s.over ? s.sym.split('').join('̅') + '̅' : s.sym)).join('');
  return { steps, plain, barred };
};

const val = (s: string): number => { let t = 0; let i = 0; while (i < s.length) { const two = TABLE.find(([, r]) => r.length === 2 && s.startsWith(r, i)); if (two) { t += two[0]; i += 2; } else { t += TABLE.find(([, r]) => r === s[i])![0]; i++; } } return t; };

// Roman text to number. Put the barred (thousands) part in brackets: (XII)CCCXLV = 12,345.
export const fromRoman = (input: string): { n: number; steps: Step[]; canonical: string; typed: string } | { error: string } => {
  const t = input.replace(/\s+/g, '').toUpperCase().replace(/[̅¯]/g, '');
  if (!t) return { error: 'Type a Roman numeral, like MCMXCIV.' };
  const m = /^(?:\(([A-Z]*)\))?([A-Z]*)$/.exec(t);
  if (!m) return { error: 'Use only the letters I V X L C D M. Put a barred part in brackets, like (IV) for 4,000.' };
  const over = m[1], rest = m[2];
  if (over === '' ) return { error: 'The brackets are empty. Put the barred letters inside them.' };
  if (!over && !rest) return { error: 'Type a Roman numeral, like MCMXCIV.' };
  if (/[^IVXLCDM]/.test((over || '') + rest)) return { error: 'Roman numerals use only the letters I, V, X, L, C, D and M.' };
  const bad = (s: string, label: string) => (s && !STRICT.test(s) ? `"${s}"${label} is not a correctly written Roman numeral. Letters go biggest first, and only I, X, C (and M up to 3 times) repeat, at most 3 times in a row. For example 4 is IV, not IIII.` : '');
  const e = bad(over || '', ' in the brackets') || bad(rest, '');
  if (e) return { error: e };
  const steps: Step[] = [];
  let n = 0;
  const walk = (s: string, o: boolean) => { let i = 0; while (i < s.length) { const two = TABLE.find(([, r]) => r.length === 2 && s.startsWith(r, i)); const [v, r] = two || TABLE.find(([, x]) => x === s[i])!; steps.push({ value: v * (o ? 1000 : 1), sym: r, over: o }); n += v * (o ? 1000 : 1); i += r.length; } };
  if (over) walk(over, true);
  walk(rest, false);
  if (over && val(over) === 0) return { error: 'The brackets are empty.' };
  const back = toRoman(n);
  if ('error' in back) return { n, steps, canonical: '', typed: '' };
  const top = back.steps.filter((x) => x.over).map((x) => x.sym).join(''), low = back.steps.filter((x) => !x.over).map((x) => x.sym).join('');
  // canonical: with bars, for display; typed: the same in the bracket form a person types, for comparing with the input.
  return { n, steps, canonical: back.barred, typed: (top ? `(${top})` : '') + low };
};

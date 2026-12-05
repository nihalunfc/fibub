// CGPA <-> percentage with each university's published rule. pct = mul * CGPA + add.
export type Rule = { id: string; name: string; mul: number; add: number; max: number; rule: string; source: string; sourceUrl: string; confirmed: boolean };
export const RULES: Rule[] = [
  { id: 'cbse', name: 'CBSE (class 10)', mul: 9.5, add: 0, max: 10, rule: 'Percentage = CGPA × 9.5', source: 'CBSE: its circulars say the overall CGPA is multiplied by 9.5 for an indicative percentage (cbse.gov.in)', sourceUrl: 'https://www.cbse.gov.in', confirmed: false },
  { id: 'vtu', name: 'VTU (Karnataka)', mul: 10, add: -7.5, max: 10, rule: 'Percentage = (CGPA − 0.75) × 10', source: 'VTU (vtu.ac.in), as printed on its results and notices', sourceUrl: 'https://vtu.ac.in', confirmed: false },
  { id: 'mu10', name: 'Mumbai University (10-point)', mul: 7.1, add: 11, max: 10, rule: 'Percentage = 7.1 × CGPA + 11', source: 'University of Mumbai grade conversion circular (mu.ac.in)', sourceUrl: 'https://mu.ac.in', confirmed: false },
  { id: 'mu7', name: 'Mumbai University (7-point)', mul: 7.25, add: 11, max: 7, rule: 'Percentage = 7.25 × CGPA + 11 (CGPA out of 7)', source: 'University of Mumbai grade conversion circular (mu.ac.in)', sourceUrl: 'https://mu.ac.in', confirmed: false },
  { id: 'anna', name: 'Anna University', mul: 10, add: 0, max: 10, rule: 'Percentage = CGPA × 10', source: 'Anna University (annauniv.edu): commonly quoted; check your regulations', sourceUrl: 'https://www.annauniv.edu', confirmed: false },
  { id: 'aktu', name: 'AKTU (Uttar Pradesh)', mul: 10, add: 0, max: 10, rule: 'Percentage = CGPA × 10', source: 'Dr. A.P.J. Abdul Kalam Technical University (aktu.ac.in): commonly quoted; check the official notice', sourceUrl: 'https://aktu.ac.in', confirmed: false },
  { id: 'ktu', name: 'KTU (Kerala)', mul: 10, add: 0, max: 10, rule: 'Percentage = CGPA × 10', source: 'APJ Abdul Kalam Technological University, Kerala (ktu.edu.in): commonly quoted; check the official notice', sourceUrl: 'https://ktu.edu.in', confirmed: false },
  { id: 'x10', name: 'Simple (CGPA × 10)', mul: 10, add: 0, max: 10, rule: 'Percentage = CGPA × 10', source: 'A plain proportion on a 10-point scale. Not an official rule of any one university.', sourceUrl: '', confirmed: false },
];
export const byId = (id: string) => RULES.find((r) => r.id === id)!;
export const custom = (mul: number, add: number, max: number): Rule => ({ id: 'custom', name: 'Your own formula', mul, add, max, rule: `Percentage = ${mul} × CGPA ${add < 0 ? '−' : '+'} ${Math.abs(add)}`, source: 'Your own rule', sourceUrl: '', confirmed: true });
export const r2 = (x: number) => Math.round(x * 100) / 100;
export function toPercent(r: Rule, cgpa: number): { value: number } | { error: string } {
  if (!Number.isFinite(cgpa)) return { error: 'Type your CGPA as a number.' };
  if (cgpa < 0) return { error: 'A CGPA cannot be negative.' };
  if (cgpa > r.max) return { error: `A CGPA on this scale goes up to ${r.max}.` };
  const v = r2(r.mul * cgpa + r.add);
  if (v < 0) return { error: `This formula gives no percentage for a CGPA this low (below ${r2(-r.add / r.mul)}).` };
  return { value: v };
}
export function toCgpa(r: Rule, pct: number): { value: number } | { error: string } {
  if (!Number.isFinite(pct)) return { error: 'Type the percentage as a number.' };
  if (pct < 0 || pct > 100) return { error: 'A percentage is between 0 and 100.' };
  if (!r.mul) return { error: 'This formula cannot be reversed.' };
  const c = (pct - r.add) / r.mul;
  if (c < 0 || c > r.max + 1e-9) return { error: `A ${pct}% result is outside what this formula gives (CGPA 0 to ${r.max}).` };
  return { value: r2(c) };
}
export type Subject = { name: string; got: number; of: number };
export function marks(list: Subject[]): { pct: number; got: number; of: number } | { error: string } {
  const ok = list.filter((s) => Number.isFinite(s.got) && Number.isFinite(s.of) && s.of > 0);
  if (!ok.length) return { error: 'Add at least one subject with the marks you got and the marks it was out of.' };
  if (ok.some((s) => s.got < 0 || s.got > s.of)) return { error: 'Marks obtained cannot be more than the maximum marks, or below 0.' };
  const got = ok.reduce((a, s) => a + s.got, 0), of = ok.reduce((a, s) => a + s.of, 0);
  return { pct: r2((got / of) * 100), got, of };
}

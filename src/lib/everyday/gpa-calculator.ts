// GPA from grades and credits on the 4.0 scale. Plain weighted average; schools differ on A+ (4.0 or 4.3) and on
// plus/minus grades, so both are options. Weighted (honors/AP) boosts are options too.
export const PLUS_MINUS: Record<string, number> = { 'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, 'D+': 1.3, D: 1, 'D-': 0.7, F: 0 };
export const LETTER_ONLY: Record<string, number> = { A: 4, B: 3, C: 2, D: 1, F: 0 };
export const SKIP = ['P', 'W', 'I']; // pass, withdrawn, incomplete: left out of the GPA
export type Opts = { plusMinus: boolean; aPlus43: boolean };
export type Course = { grade: string; credits: number; boost?: number };
export const gradeList = (o: Opts) => (o.plusMinus ? Object.keys(PLUS_MINUS) : Object.keys(LETTER_ONLY)).concat(SKIP);
export function points(grade: string, o: Opts): number | null {
  const g = grade.trim().toUpperCase();
  if (SKIP.includes(g)) return null;
  if (g === 'A+' && o.plusMinus) return o.aPlus43 ? 4.3 : 4;
  const table = o.plusMinus ? PLUS_MINUS : LETTER_ONLY;
  const key = o.plusMinus ? g : g.replace(/[+-]$/, '');
  return key in table ? table[key] : null;
}
const r2 = (x: number) => Math.round(x * 100 + 1e-9) / 100;
export type Sem = { error: string } | { gpa: number; credits: number; points: number; counted: number; skipped: number };
export function semester(courses: Course[], o: Opts): Sem {
  let pts = 0, cr = 0, n = 0, skipped = 0;
  for (const c of courses) {
    if (!(c.credits > 0) || !Number.isFinite(c.credits)) { if (c.grade && Number.isFinite(c.credits) && c.credits < 0) return { error: 'Credits cannot be negative.' }; continue; }
    if (c.credits > 30) return { error: 'A single course is rarely worth more than 30 credits. Check the credits box.' };
    const p = points(c.grade, o);
    if (p === null) { skipped++; continue; }
    // A weighted boost only applies to a passing grade (D or better).
    pts += (p + (p >= 0.7 && c.boost ? c.boost : 0)) * c.credits; cr += c.credits; n++;
  }
  if (cr === 0) return { error: 'Add at least one course with a grade and credits more than 0.' };
  return { gpa: r2(pts / cr), credits: cr, points: Math.round(pts * 100) / 100, counted: n, skipped };
}
export type Cum = { error: string } | { gpa: number; credits: number };
export function cumulative(prevGpa: number, prevCredits: number, sem: { gpa: number; credits: number }): Cum {
  if (!Number.isFinite(prevGpa) || !Number.isFinite(prevCredits)) return { error: 'Type your GPA so far and the credits it covers.' };
  if (prevGpa < 0 || prevGpa > 5 || prevCredits < 0) return { error: 'Check your GPA (0 to 5) and credits so far (0 or more).' };
  const credits = prevCredits + sem.credits;
  return { gpa: r2((prevGpa * prevCredits + sem.gpa * sem.credits) / credits), credits };
}
export type Need = { error: string } | { needed: number; reachable: boolean; max: number };
/** What GPA the next term needs to reach a target cumulative GPA. */
export function needed(target: number, prevGpa: number, prevCredits: number, nextCredits: number, max = 4): Need {
  if (![target, prevGpa, prevCredits, nextCredits].every(Number.isFinite)) return { error: 'Fill in the target, your GPA so far and the credits for both.' };
  if (!(nextCredits > 0)) return { error: 'Type the credits you plan to take next term (more than 0).' };
  if (target < 0 || prevGpa < 0 || prevCredits < 0) return { error: 'Numbers cannot be negative.' };
  const need = r2((target * (prevCredits + nextCredits) - prevGpa * prevCredits) / nextCredits);
  return { needed: Math.max(0, need), reachable: need <= max + 1e-9, max };
}

// Language test score to CLB/NCLC level. Plain TypeScript, no DOM.
// Source: IRCC, "Language testing" equivalency tables (canada.ca, Express Entry language requirements), checked 2026-12-08 through a stored copy of the page.
// Each list is the lowest score that earns CLB 4, 5, 6, 7, 8, 9 and 10 (the table stops at "10 or higher"); TEF stops at "9 or higher".
export const SKILLS = ['speaking', 'listening', 'reading', 'writing'] as const;
export type Skill = (typeof SKILLS)[number];
export const LEVELS = [4, 5, 6, 7, 8, 9, 10];
export type TestId = 'ielts' | 'celpip' | 'pte' | 'tef' | 'tcf';
export type Test = { id: TestId; name: string; level: 'CLB' | 'NCLC'; min: Record<Skill, number[]>; max: Record<Skill, number>; step: number; topLevel: number; note: string };

export const TESTS: Test[] = [
  { id: 'ielts', name: 'IELTS General Training', level: 'CLB', step: 0.5, topLevel: 10, note: 'Bands from 0 to 9 in half steps.',
    max: { speaking: 9, listening: 9, reading: 9, writing: 9 },
    min: { speaking: [4, 5, 5.5, 6, 6.5, 7, 7.5], listening: [4.5, 5, 5.5, 6, 7.5, 8, 8.5], reading: [3.5, 4, 5, 6, 6.5, 7, 8], writing: [4, 5, 5.5, 6, 6.5, 7, 7.5] } },
  { id: 'celpip', name: 'CELPIP General', level: 'CLB', step: 1, topLevel: 10, note: 'Levels from 0 to 12, whole numbers.',
    max: { speaking: 12, listening: 12, reading: 12, writing: 12 },
    min: { speaking: [4, 5, 6, 7, 8, 9, 10], listening: [4, 5, 6, 7, 8, 9, 10], reading: [4, 5, 6, 7, 8, 9, 10], writing: [4, 5, 6, 7, 8, 9, 10] } },
  { id: 'pte', name: 'PTE Core', level: 'CLB', step: 1, topLevel: 10, note: 'Scores from 10 to 90.',
    max: { speaking: 90, listening: 90, reading: 90, writing: 90 },
    min: { speaking: [42, 51, 59, 68, 76, 84, 89], listening: [28, 39, 50, 60, 71, 82, 89], reading: [33, 42, 51, 60, 69, 78, 88], writing: [41, 51, 60, 69, 79, 88, 90] } },
  { id: 'tef', name: 'TEF Canada (French)', level: 'NCLC', step: 1, topLevel: 9, note: 'Scores on the TEF Canada scale, up to 450 for speaking and writing, 360 for listening and 300 for reading.',
    max: { speaking: 450, listening: 360, reading: 300, writing: 450 },
    min: { speaking: [181, 226, 271, 310, 349, 371], listening: [145, 181, 217, 249, 280, 298], reading: [121, 151, 181, 207, 233, 248], writing: [181, 226, 271, 310, 349, 371] } },
  { id: 'tcf', name: 'TCF Canada (French)', level: 'NCLC', step: 1, topLevel: 10, note: 'Speaking and writing are scored 0 to 20; listening and reading 0 to 699.',
    max: { speaking: 20, listening: 699, reading: 699, writing: 20 },
    min: { speaking: [4, 6, 7, 10, 12, 14, 16], listening: [331, 369, 398, 458, 503, 523, 549], reading: [342, 375, 406, 453, 499, 524, 549], writing: [4, 6, 7, 10, 12, 14, 16] } },
];
export const byId = (id: string) => TESTS.find((t) => t.id === id)!;

/** CLB level for one score: a level from 4 to the top of the table, or 0 for "below CLB 4". NaN scores are the caller's job to catch. */
export function levelOf(test: Test, skill: Skill, score: number): number {
  const mins = test.min[skill];
  let lvl = 0;
  for (let i = 0; i < mins.length; i++) if (score >= mins[i]) lvl = LEVELS[i];
  return lvl;
}
export function checkScore(test: Test, skill: Skill, v: string): string | null {
  if (v.trim() === '') return `Type your ${skill} score.`;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return `The ${skill} score must be a number, 0 or more.`;
  if (n > test.max[skill]) return `${test.name} ${skill} goes up to ${test.max[skill]}.`;
  if (test.id === 'ielts' && Math.round(n * 2) !== n * 2) return 'IELTS bands go in steps of 0.5 (6, 6.5, 7 ...).';
  if (test.id !== 'ielts' && !Number.isInteger(n)) return `The ${skill} score must be a whole number.`;
  return null;
}
export function label(test: Test, lvl: number): string {
  if (lvl === 0) return `Below ${test.level} 4`;
  return lvl === test.topLevel ? `${test.level} ${lvl} or higher` : `${test.level} ${lvl}`;
}
export function convert(test: Test, scores: Record<Skill, number>) {
  const per = Object.fromEntries(SKILLS.map((s) => [s, levelOf(test, s, scores[s])])) as Record<Skill, number>;
  const lowest = Math.min(...SKILLS.map((s) => per[s]));
  return { per, lowest };
}
/** The score range text that earns a given level for a skill (for the reference table). */
export function rangeText(test: Test, skill: Skill, i: number): string {
  const mins = test.min[skill]; const lo = mins[i];
  return i === mins.length - 1 ? `${lo} or more` : `${lo} to ${mins[i + 1] - test.step}`;
}

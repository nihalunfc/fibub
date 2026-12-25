// Cleaning schedule: parse tasks and share them out fairly over a 4-week cycle (plain TypeScript, no DOM).
export type Freq = 'daily' | 'weekly' | 'monthly';
export interface Task { name: string; freq: Freq; mins: number }
export interface Occ { week: number; day: number; task: Task; who: string }
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const parseTasks = (text: string): Task[] => {
  const out: Task[] = [];
  for (const raw of text.split(/\n/)) {
    const line = raw.trim(); if (!line) continue;
    const parts = line.split('|').map((s) => s.trim());
    const name = parts[0]; if (!name) continue;
    const f = (parts[1] || 'weekly').toLowerCase();
    const freq: Freq = f.startsWith('d') ? 'daily' : f.startsWith('m') ? 'monthly' : 'weekly';
    const m = Number(parts[2]); out.push({ name, freq, mins: Number.isFinite(m) && m > 0 ? m : 10 });
  }
  return out;
};
export const parsePeople = (text: string): string[] => [...new Set(text.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean))];
/** Build four weeks of jobs; each job goes to the person with the least work so far (minutes), avoiding the same person twice running on one task. */
export function build(tasks: Task[], people: string[]): { occ: Occ[]; load: Record<string, { jobs: number; mins: number }> } {
  const load: Record<string, { jobs: number; mins: number }> = {}; for (const p of people) load[p] = { jobs: 0, mins: 0 };
  const occ: Occ[] = []; if (!people.length) return { occ, load };
  const weekly = tasks.filter((t) => t.freq === 'weekly'), monthly = tasks.filter((t) => t.freq === 'monthly'), daily = tasks.filter((t) => t.freq === 'daily');
  const lastWho = new Map<Task, string>(); let k = 0;
  const give = (week: number, day: number, task: Task) => {
    const order = people.map((p, i) => ({ p, i, l: load[p].mins, same: lastWho.get(task) === p ? 1 : 0, rot: (i - k + people.length * 1000) % people.length }));
    order.sort((a, b) => a.l - b.l || a.same - b.same || a.rot - b.rot);
    const who = order[0].p; k++;
    load[who].jobs++; load[who].mins += task.mins; lastWho.set(task, who); occ.push({ week, day, task, who });
  };
  for (let w = 0; w < 4; w++) for (let d = 0; d < 7; d++) {
    for (const t of daily) give(w, d, t);
    weekly.forEach((t, i) => { if (i % 7 === d) give(w, d, t); });
    monthly.forEach((t, i) => { if (i % 4 === w && d === 5) give(w, d, t); });
  }
  return { occ, load };
}

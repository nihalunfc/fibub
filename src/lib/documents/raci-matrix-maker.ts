// RACI matrix maker: cycle through the letters, check the rules, place stakeholders on a power/interest grid.
export const CYCLE = ['', 'R', 'A', 'AR', 'C', 'I'] as const;
export type Cell = (typeof CYCLE)[number];
export const nextCell = (c: string): Cell => CYCLE[(CYCLE.indexOf(c as Cell) + 1) % CYCLE.length];
export const label = (c: string) => (c === 'AR' ? 'A/R' : c);
export type Raci = { tasks: string[]; people: string[]; grid: string[][] };

export type Issue = { task: number; kind: 'no-a' | 'many-a' | 'no-r'; text: string };
/** Rules: exactly one A per task and at least one R (A/R counts as both). Rows with no letters at all are "empty". */
export function check(m: Raci): Issue[] {
  const out: Issue[] = [];
  m.tasks.forEach((t, i) => {
    const row = m.grid[i] || [];
    const name = t.trim() || `Task ${i + 1}`;
    const a = row.filter((c) => c === 'A' || c === 'AR').length;
    const r = row.filter((c) => c === 'R' || c === 'AR').length;
    if (a === 0) out.push({ task: i, kind: 'no-a', text: `"${name}" has no Accountable person. Give it exactly one A.` });
    if (a > 1) out.push({ task: i, kind: 'many-a', text: `"${name}" has ${a} Accountable people. Keep exactly one A.` });
    if (r === 0) out.push({ task: i, kind: 'no-r', text: `"${name}" has nobody Responsible. Give it at least one R.` });
  });
  return out;
}
/** Per person: how many R, A, C, I letters they hold. */
export function load(m: Raci) {
  return m.people.map((_, j) => {
    const o = { R: 0, A: 0, C: 0, I: 0 };
    m.grid.forEach((row) => { const c = row[j] || ''; if (c.includes('R')) o.R++; if (c.includes('A')) o.A++; if (c === 'C') o.C++; if (c === 'I') o.I++; });
    return o;
  });
}
export const csvCell = (s: string) => (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
export function toCsv(m: Raci): string {
  const rows = [['Task', ...m.people], ...m.tasks.map((t, i) => [t, ...m.people.map((_, j) => label(m.grid[i]?.[j] || ''))])];
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
export type Stake = { name: string; power: number; interest: number };
export const HIGH = 3; // 1 to 5; 3 and above is "high"
export function quadrant(power: number, interest: number) {
  const p = power >= HIGH, i = interest >= HIGH;
  return p && i ? 'Manage closely' : p ? 'Keep satisfied' : i ? 'Keep informed' : 'Monitor';
}

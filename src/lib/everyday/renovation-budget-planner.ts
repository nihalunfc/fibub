// Pure maths for the renovation budget planner (#T2373). No DOM.
export type Job = { name: string; estimate: number; quote: number; paid: number; done: boolean };
export type JobLine = Job & { forecast: number; left: number; over: number };
/** Forecast for a job: what was paid once it is done; before that the quote (or the estimate if there is no quote yet), and never less than what is already paid. */
export function renovation(jobs: Job[], contingencyPct: number, budget: number) {
  if (!(contingencyPct >= 0) || contingencyPct > 100) return 'Contingency must be from 0 to 100%.';
  if (!(budget >= 0)) return 'Type your total budget as a number (or 0 if you do not have one yet).';
  for (const j of jobs) if (!(j.estimate >= 0 && j.quote >= 0 && j.paid >= 0)) return `Check the numbers for "${j.name}": each must be 0 or more.`;
  const lines: JobLine[] = jobs.map((j) => {
    const forecast = j.done ? j.paid : Math.max(j.quote || j.estimate, j.paid);
    return { ...j, forecast, left: forecast - j.paid, over: forecast - j.estimate };
  });
  const sum = (f: (l: JobLine) => number) => lines.reduce((s, l) => s + f(l), 0);
  const forecast = sum((l) => l.forecast), open = sum((l) => (l.done ? 0 : l.left)), contingency = (open * contingencyPct) / 100;
  return { lines, estimate: sum((l) => l.estimate), forecast, paid: sum((l) => l.paid), left: sum((l) => l.left), contingency, total: forecast + contingency, room: budget - forecast - contingency };
}

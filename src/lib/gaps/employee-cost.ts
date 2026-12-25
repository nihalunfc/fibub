// Real cost of an employee. Plain maths, no DOM.
export type Line = {
  label: string;
  kind: 'pct' | 'fixed';  // pct: percent of pay; fixed: money per year
  value: number;
  exempt: number;         // pct only: first amount of pay not charged (0 for none)
  cap: number;            // pct only: pay above this is not charged (0 for no limit)
};
export type Preset = { id: string; name: string; currency: string; note: string; source: string; checked: string; lines: Line[] };

const L = (label: string, value: number, exempt = 0, cap = 0): Line => ({ label, kind: 'pct', value, exempt, cap });
const F = (label: string, value: number): Line => ({ label, kind: 'fixed', value, exempt: 0, cap: 0 });

// Example rates to start from. They change every year and by place: always check the official source.
export const PRESETS: Preset[] = [
  { id: 'none', name: 'Start blank', currency: '', note: 'Add your own lines.', source: '', checked: '', lines: [] },
  { id: 'ca', name: 'Canada (example, federal)', currency: 'CAD', note: 'CPP employer share 5.95% above the $3,500 exemption up to the yearly maximum pensionable earnings; EI employer share is 1.4 times the employee rate. Provincial payroll taxes and workers\' compensation are not included.',
    source: 'Canada Revenue Agency, CPP and EI contribution rates and maximums', checked: '2026-12-07',
    lines: [L('CPP employer share', 5.95, 3500, 74600), L('EI employer share', 2.282, 0, 68900), F('Health and other benefits (your estimate)', 0)] },
  { id: 'us', name: 'United States (example, federal)', currency: 'USD', note: 'FICA is 7.65% (Social Security 6.2% up to a wage base, Medicare 1.45%). FUTA is 0.6% on the first $7,000 after the usual state credit. State unemployment (SUTA) varies by state and employer; 2.7% on the first $9,000 is only a placeholder.',
    source: 'IRS Publication 15 (Employer\'s Tax Guide) and your state workforce agency', checked: '2026-12-07',
    lines: [L('Social Security (employer)', 6.2, 0, 184500), L('Medicare (employer)', 1.45), L('FUTA (federal unemployment)', 0.6, 0, 7000), L('SUTA (state unemployment, placeholder)', 2.7, 0, 9000), F('Health insurance and other benefits (your estimate)', 0)] },
  { id: 'uk', name: 'United Kingdom (example)', currency: 'GBP', note: 'Employer National Insurance is 15% of pay above the secondary threshold of GBP 5,000 a year (from April 2025). The employer\'s minimum auto-enrolment pension is 3% of pay between GBP 6,240 and GBP 50,270. The Employment Allowance is not included.',
    source: 'GOV.UK, rates and thresholds for employers 2026 to 2027', checked: '2026-12-07',
    lines: [L('Employer National Insurance', 15, 5000), L('Employer pension (minimum)', 3, 6240, 50270), F('Other benefits (your estimate)', 0)] },
  { id: 'in', name: 'India (example)', currency: 'INR', note: 'Treats the salary typed as the basic wage. EPF employer share is 12%. The EDLI charge is 0.5% of wages up to INR 15,000 a month (INR 180,000 a year). EPF admin charge is 0.5%. ESI, gratuity and bonus are not included.',
    source: 'EPFO, contribution rates and wage ceiling', checked: '2026-12-07',
    lines: [L('EPF employer share', 12), L('EPF admin charge', 0.5), L('EDLI', 0.5, 0, 180000), F('Insurance and other benefits (your estimate)', 0)] },
];

export type Inputs = { salary: number; lines: Line[]; otherFixed: number; hoursPerWeek: number; paidWeeks: number; leaveWeeks: number };

export function lineCost(salary: number, l: Line): number {
  if (!Number.isFinite(l.value) || l.value < 0) return 0;
  if (l.kind === 'fixed') return l.value;
  const top = l.cap > 0 ? Math.min(salary, l.cap) : salary;
  return Math.max(0, top - (l.exempt > 0 ? l.exempt : 0)) * (l.value / 100);
}

export function compute(i: Inputs) {
  if (!Number.isFinite(i.salary) || i.salary < 0) return { ok: false as const, why: 'Type the yearly salary (0 or more).' };
  if (!(i.hoursPerWeek > 0) || !(i.paidWeeks > 0) || !(i.leaveWeeks >= 0) || i.leaveWeeks >= i.paidWeeks) return { ok: false as const, why: 'Check the hours per week and the weeks: paid weeks must be more than weeks away.' };
  const lines = i.lines.map((l) => ({ label: l.label, amount: lineCost(i.salary, l) }));
  const extras = lines.reduce((s, l) => s + l.amount, 0) + (Number.isFinite(i.otherFixed) && i.otherFixed > 0 ? i.otherFixed : 0);
  const total = i.salary + extras;
  const hours = i.hoursPerWeek * (i.paidWeeks - i.leaveWeeks);
  return { ok: true as const, lines, extras, total, extraPct: i.salary > 0 ? (extras / i.salary) * 100 : NaN, perMonth: total / 12, hours, perHour: total / hours, salaryPerHour: i.salary / hours };
}

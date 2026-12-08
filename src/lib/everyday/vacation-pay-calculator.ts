// Vacation pay by province, territory or federal (Canada Labour Code). Plain TypeScript, no DOM.
// Rates come from each government's page, opened 2026-12-08 where `checked` is true. Where it is false the
// rule was not confirmed on an official page and the tool says so. Always "check the official source".

export type Tier = { from: number; pct: number; weeks: number };
export type Region = { id: string; name: string; tiers: Tier[]; checked: boolean; source: string; note: string };

export const REGIONS: Region[] = [
  { id: 'ON', name: 'Ontario', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }], checked: true, source: 'ontario.ca, Your guide to the Employment Standards Act: Vacation', note: 'Under 5 years: 2 weeks and 4% of gross wages. 5 or more years: 3 weeks and at least 6%.' },
  { id: 'FED', name: 'Federal (Canada Labour Code)', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }, { from: 10, pct: 8, weeks: 4 }], checked: true, source: 'canada.ca, Annual vacations and general holidays (federal labour standards)', note: 'For banks, airlines, telecoms, interprovincial transport and other federally regulated work. 2 weeks and 4%, 3 weeks and 6% after 5 years, 4 weeks and 8% after 10 years.' },
  { id: 'BC', name: 'British Columbia', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }], checked: true, source: 'gov.bc.ca, Employment Standards Act Part 7 section 58 (interpretation guide)', note: '4% of total wages after 5 calendar days of work, 6% after 5 consecutive years.' },
  { id: 'AB', name: 'Alberta', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }], checked: true, source: 'alberta.ca, Employment standards rules: vacation pay', note: '2 weeks and 4% in years 1 to 4, 3 weeks and 6% from 5 years.' },
  { id: 'SK', name: 'Saskatchewan', tiers: [{ from: 0, pct: 6, weeks: 3 }, { from: 10, pct: 8, weeks: 4 }], checked: false, source: 'saskatchewan.ca, Annual Vacation and Vacation Pay', note: 'The page shows 3 weeks, and 4 weeks after 10 years, but no percentages. 6% (3 of 52 weeks) and 8% (4 of 52) are the usual figures: not confirmed on the page.' },
  { id: 'MB', name: 'Manitoba', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }], checked: true, source: 'manitoba.ca, Employment Standards: Vacations', note: '2 weeks and 4% for the first 4 years, 3 weeks and 6% from the fifth year.' },
  { id: 'QC', name: 'Quebec', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 3, pct: 6, weeks: 3 }], checked: false, source: 'cnesst.gouv.qc.ca, Annual vacation', note: 'The old CNT page I opened said 5 years; the Act has said 3 years since 2019 (not re-opened on the current page). Quebec pays an indemnity worked out on a reference year that runs May 1 to April 30.' },
  { id: 'NB', name: 'New Brunswick', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 8, pct: 6, weeks: 3 }], checked: true, source: 'gnb.ca, Paid public holidays, vacation time and pay', note: '4% and 2 weeks under 8 years, 6% and 3 weeks from 8 years.' },
  { id: 'NS', name: 'Nova Scotia', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 8, pct: 6, weeks: 3 }], checked: false, source: 'novascotia.ca, Vacation time and vacation pay', note: 'Not opened on the official page. A summary of it says 4% rising to 6% after 8 years (one source says after 7); check.' },
  { id: 'PE', name: 'Prince Edward Island', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 8, pct: 6, weeks: 3 }], checked: false, source: 'princeedwardisland.ca, Vacation and vacation pay', note: 'Official page would not open. 4% and 6% after 8 years is the usual rule: not confirmed.' },
  { id: 'NL', name: 'Newfoundland and Labrador', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 15, pct: 6, weeks: 3 }], checked: true, source: 'gov.nl.ca, Your Rights at Work (Labour Standards)', note: '4% and 2 weeks under 15 years of service, 6% and 3 weeks from 15 years. Needs 12 months and 90% of available hours for the vacation time.' },
  { id: 'YT', name: 'Yukon', tiers: [{ from: 0, pct: 4, weeks: 2 }], checked: true, source: 'yukon.ca, Learn about annual vacation pay and vacation time', note: 'The page says at least 4% of gross wages and at least 2 weeks for each year. It gives no higher step.' },
  { id: 'NT', name: 'Northwest Territories', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }], checked: true, source: 'ece.gov.nt.ca, Employment Standards fact sheet', note: '4% in the first five years, 6% after; 3 weeks of vacation from the sixth year.' },
  { id: 'NU', name: 'Nunavut', tiers: [{ from: 0, pct: 4, weeks: 2 }, { from: 5, pct: 6, weeks: 3 }], checked: false, source: 'gov.nu.ca, Labour Standards Act', note: 'Official pages were not opened. 4% then 6% after 5 years is the usual rule: not confirmed.' },
];

export const regionOf = (id: string): Region => REGIONS.find((r) => r.id === id) ?? REGIONS[0];

const num = (s: string | number) => { const n = typeof s === 'number' ? s : parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };

export type VacIn = { region: string; years: string; wages: string; paid: string; override: string };
export type VacOut = {
  ok: boolean; msg: string; pct: number; weeks: number; amount: number; left: number; perWeek: number; nextFrom: number | null; nextPct: number | null; usedOverride: boolean; checked: boolean;
};

export function tierFor(r: Region, years: number): Tier {
  let t = r.tiers[0];
  for (const x of r.tiers) if (years >= x.from) t = x;
  return t;
}

export function vacation(i: VacIn): VacOut {
  const r = regionOf(i.region), years = Math.max(0, num(i.years)), wages = num(i.wages), paid = Math.max(0, num(i.paid));
  const t = tierFor(r, years), ov = i.override.trim() !== '' ? num(i.override) : 0;
  const usedOverride = ov > 0, pct = usedOverride ? ov : t.pct;
  const next = r.tiers.find((x) => x.from > years) ?? null;
  const base = { pct, weeks: t.weeks, amount: 0, left: 0, perWeek: 0, nextFrom: next ? next.from : null, nextPct: next ? next.pct : null, usedOverride, checked: r.checked };
  if (!(wages > 0)) return { ok: false, msg: 'Type the gross wages you earned (before tax, not counting vacation pay already in them).', ...base };
  if (wages > 1e9) return { ok: false, msg: 'That number is too big to be right. Check it.', ...base };
  if (ov < 0 || pct > 100) return { ok: false, msg: 'The percentage must be between 0 and 100.', ...base };
  const amount = Math.round(wages * pct) / 100;
  const left = Math.max(0, Math.round((amount - paid) * 100) / 100);
  return { ok: true, msg: '', ...base, amount, left, perWeek: t.weeks ? Math.round((amount / t.weeks) * 100) / 100 : 0 };
}

export const money = (n: number) => '$' + n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

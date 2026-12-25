// Public (statutory) holiday pay for Ontario, federal, British Columbia, Alberta and New Brunswick, plus an
// "enter your own average day" mode. Plain TypeScript, no DOM. Formulas from each government's page,
// opened 2026-12-08. Always "check the official source": this is not legal advice.

export type Method = 'ratio20' | 'avgday' | 'regular' | 'own';
export type Region = { id: string; name: string; method: Method; checked: boolean; source: string; formula: string; worked: string };

export const REGIONS: Region[] = [
  { id: 'ON', name: 'Ontario', method: 'ratio20', checked: true, source: 'ontario.ca, Your guide to the Employment Standards Act: Public holidays', formula: '(regular wages in the 4 work weeks before the holiday week + vacation pay payable for those weeks) / 20', worked: 'If the employee works the holiday, the employer either pays premium pay (1.5 times the regular rate for each hour worked) plus public holiday pay, or pays regular wages for the hours worked plus public holiday pay and gives a paid substitute day off.' },
  { id: 'FED', name: 'Federal (Canada Labour Code)', method: 'ratio20', checked: true, source: 'canada.ca, Annual vacations and general holidays', formula: '1/20 of wages, not counting overtime pay, in the 4 weeks before the week of the holiday', worked: 'If required to work, at least 1.5 times the regular rate for the time worked, plus general holiday pay. Commission earners with 12 or more weeks of service use 1/60 of 12 weeks.' },
  { id: 'BC', name: 'British Columbia', method: 'avgday', checked: true, source: 'gov.bc.ca, Calculate statutory holiday pay', formula: 'total wages / days worked, over the 30 calendar days before the holiday (wages include vacation and sick pay, not overtime)', worked: 'Hours worked on the holiday are paid at 1.5 times, and hours over 12 in the day at 2 times, plus an average day\'s pay.' },
  { id: 'AB', name: 'Alberta', method: 'avgday', checked: true, source: 'alberta.ca, General holidays', formula: 'wages / days worked, over the 4 weeks before the holiday (not counting overtime pay)', worked: 'On a regular workday you work: either 1.5 times the regular rate for the hours worked plus the average daily wage, or the regular rate for the hours plus a paid day off later. Needs 30 workdays in the past 12 months.' },
  { id: 'NB', name: 'New Brunswick', method: 'regular', checked: true, source: 'gnb.ca, Paid public holidays, vacation time and pay', formula: 'your regular day\'s pay', worked: 'A qualifying employee who works the holiday gets the regular day\'s pay plus 1.5 times the regular wage for each hour worked.' },
  { id: 'OTHER', name: 'Another province (type your average day)', method: 'own', checked: false, source: 'your province\'s employment standards page', formula: 'your average day\'s pay, as your province defines it', worked: 'Premium pay differs by province. The 1.5 times below is the common rule: check the official source for yours.' },
];
export const regionOf = (id: string) => REGIONS.find((r) => r.id === id) ?? REGIONS[0];

const num = (s: string | number) => { const n = typeof s === 'number' ? s : parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };
const c2 = (n: number) => Math.round(n * 100 + 1e-7) / 100;

export type In = { region: string; wages: string; vacPct: string; days: string; rate: string; hours: string; own: string; worked: boolean; hoursWorked: string };
export type Out = {
  ok: boolean; msg: string; holiday: number; formula: string; lines: [string, string][];
  premium: number | null; // pay for working the day (premium option), including the holiday pay
  alt: number | null; // second option where the region offers one
  altLabel: string;
};

export function holidayPay(i: In): Out {
  const r = regionOf(i.region), wages = num(i.wages), rate = num(i.rate), days = num(i.days), hrs = num(i.hours);
  const empty = { premium: null, alt: null, altLabel: '', lines: [] as [string, string][], formula: r.formula, holiday: 0 };
  let holiday = 0; const lines: [string, string][] = [];
  if (r.method === 'ratio20') {
    const vp = i.region === 'ON' ? c2(wages * num(i.vacPct) / 100) : 0;
    if (!(wages > 0)) return { ok: false, msg: 'Type the wages earned in the 4 weeks before the holiday week.', ...empty };
    holiday = c2((wages + vp) / 20);
    lines.push(['Wages in the 4 weeks', fm(wages)]);
    if (i.region === 'ON') lines.push([`Vacation pay on them (${num(i.vacPct)}%)`, fm(vp)], ['Total / 20', fm(holiday)]); else lines.push(['Divided by 20', fm(holiday)]);
  } else if (r.method === 'avgday') {
    if (!(wages > 0) || !(days > 0)) return { ok: false, msg: 'Type the wages and the number of days you worked in the period.', ...empty };
    holiday = c2(wages / days);
    lines.push(['Wages in the period', fm(wages)], ['Days worked', String(days)], ['Average day', fm(holiday)]);
  } else if (r.method === 'regular') {
    if (!(rate > 0) || !(hrs > 0)) return { ok: false, msg: 'Type your hourly rate and the hours in a regular day.', ...empty };
    holiday = c2(rate * hrs);
    lines.push(['Hourly rate x hours in a regular day', `${fm(rate)} x ${hrs}`], ['Regular day\'s pay', fm(holiday)]);
  } else {
    if (!(num(i.own) > 0)) return { ok: false, msg: 'Type your average day\'s pay.', ...empty };
    holiday = c2(num(i.own)); lines.push(['Average day\'s pay', fm(holiday)]);
  }
  const hw = Math.max(0, num(i.hoursWorked));
  let premium: number | null = null, alt: number | null = null, altLabel = '';
  if (i.worked && hw > 0 && rate > 0) {
    if (i.region === 'BC') {
      const x15 = Math.min(hw, 12), x2 = Math.max(0, hw - 12);
      premium = c2(holiday + x15 * rate * 1.5 + x2 * rate * 2);
    } else {
      premium = c2(holiday + hw * rate * 1.5);
    }
    if (i.region === 'ON' || i.region === 'AB') {
      alt = c2(holiday + hw * rate);
      altLabel = i.region === 'ON' ? 'Or regular wages for the hours plus holiday pay, and a paid substitute day off' : 'Or the regular rate for the hours worked, plus a paid day off later';
    }
    lines.push([`Worked ${hw} h at 1.5 times${i.region === 'BC' && hw > 12 ? ' (2 times after 12 h)' : ''}`, fm(premium - holiday)]);
  }
  return { ok: true, msg: '', holiday, formula: r.formula, lines, premium, alt, altLabel };
}
export const fm = (n: number) => '$' + n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

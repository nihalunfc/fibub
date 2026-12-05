// Post Office savings schemes maths (#T1175). Plain TypeScript, no DOM.
// Rates: Ministry of Finance (Department of Economic Affairs) quarterly notification, checked 2026-12-05 (see the guide).
// Rules: MIS 5 years, monthly interest, limit Rs 9 lakh single / Rs 15 lakh joint; SCSS age 60+, 5 years, quarterly interest,
// limit Rs 30 lakh; NSC 5 years, interest compounded yearly and paid at maturity, no upper limit; KVP doubles in 115 months;
// Time Deposit 1, 2, 3 or 5 years, interest compounded quarterly and paid yearly, no upper limit.
export type Scheme = 'mis' | 'scss' | 'nsc' | 'kvp' | 'td';
export interface Info { id: Scheme; name: string; rate: number; min: number; max: number | null; maxJoint?: number; years: number; payout: 'monthly' | 'quarterly' | 'maturity' }
export const SCHEMES: Info[] = [
  { id: 'mis', name: 'Monthly Income Scheme (MIS)', rate: 7.4, min: 1000, max: 900000, maxJoint: 1500000, years: 5, payout: 'monthly' },
  { id: 'scss', name: 'Senior Citizens Savings Scheme (SCSS)', rate: 8.2, min: 1000, max: 3000000, years: 5, payout: 'quarterly' },
  { id: 'nsc', name: 'National Savings Certificate (NSC)', rate: 7.7, min: 1000, max: null, years: 5, payout: 'maturity' },
  { id: 'kvp', name: 'Kisan Vikas Patra (KVP)', rate: 7.5, min: 1000, max: null, years: 115 / 12, payout: 'maturity' },
  { id: 'td', name: 'Time Deposit (TD)', rate: 7.5, min: 1000, max: null, years: 5, payout: 'maturity' },
];
export const TD_RATES: Record<number, number> = { 1: 6.9, 2: 7.0, 3: 7.1, 5: 7.5 };
export const KVP_MONTHS = 115;

export interface Row { label: string; interest: number; balance: number }
export interface Result { info: Info; amount: number; rate: number; years: number; interest: number; maturity: number; each: number; eachLabel: string; count: number; rows: Row[]; limit: string }

export function limitMessage(s: Scheme, amount: number, joint = false): string {
  const i = SCHEMES.find((x) => x.id === s)!;
  if (!(amount >= i.min)) return `The smallest deposit is Rs ${i.min.toLocaleString('en-IN')}.`;
  const cap = joint && i.maxJoint ? i.maxJoint : i.max;
  if (cap && amount > cap) return `The most you can put in is Rs ${cap.toLocaleString('en-IN')}${i.maxJoint ? (joint ? ' for a joint account' : ' for a single account') : ''}.`;
  const step = s === 'nsc' || s === 'td' ? 100 : 1000;
  if (amount % step !== 0) return `Deposits go in multiples of Rs ${step.toLocaleString('en-IN')}.`;
  return '';
}

export function calc(s: Scheme, amount: number, rate: number, tdYears = 5): Result {
  const info = SCHEMES.find((x) => x.id === s)!;
  const r = rate / 100;
  const rows: Row[] = [];
  let years = info.years, interest = 0, maturity = amount, each = 0, eachLabel = '', count = 0;
  if (s === 'mis' || s === 'scss') {
    count = s === 'mis' ? 60 : 20;
    each = s === 'mis' ? amount * r / 12 : amount * r / 4;
    eachLabel = s === 'mis' ? 'a month' : 'a quarter';
    interest = each * count; maturity = amount;
    const per = s === 'mis' ? 12 : 4;
    for (let y = 1; y <= 5; y++) rows.push({ label: `Year ${y}`, interest: each * per, balance: amount });
  } else if (s === 'nsc') {
    let bal = amount;
    for (let y = 1; y <= 5; y++) { const i = bal * r; bal += i; rows.push({ label: `Year ${y}`, interest: i, balance: bal }); }
    maturity = bal; interest = bal - amount;
  } else if (s === 'kvp') {
    years = KVP_MONTHS / 12; maturity = amount * 2; interest = amount;
    for (let y = 1; y <= 9; y++) { const b = amount * Math.pow(2, y / years); rows.push({ label: `Year ${y}`, interest: b - amount * Math.pow(2, (y - 1) / years), balance: b }); }
    rows.push({ label: 'Month 115', interest: maturity - amount * Math.pow(2, 9 / years), balance: maturity });
  } else {
    years = tdYears;
    let bal = amount;
    for (let y = 1; y <= tdYears; y++) { const nb = bal * Math.pow(1 + r / 4, 4); rows.push({ label: `Year ${y}`, interest: nb - bal, balance: nb }); bal = nb; }
    maturity = bal; interest = bal - amount;
  }
  return { info, amount, rate, years, interest, maturity, each, eachLabel, count, rows, limit: '' };
}

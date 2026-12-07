// APR of a loan: the yearly rate at which the payments, discounted, equal the money you actually get.
export type AprIn = { amount: number; rate: number; months: number; feeUpfront: number; feeFinanced: number };
export type AprOut = {
  ok: boolean; why?: string; payment: number; borrowed: number; received: number;
  apr: number; effective: number; totalPaid: number; totalCost: number; totalInterest: number;
};

export function payment(principal: number, annualPct: number, months: number): number {
  const i = annualPct / 100 / 12;
  if (months <= 0) return NaN;
  if (i === 0) return principal / months;
  return (principal * i) / (1 - Math.pow(1 + i, -months));
}

// Monthly rate i where pmt * annuity(i, n) = received. Bisection (safe), then it is as exact as needed.
export function solveMonthlyRate(pmt: number, months: number, received: number): number {
  const f = (i: number) => (i === 0 ? pmt * months : (pmt * (1 - Math.pow(1 + i, -months))) / i) - received;
  let lo = 0, hi = 1;
  if (f(0) < 0) return NaN; // you pay back less than you got: no positive cost
  while (f(hi) > 0 && hi < 1e6) hi *= 2;
  for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

export function apr(a: AprIn): AprOut {
  const bad = (why: string): AprOut => ({ ok: false, why, payment: NaN, borrowed: NaN, received: NaN, apr: NaN, effective: NaN, totalPaid: NaN, totalCost: NaN, totalInterest: NaN });
  const { amount, rate, months, feeUpfront, feeFinanced } = a;
  if (![amount, rate, months, feeUpfront, feeFinanced].every(Number.isFinite)) return bad('Fill in the amount, rate and term.');
  if (amount <= 0) return bad('The loan amount must be more than 0.');
  if (rate < 0 || rate > 500) return bad('Enter a yearly rate between 0 and 500.');
  if (!Number.isInteger(months) || months < 1 || months > 1200) return bad('The term must be a whole number of months from 1 to 1200.');
  if (feeUpfront < 0 || feeFinanced < 0) return bad('Fees cannot be negative.');
  const borrowed = amount + feeFinanced;
  const received = amount - feeUpfront;
  if (received <= 0) return bad('The upfront fee is as big as the loan, so nothing is left to use.');
  const pmt = payment(borrowed, rate, months);
  const i = solveMonthlyRate(pmt, months, received);
  const totalPaid = pmt * months;
  return { ok: true, payment: pmt, borrowed, received, apr: i * 12 * 100, effective: (Math.pow(1 + i, 12) - 1) * 100, totalPaid, totalCost: totalPaid - received, totalInterest: totalPaid - borrowed };
}

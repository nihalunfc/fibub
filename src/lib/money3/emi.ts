// EMI maths: plain TypeScript, no DOM. Monthly rate = annual rate / 12 / 100.
export interface Prepay { month: number; amount: number }
export interface Row { month: number; pay: number; interest: number; principal: number; prepay: number; balance: number }
export interface Plan { emi: number; rows: Row[]; totalInterest: number; totalPaid: number; months: number; lastEmi: number }

export function emi(P: number, annual: number, n: number): number {
  if (!(P > 0) || !(n > 0)) return 0;
  const r = annual / 1200;
  if (r === 0) return P / n;
  const f = Math.pow(1 + r, n);
  return (P * r * f) / (f - 1);
}

/** Build the month-by-month schedule. mode 'tenure': keep the EMI, finish sooner. mode 'emi': keep the end date, lower EMI. */
export function schedule(P: number, annual: number, n: number, preps: Prepay[], mode: 'tenure' | 'emi'): Plan {
  const r = annual / 1200;
  let e = emi(P, annual, n), bal = P, totalInterest = 0, totalPaid = 0, lastEmi = e;
  const rows: Row[] = [];
  const byMonth = new Map<number, number>();
  for (const p of preps) if (p.amount > 0 && p.month >= 1) byMonth.set(p.month, (byMonth.get(p.month) ?? 0) + p.amount);
  for (let m = 1; m <= 1200 && bal > 0.005; m++) {
    const interest = bal * r;
    let pay = Math.min(e, bal + interest);
    if (m === n) pay = bal + interest; // the last planned month clears any rounding
    const principal = pay - interest;
    bal -= principal;
    let pre = 0;
    if (bal > 0.005 && byMonth.has(m)) { pre = Math.min(byMonth.get(m)!, bal); bal -= pre; }
    if (bal < 0.005) bal = 0;
    if (mode === 'emi' && pre > 0 && bal > 0 && n - m > 0) e = emi(bal, annual, n - m);
    totalInterest += interest; totalPaid += pay + pre; lastEmi = pay;
    rows.push({ month: m, pay, interest, principal, prepay: pre, balance: bal });
    if (m >= n && bal <= 0.005) break;
  }
  return { emi: emi(P, annual, n), rows, totalInterest, totalPaid, months: rows.length, lastEmi };
}

/** Group months into years (loan year 1, 2, ...). */
export function yearly(rows: Row[]): Row[] {
  const out: Row[] = [];
  for (const r of rows) {
    const y = Math.ceil(r.month / 12);
    let o = out[y - 1];
    if (!o) { o = { month: y, pay: 0, interest: 0, principal: 0, prepay: 0, balance: 0 }; out[y - 1] = o; }
    o.pay += r.pay; o.interest += r.interest; o.principal += r.principal; o.prepay += r.prepay; o.balance = r.balance;
  }
  return out;
}

export function prepayList(oneAmt: number, oneMonth: number, yrAmt: number, yrStart: number, horizon: number): Prepay[] {
  const out: Prepay[] = [];
  if (oneAmt > 0 && oneMonth >= 1) out.push({ month: Math.round(oneMonth), amount: oneAmt });
  if (yrAmt > 0 && yrStart >= 1) for (let m = Math.round(yrStart); m <= horizon; m += 12) out.push({ month: m, amount: yrAmt });
  return out;
}

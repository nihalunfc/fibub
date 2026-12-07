// How a yearly fee changes what you end up with. Monthly steps: grow, take the fee, add the contribution.
export type FeeIn = { start: number; monthly: number; gross: number; years: number; feeA: number; feeB: number }; // percents for gross, fees
export type Path = { balances: number[]; fees: number; contributed: number }; // balances[y] at the end of year y (index 0 = start)

export function run(a: FeeIn, feePct: number): Path {
  const g = Math.pow(1 + a.gross / 100, 1 / 12) - 1, f = feePct / 100 / 12;
  let bal = a.start, fees = 0;
  const balances = [bal];
  for (let m = 1; m <= a.years * 12; m++) {
    bal *= 1 + g;
    const fee = bal * f; fees += fee; bal -= fee;
    bal += a.monthly;
    if (m % 12 === 0) balances.push(bal);
  }
  return { balances, fees, contributed: a.start + a.monthly * a.years * 12 };
}

export function compare(a: FeeIn) {
  const ok = [a.start, a.monthly, a.gross, a.years, a.feeA, a.feeB].every(Number.isFinite) && a.start >= 0 && a.monthly >= 0 && a.years >= 1 && a.years <= 80 && Number.isInteger(a.years) && a.feeA >= 0 && a.feeB >= 0 && a.gross > -50 && a.gross < 100 && a.feeA < 50 && a.feeB < 50;
  if (!ok) return null;
  const A = run(a, a.feeA), B = run(a, a.feeB);
  const endA = A.balances[A.balances.length - 1], endB = B.balances[B.balances.length - 1];
  return { A, B, endA, endB, gap: endB - endA, none: run(a, 0) };
}

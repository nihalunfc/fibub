// Pure maths for the UK ISA calculator (#T2019). No DOM.
// Rules (GOV.UK, https://www.gov.uk/individual-savings-accounts and /lifetime-isa, checked 2026-12-08): ISA allowance GBP 20,000 for 2026 to 2027;
// Lifetime ISA up to GBP 4,000 a year inside it, 25% government bonus (up to GBP 1,000 a year), first payment before 40, payments and bonus stop at 50.
// Lifetime ISA withdrawal charge 25% (GOV.UK withdrawal page not re-opened; editable). Growth rates are the user's own assumptions, not forecasts.
export const ALLOWANCE = 20000;
export const LISA_LIMIT = 4000;
export const LISA_BONUS = 0.25;
export const LISA_CHARGE = 0.25;
export const LISA_FIRST_BEFORE = 40;
export const LISA_STOP_AT = 50;

export interface Input {
  cashStart: number; stocksStart: number; lisaStart: number;
  cashYear: number; stocksYear: number; lisaYear: number; // paid in each year
  cashRate: number; stocksRate: number; lisaRate: number; // growth a year, percent, after charges
  years: number; age: number; charge: number;             // charge in percent
}
export interface Row { year: number; paidIn: number; bonus: number; cash: number; stocks: number; lisa: number; total: number }
export interface Result {
  ok: boolean; message: string; rows: Row[]; warnings: string[];
  paidIn: number; bonus: number; cash: number; stocks: number; lisa: number; total: number; growth: number;
  lisaEarly: number; lisaLost: number; lisaOwnLoss: number; lisaPaidIn: number;
}
const pos = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const r2 = (n: number) => Math.round(n * 100) / 100;
const monthly = (pct: number) => Math.pow(1 + Math.max(-99, pct) / 100, 1 / 12) - 1;

export function simulate(inp: Input): Result {
  const empty = (message: string): Result => ({ ok: false, message, rows: [], warnings: [], paidIn: 0, bonus: 0, cash: 0, stocks: 0, lisa: 0, total: 0, growth: 0, lisaEarly: 0, lisaLost: 0, lisaOwnLoss: 0, lisaPaidIn: 0 });
  const years = Math.floor(inp.years);
  if (!(years >= 1)) return empty('Type how many years to save for (1 or more).');
  if (years > 60) return empty('Please use 60 years or fewer.');
  const cashY = pos(inp.cashYear), stY = pos(inp.stocksYear), liY = pos(inp.lisaYear);
  const warnings: string[] = [];
  if (cashY + stY + liY > ALLOWANCE) warnings.push(`You are paying in ${Math.round(cashY + stY + liY).toLocaleString('en-GB')} a year, over the GBP ${ALLOWANCE.toLocaleString('en-GB')} ISA allowance (the Lifetime ISA counts towards it). The extra would not fit in ISAs; the numbers below assume it did.`);
  if (liY > LISA_LIMIT) warnings.push(`The Lifetime ISA limit is GBP ${LISA_LIMIT.toLocaleString('en-GB')} a year, so the bonus is worked out on GBP ${LISA_LIMIT.toLocaleString('en-GB')} only.`);
  const age = pos(inp.age);
  if (age >= LISA_FIRST_BEFORE && liY > 0 && pos(inp.lisaStart) === 0) warnings.push(`A Lifetime ISA must be opened before you are ${LISA_FIRST_BEFORE}. If you are ${LISA_FIRST_BEFORE} or over and do not already have one, you cannot start one.`);
  const mc = monthly(inp.cashRate), ms = monthly(inp.stocksRate), ml = monthly(inp.lisaRate);
  let cash = pos(inp.cashStart), stocks = pos(inp.stocksStart), lisa = pos(inp.lisaStart);
  const lisaYearUsed = Math.min(liY, LISA_LIMIT);
  let paid = cash + stocks + lisa, bonus = 0, lisaPaid = lisa;
  const rows: Row[] = [];
  let stopWarn = false;
  for (let y = 1; y <= years; y++) {
    let yPaid = 0, yBonus = 0;
    const canLisa = !(age > 0 && age + y - 1 >= LISA_STOP_AT);
    if (!canLisa && lisaYearUsed > 0) stopWarn = true;
    for (let m = 0; m < 12; m++) {
      cash = cash * (1 + mc) + cashY / 12;
      stocks = stocks * (1 + ms) + stY / 12;
      const lc = canLisa ? lisaYearUsed / 12 : 0;
      lisa = lisa * (1 + ml) + lc * (1 + LISA_BONUS);
      yPaid += cashY / 12 + stY / 12 + lc; yBonus += lc * LISA_BONUS; lisaPaid += lc;
    }
    paid += yPaid; bonus += yBonus;
    rows.push({ year: y, paidIn: r2(paid), bonus: r2(bonus), cash: r2(cash), stocks: r2(stocks), lisa: r2(lisa), total: r2(cash + stocks + lisa) });
  }
  if (stopWarn) warnings.push(`Lifetime ISA payments and the bonus stop at ${LISA_STOP_AT}, so none are added after that. The account stays open and keeps growing.`);
  const total = cash + stocks + lisa;
  const ch = Math.max(0, Math.min(100, Number.isFinite(inp.charge) ? inp.charge : LISA_CHARGE * 100)) / 100;
  const lisaEarly = lisa * (1 - ch);
  return {
    ok: true, message: '', rows, warnings, paidIn: r2(paid), bonus: r2(bonus), cash: r2(cash), stocks: r2(stocks), lisa: r2(lisa), total: r2(total),
    growth: r2(total - paid - bonus), lisaEarly: r2(lisaEarly), lisaLost: r2(lisa - lisaEarly), lisaOwnLoss: r2(lisaPaid - lisaEarly), lisaPaidIn: r2(lisaPaid),
  };
}

/** Same yearly amount in one place: all cash or all stocks and shares (no Lifetime ISA), over the same years. */
export function compareYearly(total: number, years: number, cashRate: number, stocksRate: number) {
  const base: Input = { cashStart: 0, stocksStart: 0, lisaStart: 0, cashYear: 0, stocksYear: 0, lisaYear: 0, cashRate, stocksRate, lisaRate: 0, years, age: 0, charge: 25 };
  return { cash: simulate({ ...base, cashYear: total }).total, stocks: simulate({ ...base, stocksYear: total }).total };
}

// Printing cost per page and per year for two printers. Pure maths, no DOM.
export const ISO_COVERAGE = 5; // percent: yields are quoted at about 5% page coverage
export type Printer = { price: number; blackPrice: number; blackYield: number; colourPrice: number; colourYield: number };
export type Use = { blackPages: number; colourPages: number; blackCoverage: number; colourCoverage: number; paperPerSheet: number; years: number; duplex?: boolean };
const ok = (n: number) => Number.isFinite(n) && n > 0;
/** Pages a cartridge really gives at your coverage: yield x 5 / coverage (more ink per page, fewer pages). */
export const realYield = (isoYield: number, coveragePct: number) => (ok(isoYield) && ok(coveragePct) ? (isoYield * ISO_COVERAGE) / coveragePct : NaN);
export const costPerPage = (price: number, isoYield: number, coveragePct = ISO_COVERAGE) => { const y = realYield(isoYield, coveragePct); return ok(y) && price >= 0 ? price / y : NaN; };
export type Result = { black: number; colour: number; perYear: number; total: number; blackSheets: number; colourSheets: number };
export function runningCost(p: Printer, u: Use): Result {
  const black = costPerPage(p.blackPrice, p.blackYield, u.blackCoverage);
  const colour = p.colourPrice > 0 ? costPerPage(p.colourPrice, p.colourYield, u.colourCoverage) : (u.colourPages > 0 ? NaN : 0);
  const sheets = (pages: number) => (u.duplex ? Math.ceil(pages / 2) : pages);
  const bs = sheets(u.blackPages), cs = sheets(u.colourPages);
  const perYear = u.blackPages * black + u.colourPages * colour + (bs + cs) * u.paperPerSheet;
  return { black, colour, perYear, total: p.price + perYear * u.years, blackSheets: bs, colourSheets: cs };
}
/** Pages (black only) a year at which printer B's higher price is paid back by its cheaper pages, or null. */
export function breakEvenYears(a: Printer, b: Printer, u: Use) {
  const ra = runningCost(a, u), rb = runningCost(b, u);
  if (![ra.perYear, rb.perYear].every(Number.isFinite)) return null;
  const dPrice = b.price - a.price, dYear = ra.perYear - rb.perYear;
  if (dPrice <= 0 && dYear >= 0) return 0; // B is cheaper at once
  if (dYear <= 0) return null; // B never catches up
  return dPrice / dYear;
}
export const money = (n: number, sym = '') => (Number.isFinite(n) ? sym + n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '');

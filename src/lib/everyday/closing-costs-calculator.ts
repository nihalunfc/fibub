// Pure maths for the closing costs calculator (#T2202). No DOM.
// Every default is a round typical estimate by fibub, not an official fee: all are editable.
export type Kind = 'fixed' | 'pctPrice' | 'pctLoan';
export type Item = { id: string; label: string; kind: Kind; value: number; hint: string; transfer?: boolean };
export type Country = 'ca' | 'us' | 'uk';
export const COUNTRIES: Record<Country, { name: string; cur: string; items: Item[]; taxTool: string; taxName: string }> = {
  ca: {
    name: 'Canada', cur: '$', taxTool: 'land-transfer-tax-calculator', taxName: 'land transfer tax calculator',
    items: [
      { id: 'legal', label: 'Lawyer or notary fees and disbursements', kind: 'fixed', value: 1500, hint: 'Quotes vary by province and price.' },
      { id: 'title', label: 'Title insurance', kind: 'fixed', value: 350, hint: 'Often a lender or lawyer requirement.' },
      { id: 'inspect', label: 'Home inspection', kind: 'fixed', value: 500, hint: 'Paid to the inspector, usually before closing.' },
      { id: 'appraisal', label: 'Appraisal', kind: 'fixed', value: 400, hint: 'Some lenders cover it.' },
      { id: 'tax', label: 'Land transfer tax (placeholder, use the calculator)', kind: 'pctPrice', value: 1, hint: 'Replace with the result of the land transfer tax calculator.', transfer: true },
      { id: 'adj', label: 'Adjustments (property tax, utilities, condo fees paid by the seller)', kind: 'fixed', value: 600, hint: 'The lawyer works out who owes what up to the closing day.' },
    ],
  },
  us: {
    name: 'United States', cur: '$', taxTool: 'mortgage-calculator', taxName: 'mortgage calculator',
    items: [
      { id: 'lender', label: 'Lender fees (origination, underwriting)', kind: 'pctLoan', value: 1, hint: 'Percent of the loan.' },
      { id: 'appraisal', label: 'Appraisal', kind: 'fixed', value: 600, hint: 'Ordered by the lender.' },
      { id: 'inspect', label: 'Home inspection', kind: 'fixed', value: 450, hint: 'Paid to the inspector.' },
      { id: 'title', label: 'Title insurance and settlement fees', kind: 'fixed', value: 1500, hint: 'Varies by state.' },
      { id: 'tax', label: 'Transfer and recording taxes (placeholder)', kind: 'pctPrice', value: 0.3, hint: 'Set by state and county: look yours up.', transfer: true },
      { id: 'prepaid', label: 'Prepaid property tax and insurance (escrow)', kind: 'fixed', value: 3000, hint: 'Lenders collect some months up front.' },
    ],
  },
  uk: {
    name: 'United Kingdom', cur: '£', taxTool: 'stamp-duty-calculator', taxName: 'stamp duty calculator',
    items: [
      { id: 'legal', label: 'Solicitor or conveyancer fees', kind: 'fixed', value: 1500, hint: 'Includes VAT in most quotes.' },
      { id: 'survey', label: 'Survey', kind: 'fixed', value: 600, hint: 'Depends on the level of survey.' },
      { id: 'searches', label: 'Searches', kind: 'fixed', value: 350, hint: 'Local authority, water and environmental.' },
      { id: 'registry', label: 'Land Registry fee', kind: 'fixed', value: 300, hint: 'Depends on the price band.' },
      { id: 'mortgage', label: 'Mortgage arrangement fee', kind: 'fixed', value: 1000, hint: 'Some deals have none.' },
      { id: 'tax', label: 'Stamp duty (placeholder, use the calculator)', kind: 'pctPrice', value: 2, hint: 'Replace with the result of the stamp duty calculator.', transfer: true },
    ],
  },
};
export type Line = { id: string; label: string; amount: number; how: string };
export type Out = { price: number; down: number; loan: number; lines: Line[]; closing: number; closingPct: number; cash: number };
export function amountOf(it: Item, value: number, price: number, loan: number): number {
  return it.kind === 'fixed' ? value : it.kind === 'pctPrice' ? (price * value) / 100 : (loan * value) / 100;
}
/** values: id -> number typed by the user (missing = default) */
export function calc(country: Country, price: number, downPct: number, values: Record<string, number> = {}): Out {
  const down = (price * downPct) / 100, loan = price - down;
  const lines = COUNTRIES[country].items.map((it) => {
    const v = Number.isFinite(values[it.id]) ? values[it.id] : it.value;
    return { id: it.id, label: it.label, amount: amountOf(it, v, price, loan), how: it.kind === 'fixed' ? 'fixed amount' : it.kind === 'pctPrice' ? `${v}% of the price` : `${v}% of the loan` };
  });
  const closing = lines.reduce((s, l) => s + l.amount, 0);
  return { price, down, loan, lines, closing, closingPct: price > 0 ? (closing / price) * 100 : 0, cash: down + closing };
}

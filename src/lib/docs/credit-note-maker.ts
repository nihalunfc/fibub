// Credit note: a document that reduces what a customer owes (or is refunded) against an earlier invoice.
// It reuses the invoice sums (src/lib/docs/invoice.ts) and the invoice PDF layout (invoicepdf.ts).
// Plain TypeScript, no DOM. Rules differ by country: check the official source or your accountant.
import { calc, emptyInv, fmt, type Inv } from './invoice';

export const REASONS = ['Goods returned', 'Item damaged or faulty', 'Wrong price charged', 'Overcharged or billed twice', 'Order cancelled', 'Discount or rebate agreed', 'Other'];
export const REFUNDS = ['Refund to the original payment method', 'Bank transfer', 'Cheque', 'Cash', 'Credit kept on the customer\'s account', 'Deduct from the next invoice'];

export type Credit = { inv: Inv; origNumber: string; origDate: string; reason: string; reasonNote: string; refund: string };
export const emptyCredit = (): Credit => { const inv = emptyInv(); inv.number = 'CN-1001'; return { inv, origNumber: '', origDate: '', reason: REASONS[0], reasonNote: '', refund: REFUNDS[0] }; };

/** What the credit note shows after the totals: reason and how the money goes back. */
export function creditSections(c: Credit): [string, string][] {
  const reason = c.reasonNote.trim() ? `${c.reason}. ${c.reasonNote.trim()}` : c.reason;
  return [['REASON FOR CREDIT', reason], ['HOW IT IS SETTLED', c.refund]];
}
export function creditMeta(c: Credit, date: (iso: string) => string = (s) => s): [string, string][] {
  const m: [string, string][] = [];
  if (c.origNumber.trim()) m.push(['Against invoice', c.origNumber.trim()]);
  if (c.origDate) m.push(['Invoice date', date(c.origDate)]);
  return m;
}
export function creditTotals(c: Credit) {
  const k = calc({ ...c.inv, mode: 'invoice' });
  return { ...k, display: fmt(k.total, c.inv.cur), neg: '-' + fmt(k.total, c.inv.cur) };
}

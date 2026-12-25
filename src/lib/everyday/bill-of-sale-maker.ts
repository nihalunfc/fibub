// Bill of sale: the document text, the price in words, and a VIN check. Plain TypeScript, no DOM.
// Not legal advice: some places require their own form, a notary or a witness. The page says so.
import { CURRENCY_LIST, fmt, today } from '../docs/invoice.ts';
import { currencyOf, moneyWords, parseAmount, toCents } from '../docs/numwords.ts';
export { vinCheck, VIN_WEIGHTS } from './bill-of-sale-vin.ts';
import type { Section } from '../report.ts';

export type Party = { name: string; addr: string; contact: string };
export type Bill = {
  kind: 'vehicle' | 'item'; date: string; place: string; cur: string; price: string; payBy: string; deposit: string;
  seller: Party; buyer: Party;
  desc: string; make: string; model: string; year: string; colour: string; vin: string; plate: string; odo: string; odoUnit: 'miles' | 'km'; serial: string; condition: string;
  asIs: boolean; clear: boolean; extra: string; witness: boolean;
};
export const CURRENCIES = CURRENCY_LIST;
export const PAY_BY = ['Cash', 'Bank transfer', 'Cheque', 'Bank draft', 'E-transfer or UPI', 'Other'];
export const emptyBill = (): Bill => ({
  kind: 'vehicle', date: today(), place: '', cur: 'USD', price: '', payBy: 'Cash', deposit: '',
  seller: { name: '', addr: '', contact: '' }, buyer: { name: '', addr: '', contact: '' },
  desc: '', make: '', model: '', year: '', colour: '', vin: '', plate: '', odo: '', odoUnit: 'miles', serial: '', condition: '',
  asIs: true, clear: true, extra: '', witness: false,
});

export const AS_IS = 'The item is sold "as is", with no warranty of any kind, express or implied, about its condition or fitness for a purpose. The buyer has had the chance to inspect it.';
export const CLEAR = 'The seller states that they are the owner, have the right to sell it, and that it is free of liens, loans and other claims, except as written below.';

export function priceCents(b: Bill): number | null {
  const a = parseAmount(b.price);
  if (!a || a.negative) return null;
  const c = toCents(a);
  return Number(c.int) * 100 + c.cents;
}

export function problems(b: Bill): string[] {
  const p: string[] = [];
  if (priceCents(b) === null) p.push('Type the price as a number (0 or more).');
  if (!b.seller.name.trim()) p.push('Add the seller\'s name.');
  if (!b.buyer.name.trim()) p.push('Add the buyer\'s name.');
  if (b.kind === 'vehicle' && !b.vin.trim()) p.push('Add the VIN (usually on the dashboard and the title).');
  if (b.kind === 'item' && !b.desc.trim()) p.push('Describe the item being sold.');
  const d = parseAmount(b.deposit);
  const pc = priceCents(b);
  if (b.deposit.trim() && (!d || (pc !== null && Number(toCents(d).int) * 100 + toCents(d).cents > pc))) p.push('The deposit should be a number that is not more than the price.');
  return p;
}

const line = (p: Party) => [p.name, p.addr, p.contact].filter((x) => x.trim()).join('\n') || '-';

export function billSections(b: Bill): { sections: Section[]; subtitle: string; words: string; price: string } {
  const pc = priceCents(b) ?? 0, f = (c: number) => fmt(c, b.cur);
  const words = moneyWords(b.price || '0', b.cur, currencyOf(b.cur).indian ? 'indian' : 'intl');
  const dep = parseAmount(b.deposit); const depC = dep ? Number(toCents(dep).int) * 100 + toCents(dep).cents : 0;
  const what = b.kind === 'vehicle'
    ? [['Year, make, model', [b.year, b.make, b.model].filter((x) => x.trim()).join(' ') || '-'], ['Colour', b.colour || '-'], ['VIN', b.vin.toUpperCase().trim() || '-'], ['Plate number', b.plate || '-'],
       ['Odometer', b.odo.trim() ? `${b.odo.trim()} ${b.odoUnit} (the seller states this is the true reading, to the best of their knowledge)` : 'Not stated'], ['Condition', b.condition || '-']]
    : [['Item', b.desc || '-'], ['Make and model', [b.make, b.model].filter((x) => x.trim()).join(' ') || '-'], ['Serial number', b.serial || '-'], ['Condition', b.condition || '-']];
  const sections: Section[] = [
    { title: 'Parties', facts: [['Date of sale', b.date || '-'], ['Place of sale', b.place || '-'], ['Seller', line(b.seller)], ['Buyer', line(b.buyer)]] },
    { title: b.kind === 'vehicle' ? 'Vehicle' : 'Item sold', facts: what as [string, string][] },
    { title: 'Price and payment', facts: [['Price', f(pc)], ['In words', words], ['Paid by', b.payBy], ...(depC ? [['Deposit already paid', f(depC)], ['Balance paid at handover', f(pc - depC)]] as [string, string][] : [])] },
    { title: 'Terms', text: [
      `The seller sells, and the buyer buys, the ${b.kind === 'vehicle' ? 'vehicle' : 'item'} described above for the price shown, and the seller hands it over on the date of sale.`,
      ...(b.clear ? [CLEAR] : []), ...(b.asIs ? [AS_IS] : []), ...(b.extra.trim() ? [b.extra.trim()] : []),
    ] },
    { title: 'Signatures', text: [
      'Seller: ______________________________   Date: ____________',
      'Buyer: _______________________________   Date: ____________',
      ...(b.witness ? ['Witness: _____________________________   Date: ____________'] : []),
    ], note: 'This is a general form, not legal advice. Some places need their own form, a notary or a witness for a vehicle sale: check your motor vehicle office or a lawyer.' },
  ];
  return { sections, subtitle: `Bill of sale · ${b.date}`, words, price: f(pc) };
}

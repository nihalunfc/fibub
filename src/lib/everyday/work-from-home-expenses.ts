// Work from home claims for Canada (detailed method), UK (flat rate or actual) and the USA (self-employed home office). Plain TypeScript, no DOM.
export const UK_FLAT_WEEK = 6; // pounds a week, gov.uk, from 6 April 2020
export const US_SIMPLE_PER_SQFT = 5; // dollars per sq ft
export const US_SIMPLE_MAX_SQFT = 300; // so $1,500 at most

const pos = (n: number) => Number.isFinite(n) && n > 0;
const nn = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
export const round2 = (n: number) => Math.round(n * 100) / 100;

export type CaIn = { workArea: number; homeArea: number; electricity: number; heat: number; water: number; maintenance: number; rent: number; insurance: number; propertyTax: number; commission: boolean; supplies: number; t2200: boolean; taxPct: number };
export function canada(i: CaIn): { error?: string; pct?: number; shared?: number; claim?: number; saving?: number; lines?: string[] } {
  if (!pos(i.homeArea)) return { error: 'Type the total area of your home (more than 0).' };
  if (!(Number.isFinite(i.workArea) && i.workArea >= 0)) return { error: 'Type the area of your work space (0 or more).' };
  if (i.workArea > i.homeArea) return { error: 'The work space cannot be bigger than the whole home.' };
  const pct = i.workArea / i.homeArea;
  const items: [string, number][] = [['electricity', i.electricity], ['heat', i.heat], ['water', i.water], ['maintenance and minor repairs', i.maintenance], ['rent', i.rent]];
  if (i.commission) items.push(['home insurance', i.insurance], ['property tax', i.propertyTax]);
  const shared = items.reduce((s, [, v]) => s + nn(v), 0);
  const claim = round2(pct * shared + nn(i.supplies));
  const lines = [`Work space share: ${i.workArea} / ${i.homeArea} = ${round2(pct * 100)}%`, `Shared costs: ${round2(shared)} (${items.filter(([, v]) => nn(v) > 0).map(([n]) => n).join(', ') || 'none entered'})`, `${round2(pct * 100)}% of ${round2(shared)} = ${round2(pct * shared)}`, `Plus supplies you used up for work: ${round2(nn(i.supplies))}`];
  const saving = Number.isFinite(i.taxPct) && i.taxPct > 0 && i.taxPct < 100 ? round2((claim * i.taxPct) / 100) : undefined;
  return { pct, shared, claim, saving, lines };
}

export type UkIn = { weeks: number; actual: number; ratePct: number };
export function uk(i: UkIn): { error?: string; flat?: number; flatRelief?: number; actualRelief?: number; better?: 'flat' | 'actual' | 'same' } {
  if (!(Number.isFinite(i.weeks) && i.weeks >= 0 && i.weeks <= 53)) return { error: 'Type the weeks you worked from home in the tax year (0 to 53).' };
  if (!(Number.isFinite(i.ratePct) && i.ratePct > 0 && i.ratePct < 100)) return { error: 'Choose your tax rate.' };
  const flat = i.weeks * UK_FLAT_WEEK;
  const flatRelief = round2((flat * i.ratePct) / 100);
  const actualRelief = round2((nn(i.actual) * i.ratePct) / 100);
  return { flat, flatRelief, actualRelief, better: flatRelief === actualRelief ? 'same' : flatRelief > actualRelief ? 'flat' : 'actual' };
}

export type UsIn = { officeSqft: number; homeSqft: number; expenses: number; incomeLimit: number };
export function us(i: UsIn): { error?: string; simplified?: number; regular?: number; regularCapped?: number; simplifiedCapped?: number; pct?: number; better?: 'simplified' | 'regular' | 'same'; note?: string } {
  if (!pos(i.homeSqft)) return { error: 'Type the total area of your home in square feet (more than 0).' };
  if (!pos(i.officeSqft)) return { error: 'Type the area of your office in square feet (more than 0).' };
  if (i.officeSqft > i.homeSqft) return { error: 'The office cannot be bigger than the whole home.' };
  const simplified = Math.min(i.officeSqft, US_SIMPLE_MAX_SQFT) * US_SIMPLE_PER_SQFT;
  const pct = i.officeSqft / i.homeSqft;
  const regular = round2(pct * nn(i.expenses));
  const hasLimit = Number.isFinite(i.incomeLimit) && i.incomeLimit >= 0 && String(i.incomeLimit) !== '';
  const cap = (v: number) => (hasLimit ? Math.min(v, i.incomeLimit) : v);
  const simplifiedCapped = cap(simplified), regularCapped = cap(regular);
  return { simplified, regular, simplifiedCapped, regularCapped, pct, better: simplifiedCapped === regularCapped ? 'same' : simplifiedCapped > regularCapped ? 'simplified' : 'regular', note: hasLimit ? undefined : 'No income limit entered: the deduction cannot be more than your business income from the home, so type it to check.' };
}

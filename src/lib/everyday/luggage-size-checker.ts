// Luggage size checker: airline allowances (entered from each airline's own page, 2026-12-05) and the comparison.
// Plain TypeScript, no DOM. Sizes are in cm (height, width, depth in any order), weights in kg.
export type Limit = { size?: [number, number, number]; linear?: number; kg?: number; note?: string };
export type Region = 'Canada' | 'USA' | 'UK' | 'India' | 'Gulf';
export type Airline = { id: string; name: string; region: Region; site: string; checked: string | null; cabin?: Limit; personal?: Limit; hold?: Limit; note?: string };
export const DATE = '2026-12-05';

/** Only what an official page said on the date checked. Anything missing is "not confirmed", never a guess. */
export const AIRLINES: Airline[] = [
  { id: 'air-canada', name: 'Air Canada', region: 'Canada', site: 'aircanada.com', checked: DATE,
    cabin: { size: [55, 40, 23], note: 'No weight limit on the page, but you must lift it into the bin yourself. Wheels and handles count.' }, personal: { size: [43, 33, 16] },
    note: 'Some Economy Basic fares allow only a personal item on board. Checked bag allowance not confirmed.' },
  { id: 'westjet', name: 'WestJet', region: 'Canada', site: 'westjet.com', checked: DATE,
    cabin: { size: [56, 36, 23], note: 'No weight limit on the page, but you must lift it into the bin yourself. Wheels, handles and pockets count.' }, personal: { size: [41, 33, 15] },
    note: 'Checked bag limits are on WestJet\'s fees page and were not confirmed.' },
  { id: 'porter', name: 'Porter Airlines', region: 'Canada', site: 'flyporter.com', checked: null },
  { id: 'flair', name: 'Flair Airlines', region: 'Canada', site: 'flyflair.com', checked: null },
  { id: 'air-transat', name: 'Air Transat', region: 'Canada', site: 'airtransat.com', checked: null, note: 'Its page points to a separate "Weight - Dimensions" page that was not confirmed.' },
  { id: 'american', name: 'American Airlines', region: 'USA', site: 'aa.com', checked: DATE,
    cabin: { size: [56, 36, 23], note: 'Includes handles and wheels. No weight limit on the page.' }, personal: { size: [45, 35, 20] },
    note: 'Checked bag limits were not on the page checked.' },
  { id: 'delta', name: 'Delta Air Lines', region: 'USA', site: 'delta.com', checked: DATE,
    cabin: { size: [56, 35, 23], linear: 114, note: 'Includes handles and wheels. No weight limit on the page.' },
    note: 'The personal item has no numbers (it must fit under the seat). Checked bag limits were not on the page checked.' },
  { id: 'united', name: 'United Airlines', region: 'USA', site: 'united.com', checked: null },
  { id: 'southwest', name: 'Southwest Airlines', region: 'USA', site: 'southwest.com', checked: null },
  { id: 'alaska', name: 'Alaska Airlines', region: 'USA', site: 'alaskaair.com', checked: null },
  { id: 'jetblue', name: 'JetBlue', region: 'USA', site: 'jetblue.com', checked: null },
  { id: 'british-airways', name: 'British Airways', region: 'UK', site: 'britishairways.com', checked: DATE,
    cabin: { size: [56, 45, 25], note: 'Includes wheels and handles. No weight limit on the page, but you must lift it into the bin yourself.' }, personal: { size: [40, 30, 15], note: 'The airline\'s own calculator may allow a different size on some cabins.' },
    hold: { size: [90, 75, 43], kg: 23, note: 'Standard limit. Some Club and oneworld members and Business and First get up to 32 kg. Nothing over 32 kg.' } },
  { id: 'jet2', name: 'Jet2', region: 'UK', site: 'jet2.com', checked: DATE,
    cabin: { size: [56, 45, 25], kg: 10, note: 'Including wheels and handles.' }, personal: { size: [40, 30, 20] },
    hold: { kg: 22, note: 'Up to 22 kg a bag. No size limit on the page.' } },
  { id: 'easyjet', name: 'easyJet', region: 'UK', site: 'easyjet.com', checked: null },
  { id: 'ryanair', name: 'Ryanair', region: 'UK', site: 'ryanair.com', checked: null },
  { id: 'virgin-atlantic', name: 'Virgin Atlantic', region: 'UK', site: 'virginatlantic.com', checked: null },
  { id: 'air-india', name: 'Air India', region: 'India', site: 'airindia.com', checked: DATE,
    cabin: { size: [55, 40, 20], linear: 115, kg: 7, note: 'Economy.' }, personal: { size: [40, 30, 20], kg: 3, note: 'Handbag, laptop or camera bag. If its three sides add up to more than 90 cm it counts as your cabin bag.' },
    hold: { linear: 158, kg: 23, note: 'Economy Value on flights to and from North America and Europe: 1 piece up to 23 kg. Domestic and other routes use a total weight (15 to 35 kg, by fare and route). 158 cm is the most for length plus width plus height of one piece.' } },
  { id: 'indigo', name: 'IndiGo', region: 'India', site: 'goindigo.in', checked: null },
  { id: 'akasa', name: 'Akasa Air', region: 'India', site: 'akasaair.com', checked: null },
  { id: 'air-india-express', name: 'Air India Express', region: 'India', site: 'airindiaexpress.com', checked: null },
  { id: 'spicejet', name: 'SpiceJet', region: 'India', site: 'spicejet.com', checked: null },
  { id: 'emirates', name: 'Emirates', region: 'Gulf', site: 'emirates.com', checked: DATE,
    cabin: { size: [55, 38, 22], kg: 7, note: 'Economy. On flights leaving India, one piece up to 115 cm for length plus width plus height.' },
    note: 'Checked bag limits were on a separate page and not confirmed.' },
  { id: 'qatar', name: 'Qatar Airways', region: 'Gulf', site: 'qatarairways.com', checked: null },
  { id: 'etihad', name: 'Etihad', region: 'Gulf', site: 'etihad.com', checked: null, note: 'Its page sends you to a baggage calculator, so no fixed numbers were confirmed.' },
  { id: 'flydubai', name: 'flydubai', region: 'Gulf', site: 'flydubai.com', checked: null },
  { id: 'saudia', name: 'Saudia', region: 'Gulf', site: 'saudia.com', checked: null },
  { id: 'gulf-air', name: 'Gulf Air', region: 'Gulf', site: 'gulfair.com', checked: DATE,
    hold: { size: [76, 51, 31], linear: 158, kg: 32, note: 'Most 32 kg a bag; no bag over 158 cm for length plus width plus height. The allowance you paid for (pieces or kilos) depends on fare and destination.' },
    note: 'The adult cabin bag size and weight are not stated on the page (it depends on fare and status), so they are not confirmed.' },
];

export const toCm = (x: number, unit: 'cm' | 'in') => (unit === 'in' ? x * 2.54 : x);
export const toKg = (x: number, unit: 'kg' | 'lb') => (unit === 'lb' ? x * 0.45359237 : x);

export type Bag = { dims: [number, number, number]; kg: number | null }; // cm and kg; kg null = not entered
export type Verdict = { kind: 'fits' | 'no' | 'unknown' | 'nolimit'; text: string };

/** Largest side against largest, and so on. Returns the excess in cm of each side that is too big (0 = fine). */
export function overBy(bag: [number, number, number], lim: [number, number, number]): number[] {
  const a = [...bag].sort((x, y) => y - x), b = [...lim].sort((x, y) => y - x);
  return a.map((v, i) => Math.max(0, v - b[i]));
}
const r1 = (x: number) => String(Math.round(x * 10) / 10);
const fmtCm = (x: number) => `${r1(x)} cm (${r1(x / 2.54)} in)`;

/** Does the bag fit this limit? `kind` is only used in the wording. */
export function judge(bag: Bag, lim: Limit | undefined): Verdict {
  if (!lim) return { kind: 'unknown', text: 'Not confirmed' };
  const probs: string[] = [];
  let tested = false;
  if (lim.size) { tested = true; const o = overBy(bag.dims, lim.size); const worst = Math.max(...o); if (worst > 0.05) probs.push(`too big by ${fmtCm(worst)}`); }
  if (lim.linear) { tested = true; const sum = bag.dims[0] + bag.dims[1] + bag.dims[2]; if (sum > lim.linear + 0.05) probs.push(`sides add up to ${r1(sum)} cm, ${fmtCm(sum - lim.linear)} over the ${lim.linear} cm total`); }
  if (lim.kg !== undefined && bag.kg !== null) { tested = true; if (bag.kg > lim.kg + 0.005) probs.push(`too heavy by ${r1(bag.kg - lim.kg)} kg (limit ${lim.kg} kg)`); }
  if (probs.length) return { kind: 'no', text: `Does not fit: ${probs.join('; ')}` };
  if (!tested) return { kind: 'nolimit', text: 'No numbers on the page to check' };
  const spare = lim.size ? ` (${fmtCm(Math.min(...[...lim.size].sort((x, y) => y - x).map((v, i) => v - [...bag.dims].sort((x, y) => y - x)[i])))} to spare on the tightest side)` : '';
  const wNote = lim.kg === undefined ? '' : bag.kg === null ? ' (weight not entered)' : '';
  return { kind: 'fits', text: `Fits${spare}${wNote}` };
}

export function parseNum(s: string): number | null { const v = Number(String(s).replace(',', '.').trim()); return s.trim() !== '' && Number.isFinite(v) ? v : null; }

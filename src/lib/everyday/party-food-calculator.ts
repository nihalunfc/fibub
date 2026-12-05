// Party food amounts: rule-of-thumb caterer figures (not a standard). Plain TypeScript, no DOM.
export type PartyType = 'snacks' | 'buffet' | 'sitdown';
export type PartyIn = { adults: number; children: number; hours: number; type: PartyType; extraPct: number; hot: boolean };
export type Line = { cat: string; what: string; amount: string; detail: string };

export const TYPES: Record<PartyType, string> = { snacks: 'Snacks and drinks (no meal)', buffet: 'Buffet', sitdown: 'Sit-down meal' };
export const CHILD_FOOD = 0.5; // a child eats about half an adult portion
export const CHILD_DRINK = 0.7;
const ML_SERVING = 250;

const r1 = (n: number) => Math.round(n * 10) / 10;
export const grams = (g: number) => (g >= 1000 ? `${r1(g / 1000)} kg (${r1(g / 453.592)} lb)` : `${Math.round(g)} g (${r1(g / 28.3495)} oz)`);

export function check(i: PartyIn): string | null {
  if (!Number.isFinite(i.adults) || !Number.isFinite(i.children) || i.adults < 0 || i.children < 0) return 'Type how many adults and children (0 or more).';
  if (i.adults + i.children <= 0) return 'Add at least one guest to see the amounts.';
  if (i.adults + i.children > 5000) return 'That is a very large event. Ask a caterer; this calculator is for up to 5,000 guests.';
  if (!Number.isFinite(i.hours) || i.hours <= 0) return 'Type how long the event lasts in hours (more than 0).';
  if (i.hours > 12) return 'Up to 12 hours, please. For longer events plan meals separately.';
  if (!Number.isFinite(i.extraPct) || i.extraPct < 0 || i.extraPct > 100) return 'Extra for seconds should be between 0 and 100 per cent.';
  return null;
}

export function plan(i: PartyIn) {
  const portions = i.adults + CHILD_FOOD * i.children;
  const drinkP = i.adults + CHILD_DRINK * i.children;
  const guests = i.adults + i.children;
  const x = 1 + i.extraPct / 100;
  const h = i.hours;
  let mainsG = 0, mainsPieces = 0, sidesG = 0, dessertPcs = 0;
  if (i.type === 'snacks') {
    mainsPieces = portions * (6 + 4 * Math.max(0, h - 1)) * x; // 6 pieces in the first hour, 4 each hour after
    sidesG = portions * 50 * Math.min(h, 4) * x / 2; // dips, nuts, crisps
    dessertPcs = portions * 1 * x;
  } else if (i.type === 'buffet') {
    const f = Math.min(1.4, Math.max(0.8, 1 + 0.1 * (h - 3)));
    mainsG = portions * 150 * f * x; sidesG = portions * 200 * f * x; dessertPcs = portions * 1.5 * x;
  } else {
    mainsG = portions * 170 * x; sidesG = portions * 180 * x; dessertPcs = portions * 1 * x;
  }
  const servingsEach = 1 + h; // one on arrival, then one each hour
  const drinkServings = drinkP * servingsEach;
  const drinkL = (drinkServings * ML_SERVING) / 1000;
  const iceKg = guests * 0.45 * (i.hot ? 1.5 : 1);
  const lines: Line[] = [];
  if (i.type === 'snacks') lines.push({ cat: 'Finger foods', what: 'Bite-size savoury pieces (mini sausage rolls, skewers, samosas, sliders)', amount: `${Math.ceil(mainsPieces)} pieces`, detail: `about ${r1(mainsPieces / portions / x)} per guest portion: 6 in the first hour, 4 each hour after` });
  else lines.push({ cat: 'Mains', what: 'Cooked meat, fish or a vegetarian main (cooked weight)', amount: grams(mainsG), detail: `about ${Math.round(mainsG / portions / x)} g per guest portion` });
  lines.push({ cat: i.type === 'snacks' ? 'Dips and nibbles' : 'Sides', what: i.type === 'snacks' ? 'Dips, nuts, crisps, cut veg' : 'Rice, potatoes, salad, vegetables', amount: grams(sidesG), detail: 'a rule of thumb, split over 2 or 3 dishes' });
  lines.push({ cat: 'Desserts', what: 'Cake slices, cookies, fruit', amount: `${Math.ceil(dessertPcs)} pieces`, detail: `${r1(dessertPcs / portions / x)} per guest portion` });
  lines.push({ cat: 'Drinks', what: 'Water, soft drinks, juice, tea or coffee (250 ml servings)', amount: `${r1(drinkL)} L (${Math.ceil(drinkServings)} servings)`, detail: `${r1(servingsEach)} per person: one on arrival, then one each hour` });
  lines.push({ cat: 'Ice', what: 'Ice for drinks and coolers', amount: `${r1(iceKg)} kg (${r1(iceKg * 2.20462)} lb)`, detail: i.hot ? 'about 0.45 kg per guest, plus half again for a hot day' : 'about 0.45 kg (1 lb) per guest' });
  return { portions, drinkP, lines, bottles2L: Math.ceil(drinkL / 2), drinkL, iceKg };
}

export function shoppingText(i: PartyIn, p: ReturnType<typeof plan>): string {
  const head = `Party food list: ${i.adults} adults, ${i.children} children, ${i.hours} h, ${TYPES[i.type]}`;
  const body = p.lines.map((l) => `[ ] ${l.cat}: ${l.amount} (${l.what})`);
  return [head, ...body, `[ ] Drinks: about ${p.bottles2L} bottles of 2 L`, '', 'Rule-of-thumb amounts, not a standard. Made with fibub.com'].join('\n');
}

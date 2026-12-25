// Pure maths for the Hockey stick size tool (#T1923). No DOM. Rules of thumb; makers' own charts differ.
// Length: with skates on, the butt end of the stick (standing on its toe) reaches about chin height; 1 to 2 in either way is normal
// (Hockey Monkey stick guide). Chin height is taken as 87% of height; skates add about 2.5 cm (1 in).
// Flex: about half your bodyweight in pounds (a widely quoted rule of thumb).
export type Fit = 'short' | 'standard' | 'long';
export type Wear = 'skates' | 'shoes';
export const FITS: { id: Fit; name: string; offCm: number; note: string }[] = [
  { id: 'short', name: 'Shorter (more puck control)', offCm: -5.1, note: 'About 2 in below the standard: easier stickhandling in tight space, a little less reach.' },
  { id: 'standard', name: 'Standard (to the chin)', offCm: 0, note: 'The usual starting point: the top of the stick reaches your chin in skates.' },
  { id: 'long', name: 'Longer (more reach)', offCm: 5.1, note: 'About 2 in above the standard: more reach and a stronger poke check, harder to handle the puck.' },
];
export const CHIN_SHARE = 0.87, SKATE_CM = 2.5, IN = 2.54;
export type Group = 'Youth' | 'Junior' | 'Intermediate' | 'Senior';
export const GROUPS: { name: Group; maxIn: number; lenIn: string; flex: string; ages: string }[] = [
  { name: 'Youth', maxIn: 49, lenIn: '38 to 49 in', flex: '20 to 45', ages: 'about 3 to 8' },
  { name: 'Junior', maxIn: 54, lenIn: '50 to 54 in', flex: '40 to 55', ages: 'about 7 to 13' },
  { name: 'Intermediate', maxIn: 56, lenIn: '55 to 58 in', flex: '55 to 70', ages: 'about 11 to 14' },
  { name: 'Senior', maxIn: 99, lenIn: '57 to 63 in', flex: '70 to 115', ages: '14 and up' },
];
export type StickResult = {
  ok: boolean; message: string; lengthIn: number; lengthCm: number; minIn: number; maxIn: number;
  group: Group; flex: number; flexMin: number; flexMax: number; notes: string[]; chinHeightIn: number;
};
const round5 = (n: number) => Math.round(n / 5) * 5;
export function stickSize(heightCm: number, weightKg: number, fit: Fit, wear: Wear): StickResult {
  const bad = (message: string): StickResult => ({ ok: false, message, lengthIn: 0, lengthCm: 0, minIn: 0, maxIn: 0, group: 'Youth', flex: 0, flexMin: 0, flexMax: 0, notes: [], chinHeightIn: 0 });
  if (!(heightCm > 0)) return bad('Type your height.');
  if (heightCm < 85 || heightCm > 230) return bad('That height is outside what this tool covers (85 to 230 cm, 2 ft 10 in to 7 ft 7 in).');
  const f = FITS.find((x) => x.id === fit)!;
  const chin = heightCm * CHIN_SHARE + (wear === 'shoes' ? SKATE_CM : 0);
  const lenCm = chin + f.offCm;
  const lengthIn = Math.round(lenCm / IN);
  const group = GROUPS.find((g) => lengthIn <= g.maxIn)!.name;
  const notes = [f.note];
  if (wear === 'shoes') notes.push('Measured in shoes: the tool adds about 1 in (2.5 cm) for skate blades so the answer is for use on the ice.');
  let flex = 0, flexMin = 0, flexMax = 0;
  if (weightKg > 0) {
    const lb = Math.round((weightKg / 0.45359237) * 100) / 100;
    flex = Math.min(115, Math.max(20, round5(lb / 2)));
    flexMin = Math.max(20, flex - 5); flexMax = Math.min(115, flex + 5);
    notes.push('Flex is about half your weight in pounds. A lighter flex bends easier and suits a lighter or younger player; a stiffer one suits a harder shooter.');
    if (flex !== round5(lb / 2)) notes.push('Your weight is outside the usual 40 to 230 lb flex range, so the flex is held at the lowest or highest common value.');
  }
  if (lengthIn > 63) notes.push('Over 63 in is longer than most ready-made senior sticks: look for an extra-long model or a taller shaft.');
  if (lengthIn < 38) notes.push('Under 38 in is smaller than most youth sticks: ask a shop for a mini or tyke stick.');
  notes.push('Too long? Cut the butt end. Cutting makes the shaft stiffer, so a stick that is cut a lot can act one flex higher.');
  return { ok: true, message: '', lengthIn, lengthCm: Math.round(lengthIn * IN), minIn: Math.round((lenCm - 2 * IN) / IN), maxIn: Math.round((lenCm + 2 * IN) / IN), group, flex, flexMin, flexMax, notes, chinHeightIn: Math.round(chin / IN) };
}

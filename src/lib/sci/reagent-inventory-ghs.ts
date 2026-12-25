// Reagent inventory: the nine GHS hazard pictograms (own simple drawings, with the names used in the UN GHS),
// CAS number check digits, and general storage hints worked out from the pictograms a person ticked.
// The hints are general guidance, not a hazard database: the safety data sheet of each product decides.
// Plain TypeScript, no DOM.

export type Shape = { d: string; fill?: boolean; w?: number };
export type Pictogram = { code: string; name: string; short: string; shapes: Shape[] };
const f = (d: string): Shape => ({ d, fill: true });
const s = (d: string, w = 1.6): Shape => ({ d, fill: false, w });
/** Symbols drawn in a 24 x 24 box (y down), black on white, to sit inside a red-bordered diamond. Fibub's own simple drawings. */
export const PICTOGRAMS: Pictogram[] = [
  { code: 'GHS01', name: 'Exploding bomb', short: 'Explosive', shapes: [f('M4.5 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z'), f('M13 9.2 17 5.2 18.2 6.4 14.2 10.4Z'), f('M19.5 2.5l.9 2h2l-1.6 1.4.6 2.3-1.9-1.3-1.9 1.3.6-2.3-1.6-1.4h2Z')] },
  { code: 'GHS02', name: 'Flame', short: 'Flammable', shapes: [f('M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10Z')] },
  { code: 'GHS03', name: 'Flame over circle', short: 'Oxidiser', shapes: [s('M12 14.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9Z'), f('M12 2c.8 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.5.8-2.3 1.5-3 0 1.5.8 2.2 1.5 2.2 0-3-.8-4.5 1-7.2Z')] },
  { code: 'GHS04', name: 'Gas cylinder', short: 'Gas under pressure', shapes: [f('M8.5 9a3.5 3.5 0 0 1 7 0v11.5h-7Z'), f('M10.8 3.5h2.4V7h-2.4Z')] },
  { code: 'GHS05', name: 'Corrosion', short: 'Corrosive', shapes: [f('M7.5 3l1.8 3.6a1.8 1.8 0 1 1-3.6 0Z'), f('M16.5 3l1.8 3.6a1.8 1.8 0 1 1-3.6 0Z'), f('M3 15.5h18v3H3Z'), f('M4 12.5h7v3H4Z')] },
  { code: 'GHS06', name: 'Skull and crossbones', short: 'Acutely toxic', shapes: [s('M12 3.5a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z'), f('M9.6 7.2a1.1 1.1 0 1 0 0 2.2a1.1 1.1 0 1 0 0-2.2Z'), f('M14.4 7.2a1.1 1.1 0 1 0 0 2.2a1.1 1.1 0 1 0 0-2.2Z'), s('M5 21 19 14 M5 14 19 21', 1.8)] },
  { code: 'GHS07', name: 'Exclamation mark', short: 'Irritant or harmful', shapes: [f('M10.6 3h2.8l-.7 11h-1.4Z'), f('M12 16.4a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6Z')] },
  { code: 'GHS08', name: 'Health hazard', short: 'Serious health hazard', shapes: [f('M12 3a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6Z'), f('M6.5 21 8 10.5Q12 8.5 16 10.5L17.5 21Z')] },
  { code: 'GHS09', name: 'Environment', short: 'Hazardous to the aquatic environment', shapes: [s('M6 21V9 M6 15l-3-3 M6 12.5l3.5-3.5'), f('M11 18.5c2-3 6.5-3 9 0-2.500 3-7 3-9 0Z'), f('M19.5 18.5 22.5 16v5Z')] },
];
export const pictogram = (code: string) => PICTOGRAMS.find((p) => p.code === code);

/** Pictogram codes found in a spreadsheet cell: "GHS02, GHS07", "02;07" or names such as "flame, skull". */
export function parseGhs(cell: string): string[] {
  const t = (cell ?? '').toLowerCase();
  const out = new Set<string>();
  for (const m of t.matchAll(/ghs\s*0?([1-9])/g)) out.add(`GHS0${m[1]}`);
  if (!out.size) for (const m of t.matchAll(/(?<![\d.])0([1-9])(?![\d.])/g)) out.add(`GHS0${m[1]}`);
  for (const p of PICTOGRAMS) if (t.includes(p.name.toLowerCase()) || t.includes(p.short.toLowerCase())) out.add(p.code);
  return PICTOGRAMS.map((p) => p.code).filter((c) => out.has(c));
}
export const ghsText = (codes: string[]) => codes.map((c) => pictogram(c)?.short ?? c).join('; ');

// ---------- CAS numbers ----------
export type CasCheck = { kind: 'none' | 'not-cas' | 'ok' | 'bad'; expected?: number };
/** A CAS Registry Number is 2 to 7 digits, 2 digits, then a check digit: the other digits counted from the right times 1, 2, 3 ... added, last digit of the total. */
export function casCheck(text: string): CasCheck {
  const t = (text ?? '').trim();
  if (!t) return { kind: 'none' };
  const m = /^(\d{2,7})-(\d{2})-(\d)$/.exec(t);
  if (!m) return { kind: 'not-cas' };
  const digits = (m[1] + m[2]).split('').reverse();
  const sum = digits.reduce((a, d, i) => a + Number(d) * (i + 1), 0);
  const expected = sum % 10;
  return expected === Number(m[3]) ? { kind: 'ok' } : { kind: 'bad', expected };
}
export function casMessage(text: string): string {
  const c = casCheck(text);
  if (c.kind === 'ok') return 'CAS number: the check digit is correct.';
  if (c.kind === 'bad') return `Looks like a CAS number but the check digit does not match (it should end in ${c.expected}). Check for a typing error.`;
  return '';
}

// ---------- storage hints ----------
export const HINT_SOURCE = 'General guidance only, in the spirit of "Prudent Practices in the Laboratory" (National Research Council, 2011) and the UN GHS (the "Purple Book") for the pictograms. Your safety data sheet (sections 7 and 10) and your institution\'s rules come first.';
const HINTS: Record<string, string> = {
  GHS01: 'Explosive: keep apart from everything else, in small amounts, and ask your safety officer how it must be stored.',
  GHS02: 'Flammable: keep in a flammables cabinet or a rated fridge, away from heat, sparks and oxidisers.',
  GHS03: 'Oxidiser: keep away from flammables, solvents and other fuels, in its own tray or cabinet.',
  GHS04: 'Gas under pressure: keep cylinders upright and chained or strapped, with the cap on, away from heat.',
  GHS05: 'Corrosive: store low down in a tray that can hold a spill; keep acids and bases apart from each other.',
  GHS06: 'Acutely toxic: keep in a labelled, lockable place, with a record of who takes it.',
  GHS07: 'Irritant or harmful: store tidily and labelled; avoid shelves above eye height.',
  GHS08: 'Serious health hazard (for example carcinogen or reproductive toxin): use a labelled place and read the safety data sheet before use.',
  GHS09: 'Hazardous to the aquatic environment: never pour it down the sink; collect it as chemical waste.',
};
export type HintItem = { name: string; location: string; ghs: string[] };
export function hintsFor(codes: string[]): string[] { return codes.filter((c) => HINTS[c]).map((c) => HINTS[c]); }
/** Items sharing a location that general guidance says to keep apart: oxidiser with flammable, and explosive with anything else. */
export function clashes(items: HintItem[]): string[] {
  const out: string[] = [];
  const byLoc = new Map<string, HintItem[]>();
  for (const i of items) { const k = i.location.trim().toLowerCase(); if (!k || !i.ghs.length) continue; (byLoc.get(k) ?? byLoc.set(k, []).get(k)!).push(i); }
  for (const list of byLoc.values()) {
    const loc = list[0].location.trim();
    for (const a of list) {
      for (const b of list) {
        if (a === b) continue;
        if (a.ghs.includes('GHS03') && b.ghs.includes('GHS02') && !a.ghs.includes('GHS02')) out.push(`${a.name} (oxidiser) and ${b.name} (flammable) are both listed at "${loc}". Keep oxidisers away from flammables.`);
        if (a.ghs.includes('GHS01') && !b.ghs.includes('GHS01')) out.push(`${a.name} (explosive) and ${b.name} are both listed at "${loc}". Explosives should be kept apart from other chemicals.`);
      }
    }
  }
  return [...new Set(out)];
}

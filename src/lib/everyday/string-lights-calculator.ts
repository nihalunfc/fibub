// How many lights and strands a display needs, the safe run length and the season cost. Plain TypeScript, no DOM.
export type Place = 'tree' | 'roofline' | 'railing' | 'bushes';
export type Kind = 'led-mini' | 'inc-mini' | 'led-c9' | 'inc-c9';
// Typical values, all editable on the page: watts per light, lights per strand, end-to-end limit printed on most packs.
export const KINDS: Record<Kind, { name: string; wattsPerLight: number; perStrand: number; maxStrands: number }> = {
  'led-mini': { name: 'LED mini lights', wattsPerLight: 0.05, perStrand: 100, maxStrands: 43 },
  'inc-mini': { name: 'Incandescent mini lights', wattsPerLight: 0.4, perStrand: 100, maxStrands: 3 },
  'led-c9': { name: 'LED C9 bulbs', wattsPerLight: 0.5, perStrand: 25, maxStrands: 25 },
  'inc-c9': { name: 'Incandescent C9 bulbs', wattsPerLight: 7, perStrand: 25, maxStrands: 3 },
};
export const PLACES: Record<Place, { name: string; unit: string; help: string }> = {
  tree: { name: 'Tree (by height)', unit: 'ft tall', help: 'Rule of thumb: 100 lights for every foot of tree height for a full look, 50 for a light look.' },
  roofline: { name: 'Roofline or edge', unit: 'ft of edge', help: 'One bulb every spacing-inches along the edge, in a straight line.' },
  railing: { name: 'Railing or fence', unit: 'ft of rail', help: 'Straight is one bulb per spacing; wrapped around the rail uses about 3 times as many.' },
  bushes: { name: 'Bushes', unit: 'bushes', help: 'About 100 lights for a small bush (about 3 ft across), 200 for a big one.' },
};
export type In = { place: Place; amount: number; kind: Kind; density: number; spacingIn: number; wrapped: boolean; perStrand: number; wattsPerLight: number; maxStrands: number; volts: number; hoursPerNight: number; nights: number; rate: number };
export type Out = { ok: true; lights: number; strands: number; watts: number; amps: number; runs: number; runStrands: number; kwhSeason: number; costSeason: number; circuitPct: number; warn: string[] } | { ok: false; msg: string };

export function lightsFor(place: Place, amount: number, density: number, spacingIn: number, wrapped: boolean): number {
  if (place === 'tree') return amount * density;
  if (place === 'bushes') return amount * density;
  const per = 12 / spacingIn; // bulbs per foot
  return amount * per * (place === 'railing' && wrapped ? 3 : 1);
}

export function plan(i: In): Out {
  const bad = (m: string): Out => ({ ok: false, msg: m });
  if (!(i.amount > 0) || !Number.isFinite(i.amount)) return bad(`Type how many ${PLACES[i.place].unit} (a number more than 0).`);
  if (i.place === 'tree' || i.place === 'bushes') { if (!(i.density > 0)) return bad('Lights per ' + (i.place === 'tree' ? 'foot of height' : 'bush') + ' must be more than 0.'); }
  else if (!(i.spacingIn > 0)) return bad('Bulb spacing must be more than 0 inches.');
  if (!(i.perStrand >= 1) || !(i.wattsPerLight > 0) || !(i.maxStrands >= 1)) return bad('Lights per strand, watts per light and the end-to-end limit must be more than 0.');
  if (!(i.volts > 0)) return bad('Pick the supply voltage.');
  if (!(i.hoursPerNight >= 0) || !(i.nights >= 0) || !(i.rate >= 0)) return bad('Hours, nights and price must be 0 or more.');
  const lights = Math.ceil(lightsFor(i.place, i.amount, i.density, i.spacingIn, i.wrapped));
  const strands = Math.ceil(lights / i.perStrand);
  const watts = lights * i.wattsPerLight;
  const amps = watts / i.volts;
  const runs = Math.ceil(strands / i.maxStrands); // separate plug-in runs needed
  const runStrands = Math.ceil(strands / runs);
  const kwhSeason = (watts / 1000) * i.hoursPerNight * i.nights;
  const costSeason = kwhSeason * i.rate;
  const circuitPct = (amps / 15) * 100; // share of a 15 A circuit
  const warn: string[] = [];
  if (runs > 1) warn.push(`Do not join more than ${i.maxStrands} strands end to end: use ${runs} separate plugs or extension cords, about ${runStrands} strands on each.`);
  if (amps > 12) warn.push('Together this is more than 80 percent of a 15 A circuit. Spread it over more than one circuit.');
  return { ok: true, lights, strands, watts, amps, runs, runStrands, kwhSeason, costSeason, circuitPct, warn };
}

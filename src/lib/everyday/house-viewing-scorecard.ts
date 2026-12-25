// Pure maths for the house viewing scorecard (#T2372). No DOM.
export const CRITERIA = [['location', 'Location and commute'], ['condition', 'Condition and repairs'], ['layout', 'Layout and space'], ['light', 'Light and noise'], ['kitchen', 'Kitchen and bathrooms'], ['storage', 'Storage and parking'], ['outside', 'Outdoor space'], ['cost', 'Running costs']] as const;
export type Home = { name: string; price: number; size: number; scores: Record<string, number> };
export type Scored = Home & { score: number | null; missing: number; perSize: number | null; worst: string[] };
/** Weighted average of the 1 to 5 scores, as a percentage of the most possible. Blank scores are left out, never counted as 0. */
export function scoreHomes(homes: Home[], weights: Record<string, number>): Scored[] {
  return homes.map((h) => {
    let sum = 0, w = 0, missing = 0;
    for (const [k] of CRITERIA) {
      const wt = weights[k] ?? 0, s = h.scores[k];
      if (!(wt > 0)) continue;
      if (!(s >= 1 && s <= 5)) { missing++; continue; }
      sum += wt * s; w += wt;
    }
    return { ...h, score: w ? (sum / w / 5) * 100 : null, missing, perSize: h.price > 0 && h.size > 0 ? h.price / h.size : null, worst: CRITERIA.filter(([k]) => (weights[k] ?? 0) > 0 && h.scores[k] >= 1 && h.scores[k] <= 2).map(([, n]) => n) };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}
export const CHECKS: [string, string[]][] = [
  ['Outside', ['Roof line, gutters and downpipes', 'Cracks wider than a coin edge in walls', 'Damp marks or soil banked against the wall', 'Street noise, parking and what is next door']],
  ['Inside', ['Run every tap and check pressure and hot water', 'Flush toilets, look under sinks for leaks', 'Damp smell, mould in corners and behind furniture', 'Open and close windows and doors', 'Phone signal in each room', 'Enough sockets where you need them']],
  ['Ask', ['Age of the roof, boiler or furnace, windows and wiring', 'Typical monthly heating, power and water bills', 'Why they are leaving and how long it has been listed', 'Fees: condo, strata, service charge or ground rent', 'What stays: appliances, curtains, shed', 'Any work done without a permit or certificate']],
];

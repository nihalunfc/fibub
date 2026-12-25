// Lawn seed and fertiliser maths (plain TypeScript, no DOM).
export const LB_1000_TO_KG_100M2 = 0.4882428; // 1 lb per 1000 sq ft = 0.4882 kg per 100 m2
export const SQFT_PER_M2 = 10.7639;
// Seed rates in lb per 1000 sq ft: [new low, new high, overseed low, overseed high].
// Typical university extension ranges, rounded; the seed bag label always comes first.
export const GRASSES: { id: string; name: string; r: [number, number, number, number] }[] = [
  { id: 'kbg', name: 'Kentucky bluegrass', r: [2, 3, 1, 2] },
  { id: 'tall-fescue', name: 'Tall fescue', r: [6, 8, 4, 6] },
  { id: 'ryegrass', name: 'Perennial ryegrass', r: [6, 8, 3, 5] },
  { id: 'fine-fescue', name: 'Fine fescue', r: [4, 5, 2, 3] },
  { id: 'bermuda', name: 'Bermudagrass (hulled seed)', r: [1, 2, 0.5, 1.5] },
  { id: 'zoysia', name: 'Zoysiagrass (seed)', r: [1, 2, 0.5, 1.5] },
];
export const mid = (a: number, b: number) => (a + b) / 2;
export const seedNeeded = (areaSqFt: number, ratePer1000: number) => (areaSqFt / 1000) * ratePer1000;
/** Product (same unit as targetN) to apply so that the nitrogen share equals the target. */
export const productFor = (areaIn1000s: number, targetNPer1000: number, nPercent: number) => (areaIn1000s * targetNPer1000) / (nPercent / 100);
export const bags = (amount: number, bagSize: number) => Math.ceil(amount / bagSize - 1e-9);

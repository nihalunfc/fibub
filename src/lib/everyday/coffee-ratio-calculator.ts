// Coffee brewing ratios. Plain TypeScript, no DOM. 1 ml of water is taken as 1 g.
export type Method = { id: string; name: string; ratio: number; low: number; high: number; time: string; temp: string; note: string };
export const SCA_G_PER_L = 55; // SCA Golden Cup: 55 g of coffee per litre of water, i.e. 1:18.2 (range 1:16.7 to 1:20 for +-10%)
export const SCA_RATIO = 1000 / SCA_G_PER_L;
export const TBSP_G = 5; // a level tablespoon of ground coffee is roughly 5 g
export const METHODS: Method[] = [
  { id: 'pour', name: 'Pour-over (V60, Chemex)', ratio: 16, low: 15, high: 17, time: '2:30 to 3:30 in total, bloom 30 to 45 s with twice the coffee weight in water', temp: '92 to 96 °C', note: 'Medium-fine grind.' },
  { id: 'french', name: 'French press', ratio: 15, low: 12, high: 17, time: '4 minutes steep, then press slowly', temp: '93 to 96 °C', note: 'Coarse grind.' },
  { id: 'aero', name: 'AeroPress', ratio: 14, low: 10, high: 17, time: '1:30 to 2:00 including a 10 s stir and a 30 s press', temp: '85 to 94 °C', note: 'Medium-fine grind. Many recipes make a strong cup and top it up with hot water.' },
  { id: 'espresso', name: 'Espresso', ratio: 2, low: 1.5, high: 3, time: '25 to 35 seconds for the shot', temp: '90 to 96 °C at the machine', note: 'Ratio is coffee to liquid out (yield), not water in. Very fine grind.' },
  { id: 'cold', name: 'Cold brew (concentrate)', ratio: 8, low: 4, high: 10, time: '12 to 18 hours in the fridge or at room temperature', temp: 'Cold or room-temperature water', note: 'Coarse grind. Dilute the concentrate with water or milk, often 1:1, before drinking.' },
  { id: 'moka', name: 'Moka pot', ratio: 10, low: 7, high: 12, time: '4 to 6 minutes on a low to medium heat', temp: 'Start with hot water, fill to just under the valve', note: 'Fine to medium-fine grind, filling the basket level without pressing.' },
];
export type Mode = 'coffee' | 'water' | 'cups';
export type In = { method: string; ratio: number; mode: Mode; value: number; cupMl: number };
export type Out = { coffee: number; water: number; cups: number; tbsp: number; perL: number; strength: string };

export function strength(ratio: number, espresso = false): string {
  if (espresso) return ratio < 1.8 ? 'a short, very concentrated ristretto-style shot' : ratio <= 2.5 ? 'a classic espresso' : 'a longer, lighter shot (lungo-style)';
  const perL = 1000 / ratio;
  const dev = perL / SCA_G_PER_L - 1;
  if (dev > 0.1) return `stronger than the SCA Golden Cup (${Math.round(perL)} g per litre against 55)`;
  if (dev < -0.1) return `lighter than the SCA Golden Cup (${Math.round(perL)} g per litre against 55)`;
  return `within 10% of the SCA Golden Cup (${Math.round(perL)} g per litre against 55)`;
}

export function check(i: In): string | null {
  if (!Number.isFinite(i.ratio) || i.ratio <= 0) return 'Type a ratio above 0, for example 16 for 1:16.';
  if (i.ratio > 100) return 'A ratio above 1:100 is just water. Try a number between 1 and 30.';
  if (!Number.isFinite(i.value) || i.value <= 0) return i.mode === 'cups' ? 'Type the number of cups (more than 0).' : 'Type an amount more than 0.';
  if (i.mode === 'cups' && (!Number.isFinite(i.cupMl) || i.cupMl <= 0)) return 'Type the size of one cup in millilitres (more than 0).';
  if (i.mode === 'cups' && i.value > 200) return 'That is a lot of cups: try 200 or fewer.';
  if (i.mode !== 'cups' && i.value > 100000) return 'That is a very large amount. Try a smaller number.';
  return null;
}

export function calc(i: In): Out {
  let coffee: number, water: number;
  if (i.mode === 'coffee') { coffee = i.value; water = coffee * i.ratio; }
  else if (i.mode === 'water') { water = i.value; coffee = water / i.ratio; }
  else { water = i.value * i.cupMl; coffee = water / i.ratio; }
  return { coffee, water, cups: i.cupMl > 0 ? water / i.cupMl : 0, tbsp: coffee / TBSP_G, perL: 1000 / i.ratio, strength: strength(i.ratio, i.method === 'espresso') };
}

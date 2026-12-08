// Coin flip logic. rng() returns a number in [0, 1); below 0.5 is heads.
export type Side = 'H' | 'T';
export const flip = (rng: () => number): Side => (rng() < 0.5 ? 'H' : 'T');
export const flipMany = (n: number, rng: () => number): Side[] => {
  const out: Side[] = [];
  const k = Math.max(0, Math.min(1000, Math.floor(n) || 0));
  for (let i = 0; i < k; i++) out.push(flip(rng));
  return out;
};
export const tally = (flips: Side[]) => {
  let heads = 0;
  for (const f of flips) if (f === 'H') heads++;
  return { heads, tails: flips.length - heads, total: flips.length };
};
// Longest run of the same side in a sequence; returns side and length.
export const longestStreak = (flips: Side[]) => {
  let best = 0, bestSide: Side | null = null, run = 0, prev: Side | null = null;
  for (const f of flips) {
    run = f === prev ? run + 1 : 1;
    prev = f;
    if (run > best) { best = run; bestSide = f; }
  }
  return { length: best, side: bestSide };
};
// Current run at the end of the sequence.
export const currentStreak = (flips: Side[]) => {
  if (!flips.length) return { length: 0, side: null as Side | null };
  const last = flips[flips.length - 1];
  let n = 0;
  for (let i = flips.length - 1; i >= 0 && flips[i] === last; i--) n++;
  return { length: n, side: last as Side | null };
};
export const lastN = <T>(arr: T[], n: number): T[] => arr.slice(Math.max(0, arr.length - n));
// A float in [0, 1) from crypto.getRandomValues (32 bits).
export const cryptoRng = (): number => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
};

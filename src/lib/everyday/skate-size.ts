// Pure maths for the Skate size tool (#T1924). No DOM. Brands differ; the answer is a place to start fitting.
// Hockey: skate about 1 to 1.5 sizes smaller than the shoe (Hockey Monkey skate guide). Figure: about 1.5 down (Inline Warehouse).
export type Scale = 'men' | 'women' | 'uk' | 'little' | 'big';
export type Kind = 'hockey' | 'figure';
export const SCALES: { id: Scale; name: string; min: number; max: number }[] = [
  { id: 'men', name: "US men's", min: 3, max: 16 },
  { id: 'women', name: "US women's", min: 4, max: 17 },
  { id: 'uk', name: 'UK', min: 2, max: 15 },
  { id: 'little', name: 'US kids, little (4 to 13)', min: 4, max: 13 },
  { id: 'big', name: 'US kids, big (1 to 7)', min: 1, max: 7 },
];
/** Kids scales run on, so little 13 is followed by big 1; this puts both on one line. */
export const kidIndex = (scale: 'little' | 'big', n: number) => (scale === 'little' ? n : n + 13);
export const fromKidIndex = (i: number): { scale: 'little' | 'big'; n: number } => (i <= 13 ? { scale: 'little', n: i } : { scale: 'big', n: i - 13 });
const half = (n: number) => Math.round(n * 2) / 2;
export const fmtSize = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
export type SkateResult = {
  ok: boolean; message: string; kids: boolean; scaleName: string;
  hockey: { lo: number; hi: number }; figure: { lo: number; hi: number }; // kids: positions on the joined kids line (see kidIndex)
  shoeUsMen: number; notes: string[]; label: (n: number) => string;
};
/** Convert a shoe size on the given scale to the number a skate chart uses on that scale (US men's for adults, the kids scale for kids). */
export function skateSize(shoe: number, scale: Scale): SkateResult {
  const meta = SCALES.find((s) => s.id === scale)!;
  const bad = (message: string): SkateResult => ({ ok: false, message, kids: false, scaleName: meta.name, hockey: { lo: 0, hi: 0 }, figure: { lo: 0, hi: 0 }, shoeUsMen: 0, notes: [], label: String });
  if (!(shoe > 0)) return bad('Type your shoe size.');
  if (shoe < meta.min || shoe > meta.max) return bad(`${meta.name} sizes on this tool run from ${meta.min} to ${meta.max}. Check the size and the scale.`);
  const s = half(shoe);
  const notes: string[] = [];
  if (scale === 'little' || scale === 'big') {
    const i = kidIndex(scale, s);
    const lab = (idx: number) => { const x = fromKidIndex(idx); return fmtSize(x.n) + (x.scale === 'little' ? ' (little kids)' : ' (big kids)'); };
    notes.push("Kids' feet grow fast. You may go up half a size for growing room, no more, or the foot slides and blisters.");
    notes.push('Leave no more than about a quarter inch (6 mm) of space behind the heel.');
    return { ok: true, message: '', kids: true, scaleName: meta.name, hockey: { lo: i - 1.5, hi: i - 1 }, figure: { lo: i - 1.5, hi: i - 1.5 }, shoeUsMen: 0, notes, label: lab };
  }
  const men = scale === 'men' ? s : scale === 'women' ? s - 1.5 : s + 1; // US women's 8 = men's 6.5; UK 10 = US men's 11
  const toScale = (m: number) => (scale === 'men' ? m : scale === 'women' ? m + 1.5 : m - 1);
  notes.push('Skate sizes run smaller than shoes, so do not buy your shoe size. Toes should just brush the front when you stand straight, and curl back a little when you bend your knees.');
  if (scale === 'women') notes.push("Skates are sold in men's-style sizes by most hockey makers; women's figure skates often use a women's scale. Check the maker's chart.");
  return {
    ok: true, message: '', kids: false, scaleName: meta.name, shoeUsMen: men,
    hockey: { lo: toScale(men - 1.5), hi: toScale(men - 1) }, figure: { lo: toScale(men - 1.5), hi: toScale(men - 1.5) },
    notes, label: fmtSize,
  };
}
/** Foot length / width ratio and the skate shape it points to (Hockey Monkey: under 2.5 traditional, 2.5 to 3.0 contoured, over 3.0 tapered). */
export function widthShape(lengthMm: number, widthMm: number): { ratio: number; shape: string; text: string } | null {
  if (!(lengthMm > 0) || !(widthMm > 0) || widthMm >= lengthMm) return null;
  const ratio = Math.round((lengthMm / widthMm) * 100) / 100;
  if (ratio < 2.5) return { ratio, shape: 'Wide', text: 'a wide forefoot and deep heel (a "traditional" or comfort-fit skate)' };
  if (ratio <= 3.0) return { ratio, shape: 'Medium', text: 'a medium width (a "contoured" or standard-fit skate)' };
  return { ratio, shape: 'Narrow', text: 'a narrow forefoot and shallow heel (a "tapered" or narrow-fit skate)' };
}

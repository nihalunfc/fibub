// Firewood: stack volume, cords, price and heat. No DOM.
export const FT3_PER_CORD = 128; // 4 ft x 4 ft x 8 ft stacked
export const M3_PER_CORD = FT3_PER_CORD * 0.028316846592; // 3.6246 stacked cubic metres (stere)
export const FT = 3.280839895;
export const M3_FT3 = 35.3146667;
export const KWH_PER_MBTU = 293.071;
// Million BTU per full cord of air-dried wood (about 20% moisture), rounded from widely published extension tables; sources differ by about 10%.
export const SPECIES: { id: string; name: string; mbtu: number }[] = [
  { id: 'white-oak', name: 'White oak', mbtu: 29.1 },
  { id: 'hickory', name: 'Hickory (shagbark)', mbtu: 27.7 },
  { id: 'beech', name: 'Beech', mbtu: 27.5 },
  { id: 'sugar-maple', name: 'Sugar maple', mbtu: 25.5 },
  { id: 'red-oak', name: 'Red oak', mbtu: 24.6 },
  { id: 'red-maple', name: 'Red maple', mbtu: 24.0 },
  { id: 'ash', name: 'White ash', mbtu: 23.6 },
  { id: 'yellow-birch', name: 'Yellow birch', mbtu: 20.8 },
  { id: 'cherry', name: 'Black cherry', mbtu: 20.4 },
  { id: 'douglas-fir', name: 'Douglas fir', mbtu: 19.5 },
  { id: 'white-pine', name: 'White pine', mbtu: 14.3 },
];
export const species = (id: string) => SPECIES.find((s) => s.id === id)!;
/** Stack volume in cubic feet from ft. */
export const stackFt3 = (l: number, h: number, d: number) => l * h * d;
export const cords = (ft3: number) => ft3 / FT3_PER_CORD;
/** A face cord is 4 ft x 8 ft of face, any depth; the usual depth is one 16 inch log. */
export const faceCords = (ft3: number, depthFt: number) => ft3 / (32 * depthFt);
export const stere = (ft3: number) => ft3 / M3_FT3;
export type PriceUnit = 'cord' | 'face' | 'stere';
/** Price of a full cord from a price per full cord, per face cord (of `depthFt`) or per stacked cubic metre. */
export function pricePerCord(price: number, unit: PriceUnit, depthFt = 16 / 12): number {
  if (unit === 'cord') return price;
  if (unit === 'face') return price * (FT3_PER_CORD / (32 * depthFt));
  return price * M3_PER_CORD;
}
export const deliveredMbtu = (mbtuPerCord: number, eff: number) => mbtuPerCord * eff;
/** Cords needed for a winter of heat (million BTU) from a stove of efficiency eff (0..1). */
export const cordsPerWinter = (needMbtu: number, mbtuPerCord: number, eff: number) => needMbtu / (mbtuPerCord * eff);
export const costPerMbtu = (cordPrice: number, mbtuPerCord: number, eff: number) => cordPrice / (mbtuPerCord * eff);

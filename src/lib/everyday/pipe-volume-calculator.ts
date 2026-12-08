// Water volume and weight in a pipe run. Plain TypeScript, no DOM. #T2045
// Volume = pi/4 x inside diameter^2 x length. Inside diameters (inches) are typical published values
// (ASTM B88 copper wall tables, ASTM F876 PEX, ASME B36.10 / ASTM D1785 schedule 40 and 80); makers vary a little.
export const IN_MM = 25.4, FT_M = 0.3048, GAL_L = 3.785411784, WATER_KG_L = 0.998;
export type Mat = { id: string; name: string; id_in: Record<string, number> };
const S = (a: [string, number][]) => Object.fromEntries(a);
export const SIZES = ['1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/2', '3', '4'];
export const MATERIALS: Mat[] = [
  { id: 'copper-l', name: 'Copper, type L', id_in: S([['1/2', 0.545], ['3/4', 0.785], ['1', 1.025], ['1-1/4', 1.265], ['1-1/2', 1.505], ['2', 1.985], ['3', 2.945], ['4', 3.905]]) },
  { id: 'copper-m', name: 'Copper, type M', id_in: S([['1/2', 0.569], ['3/4', 0.811], ['1', 1.055], ['1-1/4', 1.291], ['1-1/2', 1.527], ['2', 2.009], ['3', 2.981], ['4', 3.935]]) },
  { id: 'pex', name: 'PEX tubing', id_in: S([['1/2', 0.475], ['3/4', 0.671], ['1', 0.862], ['1-1/4', 1.054], ['1-1/2', 1.243], ['2', 1.629]]) },
  { id: 'pvc40', name: 'PVC, schedule 40', id_in: S([['1/2', 0.622], ['3/4', 0.824], ['1', 1.049], ['1-1/4', 1.38], ['1-1/2', 1.61], ['2', 2.067], ['2-1/2', 2.469], ['3', 3.068], ['4', 4.026]]) },
  { id: 'pvc80', name: 'PVC, schedule 80', id_in: S([['1/2', 0.546], ['3/4', 0.742], ['1', 0.957], ['1-1/4', 1.278], ['1-1/2', 1.5], ['2', 1.939], ['2-1/2', 2.323], ['3', 2.9], ['4', 3.826]]) },
  { id: 'steel40', name: 'Steel, schedule 40', id_in: S([['1/2', 0.622], ['3/4', 0.824], ['1', 1.049], ['1-1/4', 1.38], ['1-1/2', 1.61], ['2', 2.067], ['2-1/2', 2.469], ['3', 3.068], ['4', 4.026]]) },
];
export const sizesOf = (matId: string) => Object.keys(MATERIALS.find((m) => m.id === matId)?.id_in ?? {});
export const insideDia = (matId: string, size: string) => MATERIALS.find((m) => m.id === matId)?.id_in[size] ?? NaN;
/** Litres per metre of pipe with inside diameter in inches. */
export const litresPerMetre = (idIn: number) => (Math.PI / 4) * Math.pow((idIn * IN_MM) / 1000, 2) * 1000;
export const galPerFoot = (idIn: number) => (litresPerMetre(idIn) * FT_M) / GAL_L;
export interface PipeOut { lPerM: number; litres: number; gal: number; kg: number; lb: number }
export function pipe(idIn: number, lengthM: number, runs = 1): PipeOut {
  const lPerM = litresPerMetre(idIn), litres = lPerM * lengthM * runs, gal = litres / GAL_L, kg = litres * WATER_KG_L;
  return { lPerM, litres, gal, kg, lb: kg * 2.2046226218 };
}
/** Seconds for the pipe's water to flow out at a steady flow in litres per minute. */
export const flushSeconds = (litres: number, lpm: number) => (lpm > 0 ? (litres / lpm) * 60 : NaN);

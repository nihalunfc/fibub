// Watts, lumens and lamp running cost. No DOM.
// Efficacy (lumens per watt): rounded typical figures; incandescent follows the common packaging brightness table.
export type LampType = 'incandescent' | 'halogen' | 'cfl' | 'led';
export const TYPES: { id: LampType; name: string; lmw: number }[] = [
  { id: 'incandescent', name: 'Incandescent', lmw: 13.3 },
  { id: 'halogen', name: 'Halogen', lmw: 17 },
  { id: 'cfl', name: 'CFL', lmw: 60 },
  { id: 'led', name: 'LED', lmw: 90 },
];
// Brightness table printed on US/Canadian packs: incandescent watts -> lumens.
export const INCAN: [number, number][] = [[25, 250], [40, 450], [60, 800], [75, 1100], [100, 1600], [150, 2600]];
export const efficacy = (t: LampType) => TYPES.find((x) => x.id === t)!.lmw;
function interp(pts: [number, number][], x: number, from: 0 | 1): number {
  const to = from === 0 ? 1 : 0;
  const first = pts[0], last = pts[pts.length - 1];
  if (x <= first[from]) return (x / first[from]) * first[to];
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][from]) { const a = pts[i - 1], b = pts[i]; return a[to] + ((x - a[from]) / (b[from] - a[from])) * (b[to] - a[to]); }
  }
  return (x / last[from]) * last[to];
}
export const lumensFromWatts = (t: LampType, w: number) => (t === 'incandescent' ? interp(INCAN, w, 0) : w * efficacy(t));
export const wattsForLumens = (t: LampType, lm: number) => (t === 'incandescent' ? interp(INCAN, lm, 1) : lm / efficacy(t));
// Typical light levels in lux (lumens per square metre of floor), rounded from common lighting guides.
export const ROOMS: { id: string; name: string; lux: number }[] = [
  { id: 'hall', name: 'Hallway or stairs', lux: 100 },
  { id: 'bed', name: 'Bedroom', lux: 150 },
  { id: 'living', name: 'Living room', lux: 200 },
  { id: 'garage', name: 'Garage or utility', lux: 200 },
  { id: 'bath', name: 'Bathroom', lux: 300 },
  { id: 'kitchen', name: 'Kitchen', lux: 400 },
  { id: 'office', name: 'Home office or workbench', lux: 500 },
];
export const SQFT = 10.7639;
export const roomLumens = (areaM2: number, lux: number) => areaM2 * lux;
export const kwhPerYear = (w: number, hoursPerDay: number) => (w * hoursPerDay * 365) / 1000;
export const yearlyCost = (w: number, hoursPerDay: number, price: number) => kwhPerYear(w, hoursPerDay) * price;

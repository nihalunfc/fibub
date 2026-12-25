// Grout, caulk and spray foam maths (plain TypeScript). Millimetres, litres and kilograms inside.
export const LB = 0.45359237, IN = 25.4, FT = 304.8, GAL_L = 3.785411784;
// Volume of grout per tile = joint width x joint depth x (tile length + tile width) / (tile length x tile width) per unit of area.
export function groutLitres(areaMm2: number, tl: number, tw: number, jw: number, jd: number) {
  const perMm2 = ((tl + tw) / (tl * tw)) * jw * jd; // mm3 of grout per mm2 of floor
  return (areaMm2 * perMm2) / 1e6; // litres (1 L = 1e6 mm3)
}
export function groutBags(litres: number, density: number, wastePct: number, bagKg: number) {
  const kg = litres * density * (1 + wastePct / 100);
  return { kg, bags: Math.ceil(kg / bagKg - 1e-9) };
}
export function caulk(lengthMm: number, wMm: number, dMm: number, cartridgeMl: number, wastePct: number) {
  const ml = (lengthMm * wMm * dMm) / 1000; // mm3 -> mL (1 mL = 1000 mm3)
  const withWaste = ml * (1 + wastePct / 100);
  return { ml, withWaste, cartridges: Math.ceil(withWaste / cartridgeMl - 1e-9), perCartridgeM: (cartridgeMl * 1000) / (wMm * dMm) / 1000 };
}
// One board foot = 1 sq ft of foam 1 inch thick (144 cubic inches).
export const boardFeet = (areaSqFt: number, thickIn: number) => areaSqFt * thickIn;

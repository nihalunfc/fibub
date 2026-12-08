// Quarter-mile estimates for #T2024. Plain TypeScript, no DOM. Estimates only.
// Fox (2001): ET = 6.269 x (weight/hp)^(1/3), trap = 230 x (hp/weight)^(1/3).
// Hale (1986): ET = 5.825 x (weight/hp)^(1/3), trap = 234 x (hp/weight)^(1/3).
// Weight is the car with driver, in lb; hp is peak engine hp (checked 2026-12-08, stealth316.com/2-calc-hp-et-mph.htm).
// 0-60 mph: fibub's own straight-line fit to typical road-car pairs, 0-60 = 0.83 x ET - 5.2 s (roughly +/- 0.5 s), not a published formula.
export type Method = 'fox' | 'hale';
export const K = { fox: { et: 6.269, mph: 230 }, hale: { et: 5.825, mph: 234 } } as const;
export const LB_PER_KG = 2.2046226;
export const etFrom = (lb: number, hp: number, m: Method) => K[m].et * Math.cbrt(lb / hp);
export const trapFrom = (lb: number, hp: number, m: Method) => K[m].mph * Math.cbrt(hp / lb);
export const zeroSixty = (et: number) => Math.max(1.5, 0.83 * et - 5.2);
export const hpFromEt = (lb: number, et: number, m: Method) => lb / Math.pow(et / K[m].et, 3);
export const hpFromTrap = (lb: number, mph: number, m: Method) => lb * Math.pow(mph / K[m].mph, 3);
export const KMH_PER_MPH = 1.609344;

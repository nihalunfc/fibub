// Horsepower, torque and rpm for #T2023. Plain TypeScript, no DOM.
// hp = torque (lb-ft) x rpm / 5252 (standard engineering relation; 5252 = 33,000 / 2pi rounded).
// 1 hp (mechanical) = 745.6999 W, 1 PS (metric) = 735.49875 W, 1 lb-ft = 1.3558179 Nm.
export const W_PER_HP = 745.6999, W_PER_PS = 735.49875, NM_PER_LBFT = 1.3558179;
export type PowerUnit = 'hp' | 'ps' | 'kw';
export type TorqueUnit = 'lbft' | 'nm';
export const toHp = (v: number, u: PowerUnit) => (u === 'hp' ? v : u === 'ps' ? (v * W_PER_PS) / W_PER_HP : (v * 1000) / W_PER_HP);
export const fromHp = (hp: number, u: PowerUnit) => (u === 'hp' ? hp : u === 'ps' ? (hp * W_PER_HP) / W_PER_PS : (hp * W_PER_HP) / 1000);
export const toLbFt = (v: number, u: TorqueUnit) => (u === 'lbft' ? v : v / NM_PER_LBFT);
export const hpFromTorque = (lbft: number, rpm: number) => (lbft * rpm) / 5252;
export const torqueFromHp = (hp: number, rpm: number) => (hp * 5252) / rpm;
export interface Conv { hp: number; ps: number; kw: number; lbft: number; nm: number; rpm: number; }
export function fromPower(v: number, u: PowerUnit, rpm: number): Conv {
  const hp = toHp(v, u), lbft = torqueFromHp(hp, rpm);
  return { hp, ps: fromHp(hp, 'ps'), kw: fromHp(hp, 'kw'), lbft, nm: lbft * NM_PER_LBFT, rpm };
}
export function fromTorque(v: number, u: TorqueUnit, rpm: number): Conv {
  const lbft = toLbFt(v, u), hp = hpFromTorque(lbft, rpm);
  return { hp, ps: fromHp(hp, 'ps'), kw: fromHp(hp, 'kw'), lbft, nm: lbft * NM_PER_LBFT, rpm };
}
// Drivetrain loss: wheel power = crank power x (1 - loss). Typical figures are rules of thumb, not measurements.
export const wheelFromCrank = (crank: number, lossPct: number) => crank * (1 - lossPct / 100);
export const crankFromWheel = (wheel: number, lossPct: number) => wheel / (1 - lossPct / 100);
export const LOSSES = [{ id: '12', name: 'Manual, rear-wheel drive (about 12%)', pct: 12 }, { id: '17', name: 'Automatic (about 17%)', pct: 17 }, { id: '22', name: 'All-wheel drive (about 22%)', pct: 22 }];

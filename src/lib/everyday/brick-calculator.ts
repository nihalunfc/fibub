// Brick and block wall maths (plain TypeScript). Millimetres and square metres inside.
export const BRICKS: { id: string; name: string; l: number; w: number; h: number; joint: number }[] = [
  { id: 'us', name: 'US modular brick (7-5/8 x 3-5/8 x 2-1/4 in)', l: 194, w: 92, h: 57, joint: 10 },
  { id: 'uk', name: 'UK standard brick (215 x 102.5 x 65 mm)', l: 215, w: 102.5, h: 65, joint: 10 },
  { id: 'in', name: 'Indian modular brick (190 x 90 x 90 mm)', l: 190, w: 90, h: 90, joint: 10 },
  { id: 'cmu', name: 'US concrete block, 8x8x16 (7-5/8 x 7-5/8 x 15-5/8 in)', l: 397, w: 194, h: 194, joint: 10 },
  { id: 'custom', name: 'My own size', l: 200, w: 100, h: 60, joint: 10 },
];
export const DRY_FACTOR = 1.27; // dry volume of cement + sand per volume of wet mortar
export const CEMENT_KG_M3 = 1440, SAND_KG_M3 = 1600, BAG_KG = 50;
export function brickWall(o: { area: number; l: number; w: number; h: number; joint: number; waste: number; skins: number; cementParts: number; sandParts: number }) {
  const unit = ((o.l + o.joint) * (o.h + o.joint)) / 1e6; // m2 of wall face per brick with its joints
  const exact = (o.area / unit) * o.skins;
  const count = Math.ceil(exact * (1 + o.waste / 100) - 1e-9);
  const wallM3 = o.area * (o.w * o.skins + o.joint * (o.skins - 1)) / 1000; // a double skin has a mortar joint (collar joint) between the skins
  const brickM3 = exact * (o.l * o.w * o.h) / 1e9;
  const mortar = Math.max(0, wallM3 - brickM3); // m3 of wet mortar in the joints
  const dry = mortar * DRY_FACTOR;
  const parts = o.cementParts + o.sandParts;
  const cementM3 = (dry * o.cementParts) / parts, sandM3 = (dry * o.sandParts) / parts;
  return { unit, exact, count, wallM3, mortar, dry, cementM3, sandM3, cementKg: cementM3 * CEMENT_KG_M3, sandKg: sandM3 * SAND_KG_M3, bags: Math.ceil((cementM3 * CEMENT_KG_M3) / BAG_KG - 1e-9) };
}

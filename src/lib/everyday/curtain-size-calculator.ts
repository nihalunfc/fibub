// Curtain sizing helpers. Plain TypeScript, no DOM. #T1791
// Everything is in inches; the page converts centimetres.
export const IN_CM = 2.54;
export const STYLES = [
  { id: 'eyelet', name: 'Eyelet or ring top', fullness: 1.5 },
  { id: 'pocket', name: 'Rod pocket', fullness: 2 },
  { id: 'pencil', name: 'Pencil or pinch pleat', fullness: 2.25 },
  { id: 'sheer', name: 'Sheer or voile', fullness: 2.5 },
  { id: 'wave', name: 'Wave fold', fullness: 2 },
] as const;
export const LENGTHS = [
  { id: 'sill', name: 'To the sill', note: 'ends 0.5 in above the sill' },
  { id: 'apron', name: 'Just below the sill (apron)', note: 'ends 4 in below the sill' },
  { id: 'floor', name: 'To the floor', note: 'ends 0.5 in above the floor' },
  { id: 'puddle', name: 'Puddle on the floor', note: 'extra length lies on the floor' },
] as const;
export type Len = (typeof LENGTHS)[number]['id'];
/** Rod width: the window plus the rod beyond each side so the curtain can stack clear of the glass. */
export const rodWidth = (windowW: number, extend: number) => windowW + 2 * extend;
/** Flat fabric width the curtains need across the rod (before side hems). */
export const flatWidth = (rodW: number, fullness: number) => rodW * fullness;
/** Ready-made panels: how many of a given flat width cover that. `pairs` rounds up to an even number so each side of a two-way draw matches. */
export function panels(flat: number, panelW: number, pairs: boolean) {
  if (!(flat > 0) || !(panelW > 0)) return NaN;
  let n = Math.ceil(flat / panelW - 1e-9);
  if (pairs && n % 2) n++;
  return n;
}
/** Finished drop measured from the rod (or from the top of the hooks for a rail), in inches. */
export function drop(len: Len, rodAbove: number, windowH: number, sillToFloor: number, puddle: number) {
  const toSill = rodAbove + windowH;
  switch (len) {
    case 'sill': return toSill - 0.5;
    case 'apron': return toSill + 4;
    case 'floor': return toSill + sillToFloor - 0.5;
    default: return toSill + sillToFloor + puddle;
  }
}
/** Fabric to sew curtains in `panelsN` panels: fabric widths per panel (with side hems), cut length (drop plus heading and hem) and the total length to buy. */
export function sewing(flat: number, fabricW: number, dropIn: number, heading: number, hem: number, sideHem: number, panelsN: number) {
  const n = Math.max(1, panelsN);
  const perPanelNeed = flat / n + 2 * sideHem;
  const perPanel = Math.ceil(perPanelNeed / fabricW - 1e-9);
  const widths = perPanel * n;
  const cut = dropIn + heading + hem;
  return { perPanelNeed, perPanel, widths, cut, total: widths * cut };
}

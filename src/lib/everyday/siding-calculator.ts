// Siding quantity. Plain TypeScript, no DOM; all lengths in feet. #T2048
export const MATERIALS = [
  { id: 'vinyl', name: 'Vinyl', pieceLen: 12, exposure: 8, note: 'double-4 lap, 12 ft panel' },
  { id: 'fibre', name: 'Fibre cement', pieceLen: 12, exposure: 6.25, note: '8.25 in plank, 6.25 in showing' },
  { id: 'wood', name: 'Wood', pieceLen: 12, exposure: 6, note: 'bevel or lap boards, 6 in showing' },
] as const;
/** Coverage of one piece in sq ft = length x exposure (inches / 12). */
export const pieceCoverage = (lenFt: number, exposureIn: number) => (lenFt * exposureIn) / 12;
export const gableArea = (widthFt: number, riseFt: number, count: number) => 0.5 * widthFt * riseFt * count;
export interface In { perimeter: number; height: number; gables: number; gableW: number; gableRise: number; doors: number; doorW: number; doorH: number; windows: number; winW: number; winH: number; waste: number; coverage: number; corners: number; trimLen: number; }
export function siding(i: In) {
  const wall = i.perimeter * i.height, gable = gableArea(i.gableW, i.gableRise, i.gables);
  const openings = i.doors * i.doorW * i.doorH + i.windows * i.winW * i.winH;
  const net = wall + gable - openings, order = net * (1 + i.waste / 100);
  const openPerim = i.doors * (2 * i.doorH + i.doorW) + i.windows * 2 * (i.winW + i.winH);
  return {
    wall, gable, openings, net, order, squares: order / 100, pieces: Math.ceil(order / i.coverage - 1e-9),
    cornerPieces: Math.ceil((i.corners * i.height) / i.trimLen - 1e-9), jPieces: Math.ceil(openPerim / i.trimLen - 1e-9), starterPieces: Math.ceil(i.perimeter / i.trimLen - 1e-9), openPerim,
  };
}

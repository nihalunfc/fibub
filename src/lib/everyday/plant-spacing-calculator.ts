// Plant spacing maths (plain TypeScript, no DOM). Centimetres inside.
export const TRI = Math.sqrt(3) / 2; // row distance in a triangular grid, as a share of the plant spacing
export type Layout = 'square' | 'triangular';
export interface Grid { plants: number; rows: number; perRow: number[]; pts: [number, number][]; usableL: number; usableW: number }
// Plants that fit in a bed length x width (cm) when each plant needs `s` cm from its neighbours and `m` cm from the edge.
// Rows run along the length. Triangular: rows are s x 0.866 apart and every other row is shifted by half a spacing.
export function grid(layout: Layout, L: number, W: number, s: number, m: number): Grid {
  const uL = L - 2 * m, uW = W - 2 * m, empty: Grid = { plants: 0, rows: 0, perRow: [], pts: [], usableL: uL, usableW: uW };
  if (!(s > 0) || uL < 0 || uW < 0) return empty;
  const rowGap = layout === 'square' ? s : s * TRI, rows = Math.floor(uW / rowGap + 1e-9) + 1, perRow: number[] = [], pts: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    const shift = layout === 'triangular' && r % 2 === 1 ? s / 2 : 0, n = uL - shift < 0 ? 0 : Math.floor((uL - shift) / s + 1e-9) + 1;
    perRow.push(n);
    for (let i = 0; i < n; i++) pts.push([m + shift + i * s, m + r * rowGap]);
  }
  return { plants: perRow.reduce((x, y) => x + y, 0), rows, perRow, pts, usableL: uL, usableW: uW };
}
// Quick estimate from area alone (no edges): area / (spacing squared), 15.5% more for triangular.
export const byArea = (layout: Layout, areaCm2: number, s: number) => (s > 0 ? areaCm2 / (layout === 'square' ? s * s : s * s * TRI) : 0);
export const perimeter = (L: number, W: number) => 2 * (L + W);

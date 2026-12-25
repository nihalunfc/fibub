// Depth of field maths. Plain TypeScript, no DOM. Lengths in millimetres unless a name says otherwise.
/** Sensors: name, diagonal in mm. Circle of confusion = diagonal / 1500 (a common rule; makers differ). */
export const SENSORS: [string, string, number][] = [
  ['ff', 'Full frame (36 x 24 mm)', Math.hypot(36, 24)],
  ['apsc', 'APS-C (Sony, Nikon, Fuji: 1.5x crop)', Math.hypot(23.5, 15.6)],
  ['apscc', 'APS-C (Canon: 1.6x crop)', Math.hypot(22.3, 14.9)],
  ['mft', 'Micro Four Thirds (2x crop)', Math.hypot(17.3, 13)],
  ['1in', '1-inch (2.7x crop)', Math.hypot(13.2, 8.8)],
  ['mf', 'Medium format (44 x 33 mm)', Math.hypot(44, 33)],
];
export const cocFor = (diagonalMm: number) => diagonalMm / 1500;

/** Hyperfocal distance (mm): focus here and everything from half this distance to infinity is acceptably sharp. */
export const hyperfocal = (f: number, N: number, c: number) => (f * f) / (N * c) + f;

/** Near and far limits (mm) for a subject at distance s (mm). far is Infinity once s reaches the hyperfocal distance. */
export function dof(f: number, N: number, s: number, c: number) {
  const H = hyperfocal(f, N, c);
  const near = (s * (H - f)) / (H + s - 2 * f);
  const far = s >= H ? Infinity : (s * (H - f)) / (H - s);
  return { H, near, far, total: far - near, front: s - near, behind: far - s };
}
export const MM_PER_M = 1000, MM_PER_FT = 304.8;

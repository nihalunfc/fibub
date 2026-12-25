// TV mount height maths. Plain TypeScript, no DOM. Lengths in centimetres.
export const ASPECTS: Record<string, number> = { '16:9': 16 / 9, '21:9': 21 / 9, '4:3': 4 / 3 };
export const IN_CM = 2.54;

/** Screen width and height in cm for a diagonal in cm. */
export const screenSize = (diagonalCm: number, ar = 16 / 9) => ({ width: (diagonalCm * ar) / Math.hypot(ar, 1), height: diagonalCm / Math.hypot(ar, 1) });

/** Where the screen sits for a chosen centre height (cm from floor): bottom, centre, top. */
export function placement(diagonalCm: number, centreCm: number, ar = 16 / 9) {
  const { width, height } = screenSize(diagonalCm, ar);
  return { width, height, bottom: centreCm - height / 2, centre: centreCm, top: centreCm + height / 2 };
}

/** Degrees you look up (+) or down (-) from seated eye level to a point `rise` cm above the eyes at `distance` cm away. */
export const lookAngle = (riseCm: number, distanceCm: number) => (Math.atan2(riseCm, distanceCm) * 180) / Math.PI;

/** Downward tilt (degrees) that points the screen face at the eyes when its centre is above eye level. 0 if at or below. */
export const tiltFor = (centreCm: number, eyeCm: number, distanceCm: number) => Math.max(0, lookAngle(centreCm - eyeCm, distanceCm));

/** A rough "closest comfortable distance" is not a rule; see the guide. Returns the viewing angle the screen fills, in degrees. */
export const screenAngle = (widthCm: number, distanceCm: number) => (2 * Math.atan(widthCm / 2 / distanceCm) * 180) / Math.PI;

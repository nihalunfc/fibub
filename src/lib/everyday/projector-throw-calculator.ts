// Projector throw maths. Plain TypeScript, no DOM. Throw ratio = distance from lens to screen / width of the picture.
export const RATIOS: Record<string, number> = { '16:9': 16 / 9, '16:10': 1.6, '4:3': 4 / 3, '21:9': 21 / 9, '2.35:1': 2.35 };
export const IN = 0.0254, FT = 0.3048;

/** Picture width, height and diagonal (all in the same unit as `width`) for a width and an aspect ratio (width / height). */
export function fromWidth(width: number, ar: number) {
  const height = width / ar;
  return { width, height, diagonal: Math.hypot(width, height) };
}

/** Picture size when the projector sits `distance` from the screen with throw ratio `tr`. */
export const fromDistance = (distance: number, tr: number, ar: number) => fromWidth(distance / tr, ar);

/** Width for a diagonal and an aspect ratio. */
export const widthFromDiagonal = (diagonal: number, ar: number) => diagonal * ar / Math.hypot(ar, 1);

/** Distance from lens to screen for a picture width at a throw ratio. */
export const distanceFor = (width: number, tr: number) => width * tr;

/** Gain or loss in brightness: the same lumens spread over a bigger picture. Lux (lumens per m2) on a white screen, gain 1. */
export const lux = (lumens: number, widthM: number, ar: number) => lumens / (widthM * (widthM / ar));

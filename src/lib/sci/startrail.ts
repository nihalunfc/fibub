// Night-sky exposure arithmetic: how long a star can be exposed before it trails, and how a star-trail
// sequence adds up. Plain TypeScript, no DOM, so a figure script or a check can call it directly.
//
// The three exposure rules are rules of thumb from astrophotography practice, not derivations. The 500 and
// 300 rules divide a constant by the full-frame-equivalent focal length and say nothing about the sensor's
// pixels. The NPF rule (Frédéric Michaud, Société Astronomique du Havre) does, which is why it gives much
// shorter times on a modern high-resolution body, and it also allows for where in the sky you are pointing.

/** The diagonal of a 36 x 24 mm full-frame sensor, in millimetres: the reference the crop factor is against. */
export const FULL_FRAME_DIAGONAL = Math.hypot(36, 24); // 43.2666...

/** Crop factor of a sensor w x h millimetres, i.e. how much longer a lens behaves than its marked length. */
export function cropFactor(w: number, h: number): number {
  return FULL_FRAME_DIAGONAL / Math.hypot(w, h);
}

/** The "500 rule" and its stricter cousins: constant / (focal length x crop factor), in seconds. */
export function ruleOfThumb(constant: number, focalMm: number, crop: number): number {
  return constant / (focalMm * crop);
}

/** Longest exposure before a star trails, by the NPF rule, in seconds.
 * aperture: the f-number (N). pixelUm: pixel pitch in micrometres (p). focalMm: the lens's own focal length,
 * not the equivalent. declination: degrees; a star near the pole moves more slowly, so it allows longer.
 * The declination factor is 1/cos(dec), clamped near the pole, where the rule stops meaning anything. */
export function npfSeconds(aperture: number, pixelUm: number, focalMm: number, declination = 0): number {
  const dec = Math.min(89.9, Math.abs(declination));
  const slow = Math.max(0.05, Math.cos((dec * Math.PI) / 180));
  return (35 * aperture + 30 * pixelUm) / focalMm / slow;
}

/** Field of view in degrees for a sensor w x h millimetres on a focalMm lens. */
export function fieldOfView(w: number, h: number, focalMm: number): { wide: number; high: number } {
  const deg = (mm: number) => (2 * Math.atan(mm / 2 / focalMm) * 180) / Math.PI;
  return { wide: deg(w), high: deg(h) };
}

/** Degrees the sky turns in a minute: 360 degrees in one sidereal day of 23 h 56 m 4 s. A solar day would
 * give 0.25 exactly, which is the usual shorthand and about 0.3 % slow. */
export const SKY_DEGREES_PER_MINUTE = 360 / (23.9344696 * 60);

/** Arc a star sweeps around the pole in the given number of minutes, in degrees. */
export function trailArc(minutes: number): number {
  return minutes * SKY_DEGREES_PER_MINUTE;
}

/** Minutes needed for a star to sweep the given arc around the pole. */
export function trailMinutes(arcDegrees: number): number {
  return arcDegrees / SKY_DEGREES_PER_MINUTE;
}

/** A star-trail sequence: how many frames, and how much card space, for a total time in minutes at a given
 * sub-exposure and inter-frame gap (both seconds). megabytesPerFrame of 0 leaves the space unknown. */
export function trailSequence(minutes: number, subSeconds: number, gapSeconds = 0, megabytesPerFrame = 0) {
  const cycle = subSeconds + Math.max(0, gapSeconds);
  const frames = cycle > 0 ? Math.ceil((minutes * 60) / cycle) : 0;
  return {
    frames,
    arcDegrees: trailArc(minutes),
    gigabytes: megabytesPerFrame > 0 ? (frames * megabytesPerFrame) / 1024 : null,
    /** A gap longer than about two seconds shows as a dashed trail once the frames are stacked. */
    gapsVisible: gapSeconds > 2,
  };
}

// Air purifier sizing helpers. Plain TypeScript, no DOM. #T1788
// CADR (clean air delivery rate) is in cubic feet per minute (cfm) on US labels and often m3/h elsewhere.
// Air changes per hour: ACH = CADR x 60 / room volume (cfm and cubic feet, or m3/h and m3).
export const CFM_M3H = 1.69901082; // 1 cfm = 1.699 m3/h
export const SQFT = 0.09290304, FT = 0.3048;
export const GOALS = [
  { id: 'general', name: 'General freshness', ach: 2 },
  { id: 'allergy', name: 'Allergies, pets, dust', ach: 4 },
  { id: 'smoke', name: 'Smoke, wildfire, asthma', ach: 5 },
  { id: 'max', name: 'Very high (sensitive, smoker in house)', ach: 6 },
] as const;
/** CADR in cfm needed for a volume in cubic feet at a given ACH. */
export const cadrNeeded = (volCuFt: number, ach: number) => (volCuFt > 0 && ach > 0 ? (volCuFt * ach) / 60 : NaN);
/** ACH a purifier gives in a volume (CADR and volume in matching units: cfm and cu ft, or m3/h and m3). */
export const achFrom = (cadr: number, vol: number) => (cadr > 0 && vol > 0 ? (cadr * 60) / vol : NaN);
/** Largest room area (sq ft) a given CADR covers at an ACH and ceiling height (ft). */
export const areaCovered = (cadrCfm: number, ach: number, heightFt: number) => (cadrCfm > 0 && ach > 0 && heightFt > 0 ? (cadrCfm * 60) / (ach * heightFt) : NaN);
/** AHAM's "two thirds rule": smoke CADR of at least 2/3 of the floor area in sq ft, for 8 ft ceilings (that is about 5 ACH). */
export const twoThirds = (sqft: number) => (sqft * 2) / 3;
/** Quality word for an ACH. */
export const achWord = (ach: number) => (ach >= 5 ? 'strong: good for smoke and asthma' : ach >= 4 ? 'good for allergies' : ach >= 2 ? 'fine for general freshness only' : 'weak: too small for this room');

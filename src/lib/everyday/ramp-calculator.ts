// Ramp layout from a rise and a slope. All lengths in inches inside. Plain TypeScript, no DOM.
// Defaults follow ADA Standards 405 (Access Board guide, opened 2026-12-08): 1:12 slope, 30 in rise per run,
// 60 in landings, handrails when rise is over 6 in, 36 in clear width. Check local building code.

export type RampOpts = { rise: number; slopeN: number; maxRisePerRun?: number; landing?: number; availableRun?: number };
export type RampResult = {
  ok: boolean; error?: string;
  runs: number; riseEach: number; runEach: number; slopeLen: number; totalRun: number; landings: number; footprint: number;
  gradePct: number; angle: number; steeper: boolean; handrails: boolean; fitsSpace: boolean | null; slopeNeeded: number | null;
};

export const SLOPES = [
  { n: 12, label: '1:12 (8.33%): the ADA maximum for new ramps' },
  { n: 16, label: '1:16 (6.25%): gentler, easier for wheelchair users' },
  { n: 20, label: '1:20 (5%): at this slope it is a walkway, not a ramp' },
  { n: 10, label: '1:10 (10%): existing buildings only, rise up to 6 in' },
  { n: 8, label: '1:8 (12.5%): existing buildings only, rise up to 3 in' },
];

export function ramp(o: RampOpts): RampResult {
  const maxR = o.maxRisePerRun ?? 30, land = o.landing ?? 60;
  const bad = (error: string): RampResult => ({ ok: false, error, runs: 0, riseEach: 0, runEach: 0, slopeLen: 0, totalRun: 0, landings: 0, footprint: 0, gradePct: 0, angle: 0, steeper: false, handrails: false, fitsSpace: null, slopeNeeded: null });
  if (!Number.isFinite(o.rise) || o.rise <= 0) return bad('Type the rise (how high the ramp climbs) as a number more than 0.');
  if (!Number.isFinite(o.slopeN) || o.slopeN <= 0) return bad('Choose a slope: the second number in 1:12 must be more than 0.');
  if (!(maxR > 0) || !(land >= 0)) return bad('The rise per run must be more than 0 and the landing length 0 or more.');
  if (o.rise > 1200) return bad('That rise is very large: check the number and the unit.');
  const runs = Math.max(1, Math.ceil(o.rise / maxR - 1e-9));
  const riseEach = o.rise / runs;
  const runEach = riseEach * o.slopeN;
  const totalRun = o.rise * o.slopeN;
  const landings = runs - 1;
  const footprint = totalRun + landings * land;
  let fitsSpace: boolean | null = null, slopeNeeded: number | null = null;
  if (o.availableRun && o.availableRun > 0) {
    fitsSpace = footprint <= o.availableRun + 1e-9;
    slopeNeeded = (o.availableRun - landings * land) / o.rise; // the 'N' in 1:N that would just fit
  }
  return { ok: true, runs, riseEach, runEach, slopeLen: Math.hypot(o.rise, totalRun), totalRun, landings, footprint,
    gradePct: 100 / o.slopeN, angle: (Math.atan(1 / o.slopeN) * 180) / Math.PI, steeper: o.slopeN < 12 - 1e-9, handrails: o.rise > 6, fitsSpace, slopeNeeded };
}

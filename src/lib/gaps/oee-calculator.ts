// Overall equipment effectiveness (OEE) = availability x performance x quality, plus MTBF, MTTR and availability.
export type OeeIn = { planned: number; downtime: number; cycleSec: number; total: number; good: number };
export type OeeOut = {
  runMin: number; availability: number; performance: number; quality: number; oee: number;
  productiveMin: number; downtimeMin: number; speedLossMin: number; qualityLossMin: number; warn: string[];
};

/** planned and downtime in minutes, ideal cycle time in seconds per piece. Rates come back as fractions (0.85 = 85%). */
export function oee(i: OeeIn): OeeOut | null {
  const { planned, downtime, cycleSec, total, good } = i;
  if (![planned, downtime, cycleSec, total, good].every(Number.isFinite)) return null;
  if (planned <= 0 || cycleSec <= 0 || downtime < 0 || total < 0 || good < 0) return null;
  const warn: string[] = [];
  if (downtime >= planned) { return { runMin: 0, availability: 0, performance: 0, quality: total > 0 ? Math.min(1, good / total) : 0, oee: 0, productiveMin: 0, downtimeMin: planned, speedLossMin: 0, qualityLossMin: 0, warn: ['Downtime is as long as the planned time, so nothing ran.'] }; }
  const runMin = planned - downtime;
  const idealMin = (cycleSec * total) / 60;
  const availability = runMin / planned;
  const performance = idealMin / runMin;
  if (good > total) warn.push('Good count is more than the total count, so quality is capped at 100%.');
  const quality = total > 0 ? Math.min(1, good / total) : 0;
  if (performance > 1) warn.push('Performance is over 100%: your ideal cycle time may be too slow, or the counts are off.');
  const goodC = Math.min(good, total);
  return {
    runMin, availability, performance, quality, oee: availability * performance * quality,
    productiveMin: (cycleSec * goodC) / 60, downtimeMin: downtime, speedLossMin: runMin - idealMin, qualityLossMin: (cycleSec * (total - goodC)) / 60, warn,
  };
}

/** Reliability: runHours of operation, number of failures, total repair hours. */
export function reliability(runTime: number, failures: number, repairTime: number): { mtbf: number; mttr: number; availability: number } | null {
  if (![runTime, failures, repairTime].every(Number.isFinite) || runTime < 0 || repairTime < 0 || failures <= 0) return null;
  const mtbf = runTime / failures, mttr = repairTime / failures;
  return { mtbf, mttr, availability: mtbf + mttr > 0 ? mtbf / (mtbf + mttr) : NaN };
}

export const WORLD_CLASS = 0.85;

/** Plain-words verdict on an OEE fraction. */
export function verdict(o: number): string {
  if (o >= 0.85) return 'At or above the 85% level often called world class.';
  if (o >= 0.6) return 'Typical for many plants: there is room to improve.';
  if (o >= 0.4) return 'Fairly low: look at the biggest loss first.';
  return 'Low: large losses of time, speed or quality.';
}

/** Which of the six big losses groups is biggest, in words. */
export function biggestLoss(r: OeeOut): string {
  const L = [
    ['Availability losses (breakdowns, setups and adjustments)', r.downtimeMin],
    ['Performance losses (small stops and reduced speed)', r.speedLossMin],
    ['Quality losses (start-up rejects and production rejects)', r.qualityLossMin],
  ] as [string, number][];
  L.sort((a, b) => b[1] - a[1]);
  return L[0][1] > 0 ? L[0][0] : 'No losses found';
}

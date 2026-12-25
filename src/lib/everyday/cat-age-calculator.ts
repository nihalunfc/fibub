// Cat age helpers. Plain TypeScript, no DOM. #T1847
// Human-years chart: 1 year = 15, 2 years = 24, then 4 human years per cat year (International Cat Care / AAHA-AAFP style chart).
// Under one year the points 1 month = 1, 3 months = 4, 6 months = 10, 12 months = 15 are joined by straight lines (a common version of the chart).
const POINTS: [number, number][] = [[0, 0], [1, 1], [3, 4], [6, 10], [12, 15], [24, 24]];
/** Human-equivalent age for a cat age in months. NaN for blank or negative. */
export const humanYears = (months: number): number => {
  if (!Number.isFinite(months) || months < 0) return NaN;
  if (months >= 24) return 24 + ((months - 24) / 12) * 4;
  for (let i = 1; i < POINTS.length; i++) {
    const [m0, h0] = POINTS[i - 1], [m1, h1] = POINTS[i];
    if (months <= m1) return h0 + ((months - m0) / (m1 - m0)) * (h1 - h0);
  }
  return NaN;
};
/** AAHA/AAFP 2021 life stages: kitten to 1 year, young adult 1 to 6, mature 7 to 10, senior over 10. Years 6 to 7 are treated as the start of mature. */
export const STAGES = [
  { id: 'kitten', name: 'Kitten', from: 0, to: 12, note: 'Growing fast: kitten food, vaccines, spay or neuter talk with your vet.' },
  { id: 'young', name: 'Young adult', from: 12, to: 72, note: 'Prime of life: keep a healthy weight, teeth care and a yearly check-up.' },
  { id: 'mature', name: 'Mature adult', from: 72, to: 132, note: 'Slowing down a little: many vets suggest check-ups every 6 months and blood tests.' },
  { id: 'senior', name: 'Senior', from: 132, to: Infinity, note: 'Senior cats need check-ups every 6 months; watch weight, drinking, litter box habits and mobility.' },
] as const;
export const stageOf = (months: number) => STAGES.find((s) => months < s.to) ?? STAGES[STAGES.length - 1];
/** Cat age in months from years and months. */
export const toMonths = (y: number, m: number) => (Number.isFinite(y) && Number.isFinite(m) ? y * 12 + m : NaN);
/** The cat as a person: stage names are shared with people stages in the chart. */
export const outdoorNote = (outdoor: boolean) => outdoor
  ? 'Outdoor cats face traffic, fights, parasites and infections, so their average lifespan is shorter. Vaccines, parasite control and a microchip matter more.'
  : 'Indoor cats tend to live longer on average. Keep them active with play and watch their weight.';

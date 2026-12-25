// #T1083 Nursing station helper (prototype)
export const path = '/prototypes/nursing-station-helper/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/prototypes/nursing-station-helper/?region=canada`); await page.waitForTimeout(400);
  const R = '.ns ';
  check((await page.textContent('.proto-banner')).includes('Prototype'), 'nursing: prototype banner');
  for (const [k, v] of [['hr', '118'], ['rr', '26'], ['sbp', '96'], ['dbp', '60'], ['spo2', '90'], ['temp', '38.6']]) await page.fill(`${R}.ns-v[data-k="${k}"]`, v);
  await page.waitForTimeout(100);
  const f = await page.textContent(R + '.ns-flags');
  check(f.includes('Heart rate 118 /min: outside range') && f.includes('Blood pressure 96/60 mmHg: borderline') && f.includes('Temperature 38.6 °C: borderline'), 'nursing: worked example flags');
  check((await page.textContent(R + '.ns-out')).includes('Heart rate 118 /min (outside the usual range)'), 'nursing: SBAR assessment line');
  await page.selectOption(R + '.ns-units', 'us'); await page.fill(`${R}.ns-v[data-k="temp"]`, '101.5'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.ns-flags')).includes('Temperature 38.6 °C'), 'nursing: °F converted');
  await page.goto(`${BASE}/prototypes/nursing-station-helper/?region=usa`); await page.waitForTimeout(300);
  check((await page.inputValue(R + '.ns-units')) === 'us', 'nursing: US region picks °F and mg/dL');
};

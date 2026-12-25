// #T1081 Referral checker
export const path = '/science/referral-checker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/referral-checker/?region=canada`); await page.waitForTimeout(400);
  const R = '.rc ';
  check((await page.textContent(R + '.hr-reg:not([hidden])')).includes('911'), 'referral: Canada rules shown from ?region');
  check((await page.textContent(R + '.rc-big')) === '0 of 13 covered', 'referral: empty letter, common items only');
  await page.selectOption(R + '.rc-spec', 'cardiology');
  await page.fill(R + '.rc-text', 'Dear Dr Lee, please assess Mr B, DOB 1958-03-11, for chest pain on exertion for the past 3 months. ECG attached. Medications: amlodipine 5 mg daily. No known allergies.');
  await page.waitForTimeout(500);
  check((await page.textContent(R + '.rc-big')) === '7 of 17 covered', 'referral: worked example 7 of 17');
  check((await page.textContent(R + '.rc-miss')).includes('Recent ECG') === false && (await page.textContent(R + '.rc-miss')).includes('Blood pressure and heart rate'), 'referral: ECG found, BP missing');
  check((await page.textContent(R + '.rc-list')).includes('provincial health card'), 'referral: Canadian health number wording');
  await page.check(R + 'input[data-id="urgency"]'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.rc-big')) === '8 of 17 covered', 'referral: manual tick counts');
  await page.selectOption(R + '.hr-sel', 'uk'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.rc-list')).includes('NHS number') && (await page.textContent(R + '.hr-reg:not([hidden])')).includes('999'), 'referral: UK switch changes wording and number');
  check(await page.isVisible(R + '.lm summary'), 'referral: optional MedGemma box present');
};

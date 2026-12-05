// #T1086 Discharge note explainer (prototype)
export const path = '/prototypes/discharge-explainer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/prototypes/discharge-explainer/`); await page.waitForTimeout(400);
  const R = '.de ';
  check((await page.textContent('.proto-banner')).includes('Not authorised'), 'discharge: prototype banner');
  await page.click(R + '.de-sample'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.de-group.return')).includes('Return to the emergency department'), 'discharge: when to get help');
  check((await page.textContent(R + '.de-group.meds')).includes('Stop ibuprofen.'), 'discharge: medicine lines');
  check((await page.textContent(R + '.de-group.tests')).includes('Repeat chest x-ray'), 'discharge: tests to chase');
  check((await page.textContent(R + '.de-group.followup')).includes('in 1 week'), 'discharge: follow-up');
};

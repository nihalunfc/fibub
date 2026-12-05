// #T1268 Driving test practice
export const path = '/vehicles/driving-test-practice/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/driving-test-practice/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dtp .dtp-${s}`)).trim();
  check((await t('count')).includes('Question 1 of 12') && (await page.locator('.dtp-opts button').count()) === 3, 'driving-test-practice: quiz starts at once, 12 questions, 3 choices');
  await page.uncheck('.dtp [data-k="shuf"]'); await page.click('.dtp-start');
  check((await t('q')).includes('usual speed limit'), 'driving-test-practice: unshuffled starts with the speed limit question');
  await page.locator('.dtp-opts button').nth(0).click();
  check((await t('fb')).includes('Not quite') && (await t('fb')).includes('50 km/h') && (await t('why')).includes('Official Driver') , 'driving-test-practice: wrong answer shows right one and the source');
  const right = [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1];
  await page.click('.dtp-next');
  for (let n = 1; n < 12; n++) { await page.locator('.dtp-opts button').nth(right[n]).click(); await page.click('.dtp-next'); }
  check((await t('score')) === '11 of 12 (92%)' && (await page.locator('.dtp-miss li').count()) === 1, 'driving-test-practice: 11 of 12 correct = 92%, one to revisit');
  await page.selectOption('.dtp [data-k="reg"]', 'uk'); await page.click('.dtp-start');
  check((await t('q')).includes('single carriageway') && (await t('count')).includes('DVSA'), 'driving-test-practice: UK set loads');
  await page.locator('.dtp-opts button').nth(1).click();
  check((await t('fb')) === 'Correct.' && (await t('why')).includes('Highway Code'), 'driving-test-practice: UK 60 mph correct, Highway Code cited');
  await page.selectOption('.dtp [data-k="reg"]', 'in'); await page.check('.dtp [data-k="shuf"]'); await page.click('.dtp-start');
  check((await page.locator('.dtp-opts button').count()) === 3 && !(await page.textContent('.dtp')).includes('NaN'), 'driving-test-practice: India set with shuffle works');
};

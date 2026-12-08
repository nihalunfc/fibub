// #T1841 CLB converter
export const path = '/everyday/clb-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/clb-converter/`); await page.waitForTimeout(400);
  const li = async () => (await page.locator('.clb .clb-list li').allTextContents());
  const t = async (s) => (await page.textContent(`.clb .${s}`)).trim();
  let l = await li();
  check(l[0] === 'Speaking 7: CLB 9' && l[1] === 'Listening 8: CLB 9' && l[2] === 'Reading 6.5: CLB 8' && l[3] === 'Writing 6: CLB 7' && (await t('clb-low')) === 'Lowest skill: CLB 7', 'clb-converter: IELTS 7/8/6.5/6 -> CLB 9/9/8/7, lowest 7');
  await page.selectOption('.clb [data-k="test"]', 'pte');
  l = await li();
  check(l[0] === 'Speaking 70: CLB 7' && l[1] === 'Listening 55: CLB 6' && l[2] === 'Reading 60: CLB 7' && l[3] === 'Writing 80: CLB 8', 'clb-converter: PTE Core 70/55/60/80 -> CLB 7/6/7/8');
  await page.selectOption('.clb [data-k="test"]', 'tcf');
  l = await li();
  check(l[0] === 'Speaking 12: NCLC 8' && l[1] === 'Listening 470: NCLC 7' && l[3] === 'Writing 10: NCLC 7', 'clb-converter: TCF 12/470/460/10 -> NCLC 8/7/7/7');
  await page.selectOption('.clb [data-k="test"]', 'ielts');
  await page.fill('.clb [data-k="listening"]', '4');
  check((await li())[1] === 'Listening 4: Below CLB 4', 'clb-converter: IELTS listening 4 is below CLB 4 (CLB 4 needs 4.5)');
  await page.fill('.clb [data-k="reading"]', '7.3');
  check((await t('clb-say')).includes('steps of 0.5') && !(await page.textContent('.clb')).includes('NaN'), 'clb-converter: 7.3 is rejected with a message');
  await page.fill('.clb [data-k="reading"]', '9.5');
  check((await t('clb-say')).includes('goes up to 9'), 'clb-converter: a score above the maximum is rejected');
};

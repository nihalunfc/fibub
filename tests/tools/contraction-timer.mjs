// #T1547 Contraction timer
export const path = '/everyday/contraction-timer/';
export default async ({ page, check, BASE }) => {
  const seed = async (gap, dur, n) => {
    await page.evaluate(([gap, dur, n]) => { const now = Date.now(), last = now - 120000; const l = []; for (let i = n - 1; i >= 0; i--) { const s = last - i * gap * 1000; l.push({ start: s, end: s + dur * 1000 }); } localStorage.setItem('fibub-contractions-v1', JSON.stringify(l)); }, [gap, dur, n]);
    await page.reload(); await page.waitForTimeout(300);
  };
  const t = async (s) => (await page.textContent(`.ct ${s}`)).trim();
  await page.goto(`${BASE}/everyday/contraction-timer/`); await page.waitForTimeout(300);
  await page.evaluate(() => localStorage.removeItem('fibub-contractions-v1')); await page.reload(); await page.waitForTimeout(300);
  check((await t('.ct-n')) === '0' && (await t('.ct-rule')).includes('at least 3'), 'contraction-timer: empty start asks for 3 contractions');
  await page.click('.ct .ct-btn'); check((await t('.ct-btn')) === 'Contraction ended', 'contraction-timer: start button turns into end');
  await page.click('.ct .ct-btn'); check((await t('.ct-n')) === '1' && (await page.locator('.ct .ct-tbl tbody tr').count()) === 1, 'contraction-timer: one tap pair logs one contraction');
  await page.click('.ct .ct-undo'); check((await t('.ct-n')) === '0', 'contraction-timer: remove last');
  await seed(300, 65, 13);
  check((await t('.ct-n')) === '13' && (await t('.ct-dur')) === '1 min 05 s' && (await t('.ct-gap')) === '5 min 00 s', 'contraction-timer: 13 in an hour, 65 s long, 5 min apart');
  check((await t('.ct-rule')).includes('match the 5-1-1 pattern') && (await t('.ct-rule')).includes('Call your midwife'), 'contraction-timer: 5-1-1 reached');
  await seed(480, 45, 8);
  check((await t('.ct-rule')).includes('Not at 5-1-1 yet') && (await t('.ct-gap')) === '8 min 00 s', 'contraction-timer: 8 min apart, 45 s is not 5-1-1');
  await seed(300, 65, 2);
  check((await t('.ct-rule')).includes('at least 3'), 'contraction-timer: 2 contractions is too few');
  check(!(await page.textContent('.ct')).includes('NaN'), 'contraction-timer: no NaN');
  check((await t('.ct-note')).includes('call your midwife or maternity unit when advised'), 'contraction-timer: midwife advice line shown');
};

// #T1232 Interview practice
export const path = '/everyday/interview-practice/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/interview-practice/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ipr .${s}`)).trim();
  await page.selectOption('.ipr [data-k="cat"]', 'behavioural'); await page.click('.ipr [data-a="new"]');
  const q1 = await t('ipr-q');
  check(q1.length > 20 && q1 !== 'Press "New question" to start.' && (await t('ipr-clock')) === '0:30', 'interview-practice: New question shows a behavioural question and the 0:30 think time');
  const seen = new Set([q1]); for (let i = 0; i < 12; i++) { await page.click('.ipr [data-a="new"]'); seen.add(await t('ipr-q')); }
  check(seen.size >= 5, 'interview-practice: random picks vary (' + seen.size + ' different in 13)');
  await page.selectOption('.ipr [data-k="cat"]', 'mine'); await page.click('.ipr [data-a="new"]');
  check((await t('ipr-q')).includes('at least one question of your own'), 'interview-practice: own-only with no questions gives a message');
  await page.evaluate(() => document.querySelectorAll('.ipr details').forEach((d) => (d.open = true)));
  await page.fill('.ipr [data-k="mine"]', 'What is your first 30 days plan?'); await page.click('.ipr [data-a="new"]');
  check((await t('ipr-q')) === 'What is your first 30 days plan?', 'interview-practice: own question is picked');
  await page.fill('.ipr [data-k="th"]', '1'); await page.fill('.ipr [data-k="an"]', '10');
  check((await t('ipr-clock')) === '0:01', 'interview-practice: think time 1 s shows 0:01');
  await page.click('.ipr [data-a="start"]');
  check((await t('ipr-phase')).startsWith('Think'), 'interview-practice: timer starts in the think phase');
  await page.waitForTimeout(1600);
  check((await t('ipr-phase')).startsWith('Answer'), 'interview-practice: after think time the answer phase starts');
  await page.fill('.ipr [data-k="th"]', '99999');
  await page.click('.ipr [data-a="stop"]');
  check((await t('ipr-phase')) === 'Stopped.' && !(await page.textContent('.ipr')).includes('NaN'), 'interview-practice: Stop works, no NaN');
  await page.fill('.ipr [data-star="S"]', 'At my last job');
  const dl = page.waitForEvent('download'); await page.click('.ipr [data-a="notes"]');
  const d = await dl; const fs = await import('node:fs');
  check(fs.readFileSync(await d.path(), 'utf8').includes('At my last job') && d.suggestedFilename() === 'interview-notes.txt', 'interview-practice: notes download holds what was typed');
};

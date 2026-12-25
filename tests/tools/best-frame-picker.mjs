// #T2340 Best frame (on-device AI: MediaPipe face finder and face points)
export const path = '/everyday/best-frame-picker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/best-frame-picker/`); await page.waitForTimeout(300);
  check((await page.textContent('.bfp .ai-gate-go')).includes('MB'), 'best-frame-picker: download button shows the size');
  await page.click('.bfp .ai-gate-go');
  await page.waitForFunction(() => document.querySelector('.bfp .ai-gate').classList.contains('is-ready') || !document.querySelector('.bfp .ai-gate-err').hidden, null, { timeout: 90000 });
  check(await page.$eval('.bfp .ai-gate', (e) => e.classList.contains('is-ready')), 'best-frame-picker: models downloaded from fibub and ready');
  await page.setInputFiles('.bfp-file', new URL('../fixtures/person.webm', import.meta.url).pathname);
  await page.waitForFunction(() => /s, \d+ × \d+/.test(document.querySelector('.bfp-name').textContent), null, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector('.bfp-go').disabled, null, { timeout: 20000 });
  await page.selectOption('.bfp-step', '0.25');
  await page.$eval('.bfp-go', (b) => b.click());
  await page.waitForFunction(() => /Checked \d+ frames|stopped/.test(document.querySelector('.bfp-status').textContent + document.querySelector('.bfp-err').textContent), null, { timeout: 240000 });
  const st = await page.textContent('.bfp-status');
  check(/Checked 8 frames\. The best 2 are below/.test(st), 'best-frame-picker: 8 frames checked in a 2 s video, 2 picks at least 1 s apart (' + st + ')');
  const cards = await page.$$eval('.bfp-card', (c) => c.map((x) => x.textContent));
  check(cards.length === 2 && cards[0].includes('#1: score') && /face fills \d+%/.test(cards[0]), 'best-frame-picker: cards show score, time and why (' + cards[0] + ')');
  const score = +/score (\d+)/.exec(cards[0])[1];
  check(score >= 40 && score <= 100, 'best-frame-picker: a clear portrait scores well (' + score + ')');
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.$eval('.bfp-save .btn:nth-child(2)', (b) => b.click())]);
  check(/^person-frame-\d\.\d\ds\.png$/.test(d.suggestedFilename()), 'best-frame-picker: saves a frame as PNG (' + d.suggestedFilename() + ')');
  const path2 = await d.path(); const { statSync } = await import('node:fs');
  check(statSync(path2).size > 20000, 'best-frame-picker: the saved frame is a full picture (' + statSync(path2).size + ' bytes)');
};

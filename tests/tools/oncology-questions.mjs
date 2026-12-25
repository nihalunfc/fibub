// #T2237 Questions for your cancer doctor
export const path = '/documents/oncology-questions/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.oq ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  check((await txt('.oq-big')).startsWith('Tick a question'), 'questions: empty list at first');
  await page.check(R + 'input[data-q="diagnosis-0"]'); await page.check(R + 'input[data-q="plan-7"]'); await page.fill(R + '.oq-own', 'Can my sister come to appointments?'); await page.waitForTimeout(200);
  check((await txt('.oq-big')) === '3 questions' && (await page.textContent(R + '.oq-sel li')) === 'Can my sister come to appointments?', 'questions: own question first, 3 in all');
  check((await txt('.oq-n[data-g="plan"]')) === '(1 ticked)', 'questions: ticked count per group');
  check(await page.evaluate(() => !localStorage.getItem('fibub-oncology-questions-v1')), 'questions: nothing stored unless asked');
  await page.check(R + '.oq-keep'); await page.waitForTimeout(100);
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-oncology-questions-v1')).ids.length === 2), 'questions: remembers when ticked');
  await page.click(R + '.oq-forget');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl button[data-f=pdf]')]); const f = OUT + 'oq.pdf'; await d.saveAs(f); check(readFileSync(f).subarray(0, 4).toString() === '%PDF', 'questions: PDF with answer space'); }
};

// #T1551 Lesson plan maker
export const path = '/everyday/lesson-plan-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/lesson-plan-maker/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.lp ${s}`)).trim();
  check((await t('.lp-time')) === 'Activities add up to 45 of 45 minutes. The lesson is fully planned.', 'lesson-plan-maker: sample 5+15+20+5 = 45 of 45');
  check((await t('.lp-tbl')).includes('0-5') && (await t('.lp-tbl')).includes('20-40') && (await t('.lp-tbl')).includes('40-45'), 'lesson-plan-maker: minute marks 0-5, 20-40, 40-45');
  await page.fill('.lp [data-k="length"]', '50');
  check((await t('.lp-time')) === 'Activities add up to 45 of 50 minutes: 5 minutes still to plan.', 'lesson-plan-maker: 50-minute lesson leaves 5 minutes');
  await page.click('.lp .lp-fit');
  check((await t('.lp-time')).includes('45') === false && (await t('.lp-time')).includes('50 of 50') && (await page.locator('.lp .lp-act input').nth(7).inputValue()) === '10', 'lesson-plan-maker: adjust last activity makes it 10 min, 50 of 50');
  await page.fill('.lp [data-k="length"]', '40');
  check((await t('.lp-time')).includes('10 minutes too many'), 'lesson-plan-maker: 40-minute lesson is 10 over');
  await page.fill('.lp [data-k="length"]', '0');
  check((await t('.lp-time')).includes('more than 0') && !(await page.textContent('.lp')).includes('NaN'), 'lesson-plan-maker: length 0 gives a message, no NaN');
  await page.fill('.lp [data-k="length"]', '50');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.lp .dl [data-f="docx"]')]); const ch = []; for await (const c of await d.createReadStream()) ch.push(c);
  const { unzipSync, strFromU8 } = await import('fflate'); const z = unzipSync(new Uint8Array(Buffer.concat(ch)));
  check(d.suggestedFilename().endsWith('.docx') && strFromU8(z['word/document.xml']).includes('Learning objectives'), 'lesson-plan-maker: Word file has the objectives section');
};

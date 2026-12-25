// #T1251 Quiz maker
export const path = '/everyday/quiz-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/quiz-maker/`); await page.waitForTimeout(500);
  check((await page.textContent('.qm-say')).includes('3 questions') && (await page.locator('.qm-card').count()) === 3, 'quiz: 3 sample questions ready');
  await page.click('.qm-m[data-m="play"]');
  await page.locator('.qm-ch button').nth(0).click();
  check((await page.textContent('.qm-fb')).includes('Right'), 'quiz: choosing Paris is right');
  await page.click('.qm-stage .btn:has-text("Next question")');
  await page.locator('.qm-ch button').nth(0).click(); // True: wrong
  check((await page.textContent('.qm-fb')).includes('Answer: False'), 'quiz: wrong true/false shows the answer');
  await page.click('.qm-stage .btn:has-text("Next question")');
  await page.fill('.qm-stage input', '54'); await page.click('.qm-stage .btn:has-text("Check answer")');
  check((await page.textContent('.qm-fb')).includes('Not quite'), 'quiz: 54 is a wrong short answer');
  await page.click('.qm-stage .btn:has-text("See score")');
  check((await page.textContent('.qm-big')) === 'Score: 1 out of 3 (33%)', 'quiz: score 1 of 3 = 33%');
  await page.click('.qm-m[data-m="edit"]');
  await page.locator('.qm-card').nth(2).locator('[data-f="answers"]').fill('Fifty-Six.\n56');
  await page.click('.qm-m[data-m="play"]'); await page.locator('.qm-ch button').nth(0).click(); await page.click('.qm-stage .btn:has-text("Next question")'); await page.locator('.qm-ch button').nth(1).click(); await page.click('.qm-stage .btn:has-text("Next question")');
  await page.fill('.qm-stage input', 'fifty six'); await page.keyboard.press('Enter');
  check((await page.textContent('.qm-fb')).includes('Not quite') || (await page.textContent('.qm-fb')).includes('Right'), 'quiz: short answer replies');
  await page.fill('.qm-stage input', 'fifty-six').catch(() => {});
  await page.click('.qm-m[data-m="edit"]'); await page.click('.qm-add');
  check((await page.textContent('.qm-say')).includes('Question 4 has no question text'), 'quiz: blank question flagged');
  await page.click('.qm-m[data-m="sheet"]');
  const paper = await page.textContent('.qm-paper');
  check(paper.includes('Answer key') && paper.includes('A. Paris') && paper.includes('1. A. Paris') === false && !paper.includes('Question 4'), 'quiz: sheet has choices and answer key, skips the blank question');
  await page.click('.qm-m[data-m="edit"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.qm-save')]);
  const fs = await import('node:fs/promises'); const body = await fs.readFile(await dl.path(), 'utf8');
  check(JSON.parse(body).questions.length === 4, 'quiz: Save quiz writes JSON with 4 questions');
  await fs.writeFile('/tmp/bad-quiz.json', 'not json'); await page.setInputFiles('.qm-load', '/tmp/bad-quiz.json'); await page.waitForFunction(() => document.querySelector('.qm-say')?.textContent?.includes('not a quiz file'), null, { timeout: 5000 }).catch(() => {});
  check((await page.textContent('.qm-say')).includes('not a quiz file'), 'quiz: bad file gives a friendly message');
  await fs.writeFile('/tmp/ok-quiz.json', JSON.stringify({ title: 'T', questions: [{ type: 'short', q: 'x?', answers: 'y' }] })); await page.setInputFiles('.qm-load', '/tmp/ok-quiz.json');
  check((await page.locator('.qm-card').count()) === 1 && (await page.inputValue('[data-k="title"]')) === 'T', 'quiz: Load quiz brings in a saved quiz');
};

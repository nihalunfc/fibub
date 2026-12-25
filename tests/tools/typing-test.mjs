// #T1105 Typing test
export const path = '/everyday/typing-test/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Jia et al. (2026), FingerType, Sensors 26: 897 (blog: fingertype-thumb-typing-10-63-wpm-character-count-convention).
  // 100 average phrases of 29.04 characters; the paper's (|T| - 1) count gives 10.63 WPM for 31.654 s a phrase, the tool 11.01.
  {
    const { typingStats } = await import(new URL('../../src/lib/money3/typing.ts', import.meta.url).href);
    const near = (a, b, t) => Math.abs(a - b) <= t, run = 'a'.repeat(2904);
    const sec = (wpm) => 100 * (28.04 * 12) / wpm;
    check(near(sec(10.63), 3165.4, 0.05) && near(typingStats(run, run, sec(10.63)).gross, 11.01, 0.005), 'typing-test: FingerType 10.63 WPM (research count) = 11.01 WPM gross in the tool');
    const model = 100 * 29.04 * 0.807 * (28.04 * 12) / (29.04 * 0.807 * 11.02); // Eq. 7 time behind the printed 11.02
    check(near(model, 3053.4, 0.05) && near(typingStats(run, run, model).gross, 11.41, 0.005), 'typing-test: the model time behind 11.02 WPM reads 11.41 WPM counted one interval per character');
    const p = 'the quick brown fox jumps over the lazy dog';
    check(near(typingStats(p, p, 20).gross, 25.8, 0.05) && near(typingStats(p, p.replace('fox', 'fax'), 20).net, 22.8, 0.05), 'typing-test: 43 characters in 20 s -> gross 25.8, one wrong -> net 22.8');
  }
  if (!page) return;
  await page.goto(`${BASE}/everyday/typing-test/`); await page.waitForTimeout(500);
  const t = async (s) => (await page.textContent(`.tt .${s}`)).trim();
  // The maths, exactly: 19 characters, 1 wrong, 12 seconds
  const r = await (async () => { const m = await import(new URL('../../src/lib/money3/typing.ts', import.meta.url).href); return m.typingStats('the quick brown fox', 'the quick brown fax', 12); })();
  check(Math.round(r.gross) === 19 && Math.round(r.net) === 14 && r.errors === 1 && r.accuracy.toFixed(1) === '94.7' && r.wrongWords[0] === 'fox', 'typing-test: 19 chars, 1 wrong, 12 s -> gross 19, net 14, accuracy 94.7%, wrong word fox');
  const r0 = await (async () => { const m = await import(new URL('../../src/lib/money3/typing.ts', import.meta.url).href); return m.typingStats('abc', '', 30); })();
  check(r0.net === 0 && r0.accuracy === 0 && !Number.isNaN(r0.gross), 'typing-test: typed nothing gives 0, not NaN');
  // Own passage, typed with one mistake: ends on its own
  await page.selectOption('.tt [data-k="src"]', 'own'); await page.fill('.tt [data-k="own"]', 'the quick brown fox');
  await page.click('.tt-start');
  await page.fill('.tt-in', 'the quick brown fa');
  check((await page.locator('.tt-text span.ok').count()) === 17 && (await page.locator('.tt-text span.bad').count()) === 1, 'typing-test: 17 right and 1 wrong typed so far');
  await page.fill('.tt-in', 'the quick brown fax');
  check(!(await page.locator('.tt-res').isHidden()) && (await t('tt-acc')).startsWith('Accuracy 94.7%') && (await t('tt-wrong')).includes('fox'), 'typing-test: finishing the passage shows accuracy 94.7% and wrong word fox');
  check((await page.locator('.tt-text span.bad').count()) === 1, 'typing-test: the wrong letter is highlighted');
  // Best score is opt-in
  check((await page.evaluate(() => localStorage.getItem('fibub-typing-best-v1'))) === null, 'typing-test: nothing saved while the box is unticked');
  await page.selectOption('.tt [data-k="src"]', 'built'); await page.check('.tt-keep'); await page.click('.tt-start');
  const first = await page.evaluate(() => [...document.querySelectorAll('.tt-text span')].slice(0, 30).map((s) => s.textContent).join(''));
  await page.fill('.tt-in', first); await page.click('.tt-stop');
  check((await page.evaluate(() => localStorage.getItem('fibub-typing-best-v1'))) !== null && (await t('tt-acc')).startsWith('Accuracy 100.0%'), 'typing-test: ticked box saves the best score, 100% accuracy');
  await page.click('.tt-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-typing-best-v1'))) === null, 'typing-test: Clear removes the saved score');
};

// #T1312 LaTeX preview
export const path = '/science/latex-preview/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/latex-preview/`); await page.waitForSelector('.lp-out math', { state: 'attached', timeout: 20000 });
  check((await page.textContent('.lp-out')).includes('A Short Note on Averages'), 'latex-preview: shows the example on load');
  check(await page.$eval('.lp-out', (e) => /Theorem 1\.1|Theorem 1/.test(e.textContent)) && (await page.textContent('.lp-out')).includes('References'), 'latex-preview: numbers theorem and lists references');
  await page.fill('.lp-src', '\\begin{document}\\section{Hi}\\label{a} See \\ref{a} and \\foo{x}.\\end{document}'); await page.waitForTimeout(700);
  const t = await page.textContent('.lp-out');
  check(t.includes('1Hi') || t.includes('Hi'), 'latex-preview: editing updates the preview');
  check((await page.textContent('.lp-wlist')).includes('foo'), 'latex-preview: warning names the unsupported command');
  await page.selectOption('.lp-ex', 'math'); await page.waitForTimeout(700);
  check((await page.textContent('.lp-out')).includes('Handshake'), 'latex-preview: example menu loads another document');
  const ls = await page.evaluate(() => localStorage.getItem('fibub-latex-preview-v1')); check(ls === null, 'latex-preview: nothing stored unless ticked');
  await page.click('.lp-tab[data-pane=pv]'); const [d] = await Promise.all([page.waitForEvent('download'), page.click('.lp-html')]); check(/\.html$/.test(d.suggestedFilename()), 'latex-preview: HTML download');
  const w = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); check(w, 'latex-preview: no sideways scroll');
};

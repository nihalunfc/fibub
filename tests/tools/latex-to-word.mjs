// #T1711 LaTeX to Word
import fs from 'node:fs';
import { createRequire } from 'node:module';
export const path = '/documents/latex-to-word/';
export default async ({ page, check, BASE }) => {
  const { unzipSync, strFromU8 } = createRequire(process.cwd() + '/package.json')('fflate');
  await page.goto(`${BASE}/documents/latex-to-word/`); await page.waitForFunction(() => document.querySelector('.l2w .l2w-stat')?.textContent.includes('equations'), null, { timeout: 15000 }).catch(() => {});
  check((await page.textContent('.l2w .l2w-stat')).includes('equations'), 'latex-to-word: stats line shows equations');
  await page.click('.l2w .l2w-tab[data-pane=pv]');
  check((await page.locator('.l2w-out h1').textContent()).includes('Short Note') && (await page.locator('.l2w-out table').count()) >= 1 && (await page.locator('.l2w-out math').count()) >= 3, 'latex-to-word: preview shows title, table and maths');
  await page.click('.l2w .l2w-tab[data-pane=ed]');
  await page.fill('.l2w .l2w-src', String.raw`\begin{document}\section{A}Euler: $e^{i\pi}+1=0$.\begin{equation}\int_0^1 x\,dx=\frac12\end{equation} Bad $\foo{x}$.\end{document}`);
  await page.waitForTimeout(700);
  check((await page.textContent('.l2w .l2w-wc')) === '1', 'latex-to-word: an unknown maths command gives one warning');
  await page.click('.l2w .l2w-tab[data-pane=pv]'); await page.fill('.l2w .l2w-fn', 'test-doc');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.l2w .l2w-docx')]);
  check(dl.suggestedFilename() === 'test-doc.docx', 'latex-to-word: file name test-doc.docx');
  const z = unzipSync(new Uint8Array(fs.readFileSync(await dl.path()))); const doc = strFromU8(z['word/document.xml']);
  check(!!z['word/styles.xml'] && (doc.match(/<m:oMath>/g) || []).length === 2 && doc.includes('<m:nary>') && doc.includes('<m:f>'), 'latex-to-word: the .docx has 2 real equations with a fraction and an integral');
  await page.click('.l2w .l2w-tab[data-pane=ed]'); await page.fill('.l2w .l2w-src', ''); await page.waitForTimeout(600);
  check((await page.textContent('.l2w .l2w-stat')).includes('Nothing to convert'), 'latex-to-word: empty input gives a friendly message');
};

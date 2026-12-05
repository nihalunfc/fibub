// #T1157 Essay outline maker
import { pathToFileURL } from 'node:url';
export const path = '/documents/essay-outline-maker/';
export default async ({ page, check, BASE }) => {
  const L = await import(pathToFileURL(process.cwd() + '/src/lib/docs/essay.ts').href);
  const b = L.budget(1000, 3, true);
  check(b.intro === 100 && b.counter === 100 && b.conclusion === 100 && b.bodies.join() === '234,233,233', 'essay-outline-maker: 1000 words, 3 bodies, counter: 100/234+233+233/100/100');
  const b2 = L.budget(1000, 3, false);
  check(b2.bodies.join() === '267,267,266' && b2.counter === 0, 'essay-outline-maker: no counter-argument: bodies 267+267+266');
  for (const [t, n, c] of [[777, 4, true], [1234, 5, false], [100, 3, true]]) { const x = L.budget(t, n, c); check(x.intro + x.counter + x.conclusion + x.bodies.reduce((s, v) => s + v, 0) === t, `essay-outline-maker: ${t} words splits to exactly ${t}`); }
  check(L.budget(50, 3, true) === null && L.budget(NaN, 3, true) === null, 'essay-outline-maker: under 100 words or NaN gives no budget');
  await page.goto(`${BASE}/documents/essay-outline-maker/`); await page.waitForTimeout(500);
  check((await page.textContent('.eo .eo-say')).includes('Budget for 1000 words: introduction 100, 3 body paragraphs 234 + 233 + 233, counter-argument 100, conclusion 100'), 'essay-outline-maker: page shows the 1000-word budget: ' + (await page.textContent('.eo .eo-say')));
  await page.selectOption('.eo .eo-n', '5');
  check((await page.locator('.eo .eo-bodies .eo-part').count()) === 5 && (await page.textContent('.eo .eo-say')).includes('200 + 200 + 200 + 200 + 200') === false, 'essay-outline-maker: 5 body paragraph boxes');
  check((await page.textContent('.eo .eo-say')).includes('140 + 140 + 140 + 140 + 140'), 'essay-outline-maker: 5 bodies of 140 each (700/5)');
  await page.uncheck('.eo .eo-counter');
  check((await page.textContent('.eo .eo-say')).includes('160 + 160 + 160 + 160 + 160') && await page.locator('.eo .eo-counter-sec.hide').count() === 1, 'essay-outline-maker: counter-argument off gives 160 each and hides its box');
  await page.fill('.eo [data-k="thesis"]', 'Later start times help students learn.');
  check((await page.textContent('.eo .eo-out')).includes('Thesis: Later start times help students learn.'), 'essay-outline-maker: outline shows the thesis');
  await page.fill('.eo [data-k="target"]', '0');
  check((await page.textContent('.eo .eo-say')).includes('at least 100 words') && !(await page.textContent('.eo')).includes('NaN'), 'essay-outline-maker: target 0 gives a message, no NaN');
  await page.fill('.eo [data-k="target"]', '-20');
  check((await page.textContent('.eo .eo-say')).includes('at least 100 words'), 'essay-outline-maker: negative target gives a message');
};

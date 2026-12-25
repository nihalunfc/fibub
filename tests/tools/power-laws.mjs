// #T1802 Power laws
export const path = '/science/power-laws/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/power-laws/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (v) => { await page.selectOption('.pw-ex', v); await page.waitForTimeout(2500); };
  const num = async (re, s = '.pw-facts') => Number((await txt(s)).match(re)?.[1]);
  // simulated power law, alpha = 2.5, n = 1000: exponent within 3 se
  const a0 = await num(/Exponent \(maximum likelihood\)([\d.]+)/);
  check(Math.abs(a0 - 2.5) < 0.15 && (await txt('.pw-facts')).includes('True exponent2.5'), `power-laws: simulated alpha 2.5 recovered (${a0})`);
  check((await txt('.pw-lr tbody')).includes('exponential') && (await txt('.pw-lr tbody')).includes('power law better'), 'power-laws: exponential rival is rejected on power-law data');
  check((await txt('.pw-verdict')).includes('continuous fit') && !(await txt('.pw')).includes('NaN'), 'power-laws: verdict reads and no NaN');
  // tap the plot
  await page.locator('.pw-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.pw-cv').boundingBox(); await page.mouse.click(b.x + b.width * 0.4, b.y + b.height * 0.4); await page.waitForTimeout(200);
  check(/is rank [\d,]+ of 1,000; /.test(await txt('.pw-read')), `power-laws: tapping the plot reads a point (${await txt('.pw-read')})`);
  await page.click('.pw-view [data-v="rank"]'); await page.waitForTimeout(300); check((await page.getAttribute('.pw-view [data-v="rank"]', 'aria-pressed')) === 'true', 'power-laws: rank-size view');
  await page.click('.pw-view [data-v="ccdf"]');
  // change the simulation
  await page.fill('.pw-a', '3'); await page.fill('.pw-n', '3000'); await page.dispatchEvent('.pw-n', 'change'); await page.waitForTimeout(2500);
  const a1 = await num(/Exponent \(maximum likelihood\)([\d.]+)/); check(Math.abs(a1 - 3) < 0.2 && (await txt('.pw-verdict')).includes('of 3,000 points'), `power-laws: alpha 3, n 3000 recovered (${a1})`);
  await page.selectOption('.pw-disc', '1'); await page.fill('.pw-xm', '4'); await page.dispatchEvent('.pw-xm', 'change'); await page.waitForTimeout(3000);
  check((await txt('.pw-verdict')).includes('whole-number fit') && Math.abs((await num(/Exponent \(maximum likelihood\)([\d.]+)/)) - 3) < 0.25, `power-laws: whole-number data use the discrete fit (${(await txt('.pw-verdict')).slice(0, 110)})`);
  await page.fill('.pw-a', '0.5'); await page.dispatchEvent('.pw-a', 'change'); await page.waitForTimeout(500); check(await page.locator('.pw-err').isVisible(), 'power-laws: exponent below 1 gives a message');
  // cities, Zipf, incomes
  await pick('1'); check((await txt('.pw-verdict')).includes('x_min = ') && (await num(/Exponent \(maximum likelihood\)([\d.]+)/)) > 1.7 && (await num(/Exponent \(maximum likelihood\)([\d.]+)/)) < 2.5, `power-laws: city tail found (${(await txt('.pw-verdict')).slice(0, 100)})`);
  await pick('2'); check((await page.getAttribute('.pw-view [data-v="rank"]', 'aria-pressed')) === 'true' && (await txt('.pw-verdict')).includes('whole-number fit'), 'power-laws: Zipf counts open in rank-size view as whole numbers');
  check(Math.abs((await num(/Exponent \(maximum likelihood\)([\d.]+)/)) - 2) < 0.3, 'power-laws: Zipf count exponent about 2');
  await pick('3'); check((await num(/Gini \(all numbers\)([\d.]+)/, '.pw-lzf')) > 0.3 && (await txt('.pw-lzf')).includes('For the 80/20 ruleα = 2.161'), `power-laws: incomes Gini and 80/20 exponent (${(await txt('.pw-lzf')).slice(0, 120)})`);
  // broken
  await pick('6'); check((await txt('.pw-lr tbody tr:first-child')).includes('cannot tell') && (await txt('.pw-verdict')).includes('Plausible'), `power-laws: log-normal data pass as a power law (${(await txt('.pw-lr tbody tr:first-child')).slice(-40)})`);
  await pick('7'); check((await txt('.pw-verdict')).includes('Cannot tell') && (await num(/Exponent \(maximum likelihood\)([\d.]+)/)) > 3.5, 'power-laws: exponential data give a steep, unconvincing exponent');
  await pick('8'); { const m = await num(/Exponent \(maximum likelihood\)([\d.]+)/), h = await num(/log-binned histogram([\d.]+)/); check(Math.abs(m - 2.5) < 0.15 && 2.5 - h > 0.25, `power-laws: least squares biased low (${h}) while MLE is ${m}`); }
  await pick('9'); check((await num(/± ([\d.]+)\./, '.pw-verdict')) > 0.2 && (await txt('.pw-verdict')).includes('Cannot tell'), 'power-laws: 25 points give a wide error bar and no verdict');
  // paste
  await pick('4'); check((await txt('.pw-verdict')).includes('Paste some numbers'), 'power-laws: empty paste box gives a prompt');
  await page.fill('.pw-text', '1 2 3'); await page.waitForTimeout(600); check(await page.locator('.pw-err').isVisible(), 'power-laws: three numbers give a message');
  // item 179: 10 numbers are enough to fit; between 10 and the trusted size the page warns instead of refusing
  const few = (n) => Array.from({ length: n }, (_, i) => Math.round(1000 * Math.pow(1 - ((i + 0.5) / n), -1 / 1.5))).join(' ');
  await page.fill('.pw-text', few(9)); await page.waitForTimeout(600);
  check(await page.locator('.pw-err').isVisible() && (await txt('.pw-err')).includes('At least 10'), 'power-laws: nine numbers are refused, naming the minimum of 10');
  await page.fill('.pw-text', few(29)); await page.waitForTimeout(3000);
  check(!(await page.locator('.pw-err').isVisible()) && (await txt('.pw-verdict')).includes('Few points') && /Exponent \(maximum likelihood\)[\d.]+/.test(await txt('.pw-facts')), `power-laws: 29 numbers are fitted with a few-points warning (${(await txt('.pw-verdict')).slice(0, 100)})`);
  await page.fill('.pw-text', few(10)); await page.waitForTimeout(3000);
  check(!(await page.locator('.pw-err').isVisible()) && (await txt('.pw-verdict')).includes('Only 10 points are in the tail'), 'power-laws: exactly 10 numbers are fitted, all of them the tail');
  const data = Array.from({ length: 400 }, (_, i) => Math.round(1000 * Math.pow(1 - ((i + 0.5) / 400), -1 / 1.5))).join(', ');
  await page.fill('.pw-text', data + ' abc 0'); await page.waitForTimeout(3000);
  check((await txt('.pw-verdict')).includes('400 numbers used, 1 words and 1 zeros') && Math.abs((await num(/Exponent \(maximum likelihood\)([\d.]+)/)) - 2.5) < 0.4, `power-laws: pasted numbers fitted (${(await txt('.pw-verdict')).slice(0, 130)})`);
  await page.selectOption('.pw-xmode', 'fix'); await page.fill('.pw-fix', '5000'); await page.waitForTimeout(2500); check((await txt('.pw-facts')).includes('x_min5000'), 'power-laws: typed x_min is used');
  await page.fill('.pw-fix', '1e12'); await page.waitForTimeout(1000); check(await page.locator('.pw-err').isVisible(), 'power-laws: x_min too high gives a message');
  await page.selectOption('.pw-xmode', 'auto');
  // text
  await pick('5'); const words = 'the of and to a in is it you that he was for on are with as his they'.split(' '); let t = ''; for (let i = 0; i < 60; i++) for (let k = 0; k < words.length; k++) if (i % (k + 1) === 0) t += words[k] + ' '; await page.fill('.pw-text', 'short text only'); await page.waitForTimeout(500);
  check(await page.locator('.pw-err').isVisible(), 'power-laws: a very short text gives a message');
  // bootstrap and downloads
  await pick('0'); await page.locator('.pw-boot').scrollIntoViewIfNeeded(); await page.click('.pw-boot'); await page.waitForFunction(() => /^p [=<] /.test(document.querySelector('.pw-bootr')?.textContent || ''), null, { timeout: 90000 });
  check(/p = 0\.\d+: the power law is not ruled out/.test(await txt('.pw-bootr')) || /p = 1: /.test(await txt('.pw-bootr')) || (await txt('.pw-bootr')).includes('not ruled out'), `power-laws: bootstrap does not rule out true power-law data (${await txt('.pw-bootr')})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pw-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'power-laws: CSV downloads');
  await page.locator('.pw-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: OUT + 'power-laws-375.png' });
};

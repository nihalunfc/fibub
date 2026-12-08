// #T1828 Atomic structure
export const path = '/science/atomic-structure/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/atomic-structure/`); await page.waitForSelector('.atc .at-out:not([hidden]) .at-tab tbody tr', { timeout: 20000 });
  const t = (c) => page.textContent('.atc ' + c), wait = async () => { await page.waitForTimeout(1200); await page.waitForFunction(() => !document.querySelector('.atc .at-big').textContent.includes('Calculating'), null, { timeout: 20000 }); };
  check((await t('.at-big')).startsWith('Ne: total energy −128.233 Ha'), 'atomic: neon default total energy -128.2 Ha (NIST LDA -128.233)');
  check((await t('.at-facts')).includes('1s2 2s2 2p6') && (await page.locator('.atc .at-tab tbody tr').count()) === 3, 'atomic: neon configuration and 3 subshells');
  check((await t('.at-tab')).includes('Slater') && (await t('.at-tab')).includes('5.85'), "atomic: Slater's rule Z* of Ne 2p is 5.85");
  await page.selectOption('.atc .at-z', '11'); await wait();
  check((await t('.at-facts')).includes('Next ionisation energy') && (await t('.at-facts')).includes('5.1'), 'atomic: sodium ionisation energy near 5.1 eV');
  await page.selectOption('.atc .at-z', '26'); await page.fill('.atc .at-q', '2'); await wait();
  check((await t('.at-facts')).includes('3d6') && !(await t('.at-facts')).includes('4s'), 'atomic: Fe2+ configuration loses 4s first');
  await page.fill('.atc .at-q', '30'); await page.waitForTimeout(700);
  check((await t('.at-err')).includes('Charge'), 'atomic: charge out of range gives a message');
  await page.fill('.atc .at-q', '0'); await page.fill('.atc .at-cfg', '2d3'); await page.waitForTimeout(1500);
  check((await t('.at-err')).includes('2d'), 'atomic: bad configuration gives a message');
  await page.fill('.atc .at-cfg', '1s2 2s2 2p5'); await wait();
  check((await t('.at-facts')).includes('1s2 2s2 2p5') && (await t('.at-facts')).includes('9 electrons'), 'atomic: custom configuration is used');
  await page.click('.atc .at-reset'); await wait();
  await page.selectOption('.atc .at-z', '2'); await page.selectOption('.atc .at-f', 'x23'); await wait();
  check((await t('.at-big')).startsWith('He: total energy −2.72363 Ha') && (await t('.at-facts')).includes('1.00000'), 'atomic: helium exchange-only energy -2.7236 and virial ratio 1');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.atc .at-csv')]); const f = OUT + 'at.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').includes('subshell,electrons'), 'atomic: CSV download');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.atc .dl button[data-f=pdf]')]); check((await d2.suggestedFilename()) === 'atomic-structure.pdf', 'atomic: PDF report');
  await page.click('.atc .at-scan'); await page.waitForSelector('.atc .at-sout:not([hidden])', { timeout: 60000 });
  check((await t('.at-sfacts')).includes('Root-mean-square'), 'atomic: ionisation scan H to Kr');
};

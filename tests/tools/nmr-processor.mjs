// #T1644 NMR processor
export const path = '/science/nmr-processor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/nmr-processor/`); await page.waitForTimeout(1500);
  const rows = async (s) => page.locator(`.np ${s} tbody tr`).allTextContents();
  const txt = async (s) => (await page.textContent(`.np ${s}`)).trim();
  const pk = await rows('.np-ptab');
  check(pk.length === 8 && pk.some((r) => r.startsWith('2.050')) && pk.some((r) => r.startsWith('4.111')) && pk.some((r) => r.startsWith('1.260')), 'nmr-processor: example shows eight peaks incl. 2.050, 4.111 and 1.260 ppm');
  check(/-3[0-5]/.test(await page.inputValue('.np [data-k="ph0n"]')), 'nmr-processor: automatic phase found about -32 degrees on open');
  await page.locator('.np-auto').scrollIntoViewIfNeeded(); await page.click('.np-auto'); await page.waitForTimeout(300);
  let it = await rows('.np-itab');
  check(it.length === 3, 'nmr-processor: three integral regions found');
  await page.fill('.np [data-k="nreg"]', '2'); await page.fill('.np [data-k="nval"]', '3'); await page.waitForTimeout(400);
  it = await rows('.np-itab');
  const rel = await page.locator('.np .np-itab tbody tr td:nth-child(5)').allTextContents();
  check(rel.join() === '2.02,3.00,3.00', 'nmr-processor: relative integrals 2.02 : 3.00 : 3.00 (quartet, singlet, triplet) after setting the singlet to 3');
  // reference shift: move 2.050 to 2.100
  await page.fill('.np [data-k="refFrom"]', '2.05'); await page.fill('.np [data-k="refTo"]', '2.10'); await page.click('.np-ref'); await page.waitForTimeout(400);
  check((await rows('.np-ptab')).some((r) => r.startsWith('2.100')), 'nmr-processor: reference moves the 2.050 peak to 2.100 ppm');
  // edge: bad frequency gives a message, no NaN
  await page.fill('.np [data-k="sf"]', '0'); await page.waitForTimeout(500);
  check((await txt('.np-err')).includes('above 0') && !(await page.textContent('.np')).includes('NaN'), 'nmr-processor: frequency 0 gives a message, no NaN');
  await page.fill('.np [data-k="sf"]', '400'); await page.waitForTimeout(500);
  // paste: a tiny FID
  const lines = Array.from({ length: 256 }, (_, i) => `${(1000 * Math.exp(-i / 60) * Math.cos(i * 0.3)).toFixed(3)} ${(1000 * Math.exp(-i / 60) * Math.sin(i * 0.3)).toFixed(3)}`).join('\n');
  await page.fill('.np .np-paste', lines); await page.click('.np-use'); await page.waitForTimeout(800);
  check((await txt('.np-note')).includes('256 complex points') && (await rows('.np-ptab')).length >= 1, 'nmr-processor: pasted two-column FID is read and gives a peak');
  await page.fill('.np .np-paste', '1 2\n3 4'); await page.click('.np-use'); await page.waitForTimeout(200);
  check((await txt('.np-err')).includes('fewer than 4'), 'nmr-processor: too short a paste gives a plain message');
};

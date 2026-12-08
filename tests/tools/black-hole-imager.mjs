// #T1358 Black hole imager
export const path = '/science/black-hole-imager/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/black-hole-imager/`, { timeout: 180000 }); await page.waitForSelector('.bhi .bh-stop[hidden]', { state: 'attached', timeout: 120000 }); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.bhi ' + c), done = async () => { await page.waitForTimeout(400); await page.waitForSelector('.bhi .bh-stop[hidden]', { state: 'attached', timeout: 120000 }); await page.waitForTimeout(300); };
  const lit = () => page.evaluate(() => { const c = document.querySelector('.bhi .bh-c1'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++; return n / (c.width * c.height); });
  check((await lit()) > 0.03, 'black-hole-imager: default image has a lit disk');
  check((await t('.bh-facts')).includes('µas') && (await t('.bh-facts')).includes('39.'), 'black-hole-imager: M87* shadow is about 39 microarcseconds across (' + (await t('.bh-facts')).slice(0, 120) + ')');
  await page.selectOption('.bhi .bh-src', 'sgra'); await page.waitForTimeout(300);
  check(/5\.\d+ µas/.test(await t('.bh-facts')), 'black-hole-imager: Sgr A* angular scale shows');
  await page.selectOption('.bhi .bh-pre', '4'); await done();
  check((await lit()) > 0.03 && (await t('.bh-facts')).includes('2.'), 'black-hole-imager: spinning hole example renders (ISCO below 3)');
  await page.fill('.bhi .bh-a', '2'); await page.click('.bhi .bh-run'); await page.waitForTimeout(500);
  check((await t('.bh-err')).length > 5, 'black-hole-imager: spin above 0.998 gives a friendly message');
  await page.fill('.bhi .bh-a', '0'); await page.selectOption('.bhi .bh-res', '128'); await page.click('.bhi .bh-run'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bhi .bh-png1')]); const f = OUT + 'bh.png'; await d.saveAs(f); check(readFileSync(f).length > 1000, 'black-hole-imager: PNG download'); }
};

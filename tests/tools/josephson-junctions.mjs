// #T2022 Josephson junctions
export const path = '/science/josephson-junctions/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.jjn ';
  const txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}/science/josephson-junctions/`); await page.waitForTimeout(3500);
  { const t = await txt('.jj-facts'); check(t.includes('3.95') && t.includes('Stewart-McCumber') && t.includes('Plasma frequency'), `jj: default junction numbers (${t.slice(0, 120)})`); }
  { const t = await txt('.jj-ivfacts'); check(t.includes('Hysteresis') && t.includes('yes'), `jj: underdamped junction shows hysteresis (${t.slice(0, 160)})`); }
  check(await page.isVisible(R + '.jj-f1') && await page.isVisible(R + '.jj-f5'), 'jj: I-V and SQUID plots drawn');
  { const t = await txt('.jj-wfacts'); check(t.includes('0.05993') || t.includes('0.0599'), `jj: barrier at i = 0.9 is 0.0599 EJ (${t.slice(0, 80)})`); }
  { const t = await txt('.jj-mfacts'); check(t.includes('0.66') || t.includes('0.67'), `jj: SQUID modulation depth about 2/3 at betaL = 0.5 (${t.slice(0, 200)})`); }
  // overdamped example
  await page.selectOption(R + '.jj-pre', 'over'); await page.waitForTimeout(4500);
  { const t = await txt('.jj-ivfacts'); check(t.includes('no') && !t.includes('yes'), `jj: overdamped junction has no hysteresis (${t.slice(0, 120)})`); }
  // Shapiro
  await page.selectOption(R + '.jj-pre', 'shapiro'); await page.waitForTimeout(500);
  await page.click(R + '.jj-srun'); await page.waitForSelector(R + '.jj-srun:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(500);
  { const t = await txt('.jj-sfacts'); check(t.includes('Step n = 1') && t.includes('20.678'), `jj: Shapiro step unit 20.678 uV at 10 GHz and step 1 found (${t.slice(0, 160)})`); }
  // edge: bad input
  await page.fill(R + '.jj-ic', '-3'); await page.waitForTimeout(600);
  check((await txt('.jj-err')).includes('Ic') && !(await page.textContent('body')).includes('NaN'), 'jj: friendly message for a negative Ic, no NaN');
  await page.selectOption(R + '.jj-pre', 'hyst'); await page.waitForTimeout(3500);
  { await page.locator(R + '.jj-csv1').scrollIntoViewIfNeeded(); const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.jj-csv1')]); const f = OUT + 'jj.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0] === 'direction,I_uA,V_uV' && rows.length > 90, `jj: I-V CSV (${rows.length} rows)`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=png]')]); check(d.suggestedFilename() === 'josephson-junctions.png', 'jj: report image download'); }
};

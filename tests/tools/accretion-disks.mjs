// #T1746 Accretion disks
export const path = '/science/accretion-disks/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/accretion-disks/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.adk ' + c), wait = () => page.waitForTimeout(300);
  check((await t('.ad-big')).includes('70200 K') || (await t('.ad-big')).includes('7.02 × 10⁴ K') || /hottest ring 7\d{4}|7\.0\d × 10⁴/.test(await t('.ad-big')), 'accretion-disks: quasar example hottest ring about 70,000 K');
  { const f = await t('.ad-facts'); check(f.includes('5.72 %') && f.includes('0.388') && f.includes('9.55'), 'accretion-disks: efficiency, accretion rate and hottest-ring radius match scipy-checked values'); }
  check(await page.isVisible('.adk .ad-f1') && await page.isVisible('.adk .ad-f2') && (await t('.ad-zt')).includes('Inner'), 'accretion-disks: figures and zone table show');
  await page.selectOption('.adk .ad-pre', 'spin'); await wait();
  check((await t('.ad-facts')).includes('15.6 %'), 'accretion-disks: spin 0.9 gives 15.6 % efficiency');
  await page.selectOption('.adk .ad-pre', 'cv'); await wait();
  { const f = await t('.ad-facts'); check(f.includes('GM/(2Rc²)') || f.includes('half the infall'), 'accretion-disks: white dwarf uses the star surface') ; check(await page.isHidden('.adk .ad-f3'), 'accretion-disks: no spin chart for a star'); }
  await page.selectOption('.adk .ad-pre', 'agn'); await page.fill('.adk .ad-a', '1.5'); await wait();
  check((await t('.ad-err')).includes('Spin'), 'accretion-disks: friendly message for a spin above 0.998');
  await page.fill('.adk .ad-a', '0'); await page.fill('.adk .ad-v', '5'); await wait();
  check((await t('.ad-warn')).includes('not thin'), 'accretion-disks: warns when the thin-disk model fails');
  await page.fill('.adk .ad-v', '0.1'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.adk .ad-csv1')]); const f = OUT + 'ad.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 161 && r[0].startsWith('frequency_Hz'), 'accretion-disks: spectrum CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.adk .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'accretion-disk.pdf', 'accretion-disks: PDF report'); }
};

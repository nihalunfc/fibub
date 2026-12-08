// #T2214 Electric double layer
export const path = '/science/electric-double-layer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/electric-double-layer/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  check((await txt('.ed-facts')).includes('0.9622 nm') && (await txt('.ed-facts')).includes('4.211 µC/cm²') && (await txt('.ed-facts')).includes('109.3 µF/cm²'), `electric-double-layer: 0.1 M NaCl at 50 mV (${(await txt('.ed-facts')).slice(0, 200)})`);
  await page.selectOption('.ed-ex', '2'); await page.waitForTimeout(500);
  check((await txt('.ed-facts')).includes('−58.96 mV') || (await txt('.ed-facts')).includes('-58.96 mV'), `electric-double-layer: CaCl2 with Stern layer (${(await txt('.ed-facts')).slice(0, 260)})`);
  check((await txt('.ed-dread')).includes('26.14 kT'), `electric-double-layer: DLVO barrier (${await txt('.ed-dread')})`);
  check((await txt('.ed-ccc')).includes('124.5 mM'), `electric-double-layer: CCC table (${(await txt('.ed-ccc')).slice(0, 120)})`);
  check((await txt('.ed-act')).includes('0.8214'), `electric-double-layer: Davies gamma at I = 0.05 (${(await txt('.ed-act')).slice(0, 160)})`);
  await page.fill('.ed-c', '0'); await page.waitForTimeout(300);
  check(await page.locator('.ed-err').isVisible() && !(await txt('.ed')).includes('NaN'), 'electric-double-layer: zero salt gives a message');
  await page.selectOption('.ed-ex', '0'); await page.waitForTimeout(300);
  check((await txt('.ed-mob')).includes('−2.24') || (await txt('.ed-mob')).includes('-2.24'), `electric-double-layer: Henry mobility (${(await txt('.ed-mob')).slice(0, 160)})`);
  const dl = page.waitForEvent('download'); await page.click('.ed-csv'); check((await dl).suggestedFilename().endsWith('.csv'), 'electric-double-layer: CSV downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.ed-dpng'); check((await dl2).suggestedFilename().endsWith('.png'), 'electric-double-layer: PNG downloads');
};

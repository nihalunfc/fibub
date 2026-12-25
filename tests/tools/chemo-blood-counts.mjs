// #T2236 Blood counts during chemotherapy
export const path = '/documents/chemo-blood-counts/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.cbc ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  // WBC 3200 per µL with 45 % neutrophils: ANC = 3.2 x 45 % = 1.44 x10^9/L, CTCAE grade 2.
  await page.fill(R + '.cbc-date', '2027-01-15'); await page.fill(R + '.cbc-wbc', '3200'); await page.fill(R + '.cbc-pct', '45'); await page.fill(R + '.cbc-hb', '112'); await page.selectOption(R + '.cbc-hbu', 'gl'); await page.fill(R + '.cbc-plt', '180'); await page.click(R + '.cbc-add'); await page.waitForTimeout(300);
  check((await txt('.cbc-msg')).includes('3.2 × 45 % = 1.44') && (await txt('.cbc-big')).startsWith('Neutrophils 1.4 ×10⁹/L'), 'blood counts: ANC from WBC and %');
  check((await txt('.cbc-plain')).startsWith('Moderate neutropenia (grade 2)') && (await txt('.cbc-tab')).includes('11.2G1'), 'blood counts: grades (ANC G2, Hb 11.2 g/dL G1)');
  await page.fill(R + '.cbc-date', '2027-01-20'); await page.fill(R + '.cbc-neu', '0.4'); await page.click(R + '.cbc-add'); await page.waitForTimeout(300);
  check((await txt('.cbc-plain')).startsWith('Severe neutropenia') && (await txt('.cbc-tab')).includes('0.4G4'), 'blood counts: ANC 0.4 is grade 4');
  check(await page.evaluate(() => !localStorage.getItem('fibub-blood-counts-v1')), 'blood counts: nothing stored unless asked');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.cbc-csv')]); const f = OUT + 'cbc.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows.length === 3 && rows[1].startsWith('2027-01-15,3.20,1.44,11.2,180'), 'blood counts: CSV'); }
  await page.click(R + '.cbc-ex'); await page.waitForTimeout(300);
  check((await page.locator(R + '.cbc-tab tbody tr').count()) === 5, 'blood counts: example with 5 tests');
  await page.fill(R + '.cbc-wbc', '2'); await page.fill(R + '.cbc-neu', '3'); await page.click(R + '.cbc-add'); await page.waitForTimeout(200);
  check((await txt('.cbc-msg')).includes('looks wrong'), 'blood counts: neutrophils above white cells');
};

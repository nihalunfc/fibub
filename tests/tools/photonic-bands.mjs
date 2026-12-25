// #T1387 Photonic bands
export const path = '/science/photonic-bands/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/photonic-bands/`);
  const done = async () => { await page.waitForFunction(() => /Done/.test(document.querySelector('.pbn .pb-status')?.textContent || ''), null, { timeout: 90000 }); await page.waitForTimeout(200); };
  const t = (c) => page.textContent('.pbn ' + c);
  await done();
  let f = await t('.pb-facts');
  check(/TM gap, bands 1–2/.test(f) && /0\.32\d+ to 0\.44\d+/.test(f) && /31\.\d %/.test(f), `photonic-bands: alumina rods give the TM gap 0.32 to 0.44, 31 % (${f.slice(0, 90)})`);
  check(await page.isVisible('.pbn .pb-f1'), 'photonic-bands: band structure figure shows');
  await page.selectOption('.pbn .pb-pre', 'holes'); await page.waitForTimeout(400); await done();
  f = await t('.pb-facts');
  check(/TE gap, bands 1–2/.test(f), `photonic-bands: triangular air holes give a TE gap (${f.slice(0, 80)})`);
  await page.selectOption('.pbn .pb-pre', 'bragg'); await page.waitForTimeout(400); await done();
  f = await t('.pb-facts');
  check(f.includes('Largest difference from exact') && /Gap 1–2/.test(f), 'photonic-bands: 1D stack shows its gaps and the difference from the exact result');
  await page.selectOption('.pbn .pb-pre', 'alumina'); await page.waitForTimeout(400); await done();
  await page.fill('.pbn .pb-r', '0.9'); await page.waitForTimeout(1200);
  check((await t('.pb-err')).includes('Radius'), 'photonic-bands: radius too large gives a plain message');
  await page.fill('.pbn .pb-r', '0.2'); await page.waitForTimeout(1200); await done();
  await page.click('.pbn .pb-field'); await page.waitForFunction(() => !document.querySelector('.pbn .pb-f3')?.hidden, null, { timeout: 60000 });
  check(await page.isVisible('.pbn .pb-f3'), 'photonic-bands: field pattern shows');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pbn .pb-csv')]); const p = OUT + 'pb.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8').trim().split('\n'); check(r[0].startsWith('k_distance,TM_band1') && r.length > 40, 'photonic-bands: CSV download'); }
};

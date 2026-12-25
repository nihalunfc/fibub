// #T1748 Stellar oscillations
export const path = '/science/asteroseismology/';
export default async ({ page, check, OUT, BASE, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/asteroseismology/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.asek ' + c), wait = (ms = 600) => page.waitForTimeout(ms);
  check((await t('.as-big')).startsWith('1.16 ± 0.091 M☉, 6.30 ± 0.19 R☉'), 'asteroseismology: scaling relations give 1.16 M and 6.30 R (numpy values)');
  check((await t('.as-sfacts')).includes('log g = 2.903'), 'asteroseismology: log g from numax and Teff');
  { const r = await t('.as-res'); const m = /ν_max = ([\d.]+) µHz, Δν = ([\d.]+)/.exec(r); check(m && Math.abs(+m[1] - 100) < 5 && Math.abs(+m[2] - 9.2) < 0.3, `asteroseismology: simulated giant numax and delta nu recovered (${r})`); }
  check(await page.isVisible('.asek .as-c1') && await page.isVisible('.asek .as-c2') && (await t('.as-dpi')).startsWith('ΔΠ₁ = 79') , 'asteroseismology: spectrum, echelle and period spacing (about 80 s) show');
  await page.fill('.asek .as-nm', '3090'); await page.fill('.asek .as-dn', '135.1'); await page.fill('.asek .as-T', '5772'); await wait(200);
  check((await t('.as-big')).startsWith('1 ± ') || (await t('.as-big')).startsWith('1.00 ±') || (await t('.as-big')).includes('1 M☉') || /^1(\.0+)? ± /.test(await t('.as-big')), 'asteroseismology: solar values give one solar mass');
  await page.fill('.asek .as-dn', '-3'); await wait(200);
  check((await t('.as-serr')).includes('above 0'), 'asteroseismology: friendly message for a negative delta nu');
  await page.selectOption('.asek .as-src', 'own'); await wait(300);
  check((await t('.as-err')).includes('Paste or open'), 'asteroseismology: asks for data when none is pasted');
  // a made-up light curve with one clean 50 uHz oscillation, 60 s cadence not needed: 10 min for 20 days
  let rows = 'time_d,flux\n'; for (let i = 0; i < 2880; i++) { const ti = i * 10 / 1440; rows += `${ti.toFixed(5)},${(5 * Math.sin(2 * Math.PI * 50e-6 * ti * 86400) + 0.3 * Math.sin(i * 12.9898) ).toFixed(4)}\n`; }
  writeFileSync(OUT + 'as-lc.csv', rows); await page.setInputFiles('.asek .dfb-in', OUT + 'as-lc.csv'); await page.fill('.asek .as-f0', '10'); await page.fill('.asek .as-f1', '200'); await wait(2500);
  check((await t('.as-info')).startsWith('2,880 points over'), 'asteroseismology: opens a file and reports its cadence');
  await page.fill('.asek .as-f1', '2000'); await wait(1200);
  check((await t('.as-err')).includes('Nyquist'), 'asteroseismology: friendly message above the Nyquist frequency');
  await page.fill('.asek .as-f1', '200'); await page.fill('.asek .as-in', 'time,flux\n0,1\n1,2'); await wait(1000);
  check((await t('.as-err')).includes('at least 20'), 'asteroseismology: friendly message for too little data');
  await page.selectOption('.asek .as-src', 'sim'); await wait(5000);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.asek .as-csv')]); const f = OUT + 'as.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 1000 && r[0].startsWith('frequency_uHz'), 'asteroseismology: spectrum CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.asek .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'stellar-oscillations.pdf', 'asteroseismology: PDF report'); }
};

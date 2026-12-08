// #T2033 Free energy methods
export const path = '/science/free-energy-methods/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/free-energy-methods/`); await page.waitForFunction(() => /exact/.test(document.querySelector('.fe .fe-big')?.textContent || ''), null, { timeout: 120000 });
  const big = () => page.textContent('.fe .fe-big'), facts = async () => (await page.textContent('.fe .fe-facts')).replace(/\s+/g, ' ');
  { const m = /Barrier ([\d.]+) \(exact ([\d.]+)\)/.exec(await big()); check(!!m && Math.abs(+m[1] - 5) < 0.3 && Math.abs(+m[2] - 5) < 0.05, 'free-energy-methods: default umbrella run recovers the 5 kT barrier'); }
  check(/RMS error vs exact0\.\d+/.test(await facts()) && !/NaN|undefined/.test(await facts()), 'free-energy-methods: default facts show an RMS error and no NaN');
  await page.selectOption('.fe .fe-pre', '3'); await page.waitForFunction(() => /BAR/.test(document.querySelector('.fe .fe-big').textContent), null, { timeout: 120000 });
  { const m = /by BAR \(exact ([\d.]+)\)/.exec(await big()); check(!!m && Math.abs(+m[1] - 0.34657) < 1e-4, 'free-energy-methods: stiffening a spring has exact free energy (1/2) ln 2 = 0.3466'); }
  { const f = await facts(); const v = (n) => +new RegExp(n + '([\\d.]+)').exec(f)[1]; check(Math.abs(v('BAR') - 0.3466) < 0.03 && Math.abs(v('TI \\(trapezoid\\)') - 0.3466) < 0.03, 'free-energy-methods: BAR and TI agree with the exact value within 0.03'); }
  await page.selectOption('.fe .fe-pre', '4'); await page.waitForFunction(() => /mean work/.test(document.querySelector('.fe .fe-big').textContent), null, { timeout: 120000 });
  { const m = /Delta F = ([\d.]+) \(exact ([\d.]+)\); mean work ([\d.]+)/.exec(await big()); check(!!m && Math.abs(+m[1] - 3) < 0.3 && Math.abs(+m[2] - 3) < 1e-3 && +m[3] > 3, 'free-energy-methods: Jarzynski pull gives dF near 3 with mean work above it'); }
  await page.selectOption('.fe .fe-pre', '5'); await page.waitForFunction(() => /RMS error/.test(document.querySelector('.fe .fe-big').textContent), null, { timeout: 120000 });
  check(/Barrier [\d.]+ \(exact [\d.]+\), RMS error 0\.\d+/.test(await big()), 'free-energy-methods: metadynamics shows a barrier and an error');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fe .fe-csv')]); const f = OUT + 'fe.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 100 && r[0] === 'x,F_estimate,F_exact,bias', 'free-energy-methods: CSV download'); }
  await page.click('.fe .fe-tabs button[data-m=um]'); await page.fill('.fe .fe-um-n', '1'); await page.click('.fe .fe-run'); await page.waitForTimeout(500);
  check(/windows/.test(await page.textContent('.fe .fe-merr')) && !/NaN/.test(await page.textContent('.fe .fe-merr')), 'free-energy-methods: one window gives a friendly message');
  await page.fill('.fe .fe-um-n', '9'); await page.fill('.fe .fe-kT', '-1'); await page.waitForTimeout(300);
  check(/kT must be above 0/.test(await page.textContent('.fe .fe-err')), 'free-energy-methods: negative kT gives a message');
};

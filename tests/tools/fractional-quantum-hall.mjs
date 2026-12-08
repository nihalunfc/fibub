// #T2211 Fractional quantum Hall
export const path = '/science/fractional-quantum-hall/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.fqh ';
  const txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}/science/fractional-quantum-hall/`);
  await page.waitForFunction(() => (document.querySelector('.fqh .fq-efacts')?.textContent ?? '').includes('Laughlin'), null, { timeout: 60000 });
  { const t = await txt('.fq-facts'); check(t.includes('77438.4') && t.includes('12.41'), `fqh: 1/3 plateau 77438.4 ohm at 12.41 T (${t.slice(0, 120)})`); }
  { const t = await txt('.fq-efacts'); check(t.includes('338') && t.includes('3.871635') && t.includes('0.9964'), `fqh: N = 6 ED energy and Laughlin overlap (${t.slice(0, 200)})`); }
  { const t = await txt('.fq-pfacts'); check(t.includes('0.4781'), `fqh: V1 at 2S = 15 (${t.slice(0, 80)})`); }
  await page.waitForFunction(() => (document.querySelector('.fqh .fq-mfacts')?.textContent ?? '').includes('Energy per particle'), null, { timeout: 60000 });
  { const t = await txt('.fq-mfacts'); const v = Number((t.replace(/−/g, '-').match(/Energy per particle(-?[\d.]+)/) || [])[1]); check(v < -0.41 && v > -0.43, `fqh: Laughlin MC N = 20 energy about -0.42 (${v})`); }
  // 2/5 with N = 8
  await page.selectOption(R + '.fq-state', '2/5'); await page.fill(R + '.fq-en', '8');
  await page.waitForFunction(() => (document.querySelector('.fqh .fq-efacts')?.textContent ?? '').includes('910 states'), null, { timeout: 60000 });
  { const t = await txt('.fq-efacts'); check(t.includes('L = 0') && t.includes('7.47'), `fqh: 2/5, N = 8 ground state L = 0 (${t.slice(0, 160)})`); }
  // edge: odd N for 2/5
  await page.fill(R + '.fq-en', '7'); await page.waitForTimeout(800);
  check((await txt('.fq-efacts')).includes('whole number') && !(await page.textContent('body')).includes('NaN'), 'fqh: friendly message for odd N at 2/5');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.fq-csv2')]); const f = OUT + 'fqh.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0] === 'r_over_l,g' && rows.length > 100, `fqh: g(r) CSV (${rows.length} rows)`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=png]')]); check(d.suggestedFilename() === 'fractional-quantum-hall.png', 'fqh: report image download'); }
};

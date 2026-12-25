// #T1654 Shock tube
export const path = '/science/shock-tube/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/shock-tube/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.st ' + c), wait = () => page.waitForTimeout(700);
  check((await t('.st-facts')).includes('0.303130') && (await t('.st-facts')).includes('0.927453'), 'shock-tube: Sod star pressure and velocity (scipy values)');
  check((await t('.st-big')).startsWith('Mean density error 0.002'), 'shock-tube: default error is shown');
  check((await t('.st-wavetab')).includes('shock moving at 1.7522') && (await t('.st-cmp')).includes('Roe'), 'shock-tube: waves and scheme comparison');
  await page.selectOption('.st .st-pre', 'toro2'); await wait();
  check((await t('.st-facts')).includes('Gas speed in the middle') && (await t('.st-wavetab')).includes('rarefaction'), 'shock-tube: 123 problem shows two rarefactions');
  await page.selectOption('.st .st-pre', 'sod'); await page.selectOption('.st .st-lim', 'none'); await wait();
  check(/Mean density error 0\.01/.test(await t('.st-big')), 'shock-tube: first order is less accurate');
  await page.fill('.st .st-pl', '-1'); await wait();
  check((await t('.st-err')).includes('Pressures must be above 0'), 'shock-tube: friendly message for negative pressure');
  await page.selectOption('.st .st-pre', 'sod'); await wait();
  await page.fill('.st .st-g', '1.4'); await page.check('.st .st-walls'); await page.fill('.st .st-t', '0.6'); await wait();
  check((await t('.st-note')).includes('reflected') && (await t('.st-facts')).includes('100 %'), 'shock-tube: closed tube conserves mass and drops the exact curve');
  await page.click('.st .st-mode button[data-m=burgers]'); await wait();
  check((await t('.st-big')).startsWith('Mean error') && (await t('.st-cmp')).includes('Lax-Wendroff'), 'shock-tube: Burgers mode');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.st .st-csv')]); const f = OUT + 'st.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 201 && r[0] === 'x,u,u_exact', 'shock-tube: CSV download'); }
};

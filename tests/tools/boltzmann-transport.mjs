// #T2017 Boltzmann transport
export const path = '/science/boltzmann-transport/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/boltzmann-transport/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.bt ' + c), wait = () => page.waitForTimeout(500);
  check((await t('.bt-big')).includes('S = −') && (await t('.bt-big')).includes('zT = ') && (await t('.bt-facts')).includes('Lorenz number'), 'boltzmann-transport: default n-type semiconductor shows S, sigma and zT');
  await page.selectOption('.bt .bt-pre', 'semip'); await wait();
  check(/S = [0-9]/.test(await t('.bt-big')), 'boltzmann-transport: p-type preset gives a positive Seebeck coefficient');
  await page.selectOption('.bt .bt-pre', 'metal'); await wait();
  { const f = await t('.bt-facts'); check(/Lorenz number2\.4\d/.test(f) && /Hall coefficient−7\.3/.test(f), 'boltzmann-transport: free-electron metal gives the Sommerfeld Lorenz number 2.44 and R_H = -1/(ne)'); }
  await page.selectOption('.bt .bt-pre', 'tb2'); await wait();
  check((await t('.bt-big')).includes('S = ') && (await t('.bt-facts')).includes('Hall coefficient'), 'boltzmann-transport: square lattice shows a Hall coefficient');
  await page.fill('.bt .bt-T', '5'); await wait();
  check((await t('.bt-err')).includes('Too cold'), 'boltzmann-transport: friendly message when too cold for the grid');
  await page.fill('.bt .bt-T', '300'); await page.fill('.bt .bt-fill', '2.5'); await wait();
  check((await t('.bt-err')).includes('between 0 and 2'), 'boltzmann-transport: bad filling message');
  await page.selectOption('.bt .bt-pre', 'semi'); await wait();
  await page.click('.bt .bt-run'); await page.waitForSelector('.bt .bt-csv:not([hidden])', { timeout: 60000 });
  check(await page.isVisible('.bt .bt-fig1') && await page.isVisible('.bt .bt-fig2'), 'boltzmann-transport: sweep draws two figures');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bt .bt-csv')]); const f = OUT + 'bt.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 20 && r[0].startsWith('fermi_level_eV'), 'boltzmann-transport: sweep CSV'); }
  check((await t('.bg-facts')).includes('ρ at 300 K'), 'boltzmann-transport: Bloch-Gruneisen resistivity facts');
};

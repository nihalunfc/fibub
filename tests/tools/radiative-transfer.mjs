// #T1502 Radiative transfer
export const path = '/science/radiative-transfer/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/radiative-transfer/`); await page.waitForTimeout(3000);
  const t = (c) => page.textContent('.rtt ' + c);
  const g = await t('.rt-gfacts');
  check(/4682/.test(g) && /4854/.test(g) && /0\.5773/.test(g), `radiative-transfer: Sun example shows the exact and Eddington surface temperatures and q(0) (${g.slice(0, 120)})`);
  const l = await t('.rt-lfacts'); check(/0\.4988/.test(l) && /0\.62/.test(l), `radiative-transfer: grey limb darkening I(0.2)/I(1) = 0.4988, u = 0.627 (${l.slice(0, 140)})`);
  check(/0\.0998/.test(await t('.rt-sfacts')), 'radiative-transfer: scattering S(0)/B is 0.0999 for eps 0.01');
  const n = await t('.rt-lnfacts'); check(/0\.4760|0\.476/.test(n) && /1\.756/.test(n) && /4\.83/.test(n), `radiative-transfer: line example central residual 0.476, W 1.756 Doppler widths, 4.83 pm (${n.slice(0, 160)})`);
  check((await page.isVisible('.rtt .rt-f1')) && (await page.isVisible('.rtt .rt-f5')), 'radiative-transfer: figures draw');
  await page.selectOption('.rtt .rt-lpre', 'sat'); await page.waitForTimeout(1500);
  check(/saturating|damping/.test(await t('.rt-lnfacts')), 'radiative-transfer: the saturated line example changes the regime');
  await page.fill('.rtt .rt-eps', '5'); await page.waitForTimeout(1200);
  { const e = await t('.rt-err'); check(/between 0\.0001 and 1/.test(e) && !e.includes('NaN'), 'radiative-transfer: eps = 5 gives a plain message'); }
  await page.fill('.rtt .rt-eps', '0.01'); await page.waitForTimeout(1000);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rtt .rt-csv')]); const p = OUT + 'rt.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8'); check(r.includes('# grey') && r.includes('# cog') && r.split('\n').length > 200, 'radiative-transfer: CSV download'); }
};

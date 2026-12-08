// #T2221 Sedov-Taylor blast
export const path = '/science/sedov-taylor/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/sedov-taylor/`);
  const t = (c) => page.textContent('.sdt ' + c);
  await page.waitForFunction(() => document.querySelector('.sdt .sd-big')?.textContent.startsWith('At'), null, { timeout: 60000 });
  check((await t('.sd-big')).includes('9.4') && (await t('.sd-pinfo')).includes('ξ₀ = 1.15167'), 'sedov-taylor: Type Ia at 5000 yr is at about 9.5 pc and xi0 = 1.15167 (' + (await t('.sd-big')) + ')');
  check((await t('.sd-tres')).includes('16.3 kilotons'), 'sedov-taylor: Trinity data give 16.3 kt (' + (await t('.sd-tres')).slice(0, 140) + ')');
  await page.fill('.sdt .sd-g', '1.4'); await page.waitForTimeout(800);
  check((await t('.sd-pinfo')).includes('ξ₀ = 1.03278'), 'sedov-taylor: gamma = 1.4 gives xi0 = 1.03278 (' + (await t('.sd-pinfo')).slice(0, 40) + ')');
  await page.fill('.sdt .sd-n', '-3'); await page.waitForTimeout(600);
  check((await t('.sd-err')).includes('Density'), 'sedov-taylor: negative density gives a friendly message');
  await page.selectOption('.sdt .sd-pre', 'ia'); await page.waitForTimeout(500);
  await page.waitForFunction(() => /Done/.test(document.querySelector('.sdt .sd-hprog')?.textContent ?? ''), null, { timeout: 60000 }).catch(() => {});
  check(/shock is at r = 1\.1[5-9]/.test(await t('.sd-hinfo')), 'sedov-taylor: hydro run puts the shock near 1.15 (' + (await t('.sd-hinfo')).slice(0, 90) + ')');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sdt .sd-csv')]); const f = OUT + 'sdt.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('age_yr,radius_pc'), 'sedov-taylor: CSV downloads');
};

// #T2115 Frustrated magnets
export const path = '/science/frustrated-magnets/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/frustrated-magnets/`, { timeout: 240000 });
  const t = (c) => page.textContent('.frm ' + c);
  await page.waitForFunction(() => document.querySelector('.frm .fm-out:not([hidden]) .fm-big')?.textContent.replace(/\u2212/g, '-').includes('-11.2284'), null, { timeout: 120000 });
  check((await t('.fm-big')).includes('16 spins') && (await t('.fm-facts')).includes('0.5786'), 'frustrated-magnets: default 4x4 square gives E0 = -11.2285 and spin gap 0.5786');
  await page.selectOption('.frm .fm-pre', '5'); await page.waitForFunction(() => document.querySelector('.frm .fm-big')?.textContent.replace(/\u2212/g, '-').includes('-5.4448'), null, { timeout: 90000 });
  check((await t('.fm-facts')).includes('flat band'), 'frustrated-magnets: kagome 12 gives E0 = -5.4449 and a flat classical band');
  await page.selectOption('.frm .fm-pre', '1'); await page.waitForFunction(() => document.querySelector('.frm .fm-big')?.textContent.replace(/\u2212/g, '-').includes('-8.4579'), null, { timeout: 90000 });
  check(true, 'frustrated-magnets: J2 = 0.5 on the square torus gives -8.4579');
  await page.fill('.frm .fm-t[data-k="0"]', '5'); await page.fill('.frm .fm-t[data-k="3"]', '5'); await page.click('.frm .fm-run'); await page.waitForFunction(() => document.querySelector('.frm .fm-err')?.textContent.includes('up to 20'), null, { timeout: 30000 });
  check(true, 'frustrated-magnets: a 25-site cluster gives a friendly limit message');
  await page.selectOption('.frm .fm-pre', '0'); await page.waitForFunction(() => document.querySelector('.frm .fm-big')?.textContent.replace(/\u2212/g, '-').includes('-11.2284'), null, { timeout: 90000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.frm .fm-csv')]); const f = OUT + 'fm.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('structure_factor'), 'frustrated-magnets: CSV download'); }
};

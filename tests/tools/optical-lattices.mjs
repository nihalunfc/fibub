// #T2121 Optical lattices
export const path = '/science/optical-lattices/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/optical-lattices/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.olt ' + c), wait = () => page.waitForTimeout(800);
  check((await t('.ol-big')).includes('J = 0.0192 E_R') && (await t('.ol-big')).includes('U/J = 11.2'), 'optical-lattices: Rb 1064 nm at 10 E_R gives J = 0.0192 and U/J = 11.2');
  check((await t('.ol-facts')).includes('2.028 kHz') && (await t('.ol-facts')).includes('97.32 nK'), 'optical-lattices: recoil energy 2.028 kHz, 97.32 nK');
  check((await t('.ol-facts')).includes('4.572 E_R'), 'optical-lattices: gap to second band 4.572 E_R (Mathieu)');
  await page.fill('.olt .ol-s', '20'); await wait();
  check((await t('.ol-facts')).includes('0.002491'), 'optical-lattices: J at 20 E_R is 0.002491');
  check((await t('.bh-facts')).includes('462') && (await t('.bh-facts')).includes('Superfluid fraction'), 'optical-lattices: exact 6-site ring has 462 states');
  await page.fill('.olt .bh-U', '60'); await page.click('.olt .bh-run'); await page.waitForTimeout(2500);
  check((await t('.bh-facts')).split('Superfluid fraction')[1].startsWith('1.79 × 10⁻⁵'), 'optical-lattices: large U kills the superfluid fraction');
  await page.fill('.olt .bh-L', '30'); await page.click('.olt .bh-run'); await wait();
  check((await t('.bh-err')).includes('Use a whole number of sites'), 'optical-lattices: too many sites gives a message');
  await page.fill('.olt .ol-s', '-3'); await wait();
  check((await t('.ol-err')).includes('depth'), 'optical-lattices: negative depth gives a message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.olt .ol-csv')]); const f = OUT + 'ol.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('q_over_k'), 'optical-lattices: band CSV download'); }
};

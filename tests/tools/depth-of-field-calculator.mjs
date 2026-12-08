// #T1786 Depth of field
export const path = '/everyday/depth-of-field-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/depth-of-field-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dof .${s}`)).trim();
  check((await t('dof-big')) === 'Sharp from 2.83 m to 3.2 m' && (await t('dof-hyp')).includes('48.28 m'), 'depth-of-field-calculator: 50 mm f/1.8 at 3 m full frame = 2.83 to 3.2 m, H 48.28 m');
  await page.fill('.dof [data-k="n"]', '8');
  check((await t('dof-big')) === 'Sharp from 2.36 m to 4.12 m', 'depth-of-field-calculator: f/8 widens the zone');
  await page.selectOption('.dof [data-k="sensor"]', 'apsc'); await page.fill('.dof [data-k="f"]', '35'); await page.fill('.dof [data-k="s"]', '10');
  check((await t('dof-big')).includes('to infinity') && (await t('dof-big')).includes('4.5 m'), 'depth-of-field-calculator: 35 mm f/8 APS-C at 10 m is sharp from 4.5 m to infinity');
  await page.selectOption('.dof [data-k="unit"]', 'ft'); await page.fill('.dof [data-k="s"]', '32.8');
  check((await t('dof-big')).includes('ft'), 'depth-of-field-calculator: feet shown');
  await page.fill('.dof [data-k="s"]', '0.01');
  check((await t('dof-say')).includes('further away') && !(await page.textContent('.dof')).includes('NaN'), 'depth-of-field-calculator: subject closer than the focal length gives a message');
  await page.fill('.dof [data-k="n"]', '-1');
  check((await t('dof-say')).includes('aperture'), 'depth-of-field-calculator: negative aperture gives a message');
};

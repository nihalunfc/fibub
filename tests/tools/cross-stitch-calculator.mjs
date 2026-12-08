// #T1796 Cross stitch calculator
import { size, stitchesPerInch } from '../../src/lib/everyday/cross-stitch-calculator.ts';
export const path = '/everyday/cross-stitch-calculator/';
export default async ({ page, check, BASE }) => {
  const r = size({ w: 140, h: 180, cloth: 'aida', count: 14, margin: 3, marginUnit: 'in' });
  check(r.wIn === 10 && Math.abs(r.hIn - 12.857) < 0.001 && r.cutWIn === 16 && Math.abs(r.cutHIn - 18.857) < 0.001, 'cross-stitch-calculator: 140 x 180 on 14 Aida -> 10 x 12.86 in, cut 16 x 18.86 in');
  check(size({ w: 140, h: 180, cloth: 'even2', count: 28, margin: 0, marginUnit: 'in' }).wIn === 10 && stitchesPerInch('even1', 28) === 28, 'cross-stitch-calculator: 28 count over 2 = 14 per inch; over 1 = 28');
  check(Math.abs(size({ w: 100, h: 100, cloth: 'aida', count: 14, margin: 5, marginUnit: 'cm' }).marginIn - 1.9685) < 0.001, 'cross-stitch-calculator: 5 cm margin = 1.97 in');
  check(size({ w: 0, h: 10, cloth: 'aida', count: 14, margin: 3, marginUnit: 'in' }) === null && size({ w: 10, h: 10, cloth: 'aida', count: 14, margin: -1, marginUnit: 'in' }) === null, 'cross-stitch-calculator: zero stitches and negative margin give no answer');
  await page.goto(`${BASE}/everyday/cross-stitch-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.csc .${s}`)).trim();
  check((await t('csc-fin')).includes('10 x 12.9 in (25.4 x 32.7 cm)') && (await t('csc-cut')).includes('16 x 18.9 in (40.6 x 47.9 cm)'), 'cross-stitch-calculator: page shows 10 x 12.9 in, cut 16 x 18.9 in');
  await page.selectOption('.csc [data-k="count"]', '18');
  check((await t('csc-fin')).includes('7.8 x 10 in'), 'cross-stitch-calculator: 18 count Aida -> 7.8 x 10 in');
  await page.selectOption('.csc [data-k="cloth"]', 'even2'); await page.selectOption('.csc [data-k="count"]', '28');
  check((await t('csc-fin')).includes('10 x 12.9 in') && (await page.locator('.csc .csc-tbl tbody tr').count()) === 5, 'cross-stitch-calculator: 28 count over 2 gives the same size, 5 table rows');
  await page.fill('.csc [data-k="w"]', '0');
  check((await t('csc-say')).includes('more than 0') && !(await page.textContent('.csc')).includes('NaN'), 'cross-stitch-calculator: zero stitches gives a message, no NaN');
};

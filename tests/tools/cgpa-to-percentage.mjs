// #T1242 CGPA to percentage
import { byId as cgpRule, toPercent as cgpPct } from '../../src/lib/everyday/cgpa-to-percentage.ts';
export const path = '/everyday/cgpa-to-percentage/';
export default async ({ page, check, BASE }) => {
  check('error' in cgpPct(cgpRule('vtu'), 0.5) && cgpPct(cgpRule('vtu'), 0.75).value === 0, 'cgpa: VTU gives no negative percentage below CGPA 0.75');
  await page.goto(`${BASE}/everyday/cgpa-to-percentage/`); await page.waitForTimeout(500);
  const t = async (c) => (await page.textContent(`.cgp ${c}`)).trim();
  await page.selectOption('.cgp [data-k="rule"]', 'cbse');
  check((await t('.cgp-p')) === '79.8%', 'cgpa: CBSE 8.4 x 9.5 = 79.8%');
  await page.selectOption('.cgp [data-k="rule"]', 'vtu');
  check((await t('.cgp-p')) === '76.5%', 'cgpa: VTU (8.4-0.75)x10 = 76.5%');
  await page.selectOption('.cgp [data-k="rule"]', 'mu10');
  check((await t('.cgp-p')) === '70.64%', 'cgpa: Mumbai 10-point 7.1x8.4+11 = 70.64%');
  check((await t('.cgp-src')).includes('Not confirmed'), 'cgpa: unconfirmed rules are labelled');
  await page.selectOption('.cgp [data-k="rule"]', 'cbse');
  check((await t('.cgp-c')) === 'CGPA 7.89', 'cgpa: 75% on CBSE = CGPA 7.89');
  check((await t('.cgp-m')) === '233 out of 280 = 83.21%', 'cgpa: marks 233/280 = 83.21%');
  await page.fill('.cgp [data-k="cgpa"]', '11');
  check((await t('.cgp-p')).includes('goes up to 10'), 'cgpa: CGPA above 10 gives a message');
  await page.fill('.cgp [data-k="cgpa"]', '');
  check((await t('.cgp-p')).includes('Type your CGPA') && !(await page.textContent('.cgp')).includes('NaN'), 'cgpa: blank gives a message, no NaN');
  await page.fill('.cgp [data-k="pct"]', '150');
  check((await t('.cgp-c')).includes('between 0 and 100'), 'cgpa: 150% gives a message');
  await page.selectOption('.cgp [data-k="rule"]', 'custom'); await page.fill('.cgp [data-k="mul"]', '9'); await page.fill('.cgp [data-k="cgpa"]', '8');
  check((await t('.cgp-p')) === '72%', 'cgpa: custom 9 x 8 = 72%');
};

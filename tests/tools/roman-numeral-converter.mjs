// #T1260 Roman numeral converter
import { fromRoman as rmFrom } from '../../src/lib/roman/roman-numeral-converter.ts';
export const path = '/everyday/roman-numeral-converter/';
export default async ({ page, check, BASE }) => {
  { const a = rmFrom('(XII)CCCXLV'), b = rmFrom('(IV)MMM'); check(a.n === 12345 && a.typed === '(XII)CCCXLV' && b.n === 7000 && b.typed === '(VII)', 'roman-numeral-converter: bracket form round-trips, so a correctly written (XII)CCCXLV gets no "usual way" note'); }
  await page.goto(`${BASE}/everyday/roman-numeral-converter/`); await page.waitForTimeout(500);
  const ans = async () => (await page.textContent('.rm .rm-ans')).trim();
  const err = async () => (await page.textContent('.rm .rm-err')).trim();
  check((await ans()) === 'MCMXCIV' && (await page.locator('.rm .rm-steps li').allTextContents()).join('|') === '1,000 = M|900 = CM|90 = XC|4 = IV', 'roman-numeral-converter: 1994 = MCMXCIV with 4 steps');
  await page.fill('.rm [data-k="num"]', '3999'); check((await ans()) === 'MMMCMXCIX', 'roman-numeral-converter: 3999 = MMMCMXCIX');
  await page.fill('.rm [data-k="num"]', '12345');
  check((await ans()) === 'XIICCCXLV' && (await page.locator('.rm .rm-ans .ov').textContent()) === 'XII', 'roman-numeral-converter: 12,345 = barred XII then CCCXLV');
  await page.fill('.rm [data-k="num"]', '0'); check((await err()).includes('no zero'), 'roman-numeral-converter: 0 gives a message');
  await page.fill('.rm [data-k="num"]', '4000000'); check((await err()).includes('3,999,999'), 'roman-numeral-converter: 4,000,000 gives a message');
  await page.fill('.rm [data-k="num"]', '12.5'); check((await err()).includes('whole'), 'roman-numeral-converter: decimal gives a message');
  await page.click('.rm [data-m="from"]');
  check((await ans()) === '1,994', 'roman-numeral-converter: MCMXCIV = 1,994');
  await page.fill('.rm [data-k="rom"]', 'mmxxvi'); check((await ans()) === '2,026', 'roman-numeral-converter: lower case mmxxvi = 2,026');
  await page.fill('.rm [data-k="rom"]', '(XII)CCCXLV'); check((await ans()) === '12,345', 'roman-numeral-converter: (XII)CCCXLV = 12,345');
  await page.fill('.rm [data-k="rom"]', 'IIII'); check((await err()).includes('not a correctly written') && !(await page.textContent('.rm')).includes('NaN'), 'roman-numeral-converter: IIII is rejected');
  await page.fill('.rm [data-k="rom"]', 'ABC'); check((await err()).includes('only the letters') || (await err()).includes('only I'), 'roman-numeral-converter: ABC rejected');
  await page.click('.rm [data-m="year"]');
  await page.fill('.rm [data-k="date"]', '2026-12-05');
  check((await ans()) === 'V.XII.MMXXVI', 'roman-numeral-converter: 5 Dec 2026 = V.XII.MMXXVI');
  await page.fill('.rm [data-k="year"]', '1969'); check((await ans()) === 'MCMLXIX', 'roman-numeral-converter: year 1969 = MCMLXIX');
};

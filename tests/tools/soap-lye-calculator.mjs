// #T1795 Soap lye calculator
import { OILS, koh, soap } from '../../src/lib/everyday/soap-lye-calculator.ts';
export const path = '/everyday/soap-lye-calculator/';
const R = (n, g) => { const o = OILS.find((x) => x.name === n); return { name: n, grams: g, naoh: o.naoh, koh: koh(o.naoh) }; };
export default async ({ page, check, BASE }) => {
  const rows = [R('Olive oil', 500), R('Coconut oil (76 deg)', 200), R('Castor oil', 50), R('Shea butter', 150)];
  const s = soap({ rows, lye: 'NaOH', superfat: 5, purity: 100, conc: 33 });
  check(Math.abs(s.fullLye - 129.2) < 1e-9 && Math.abs(s.lyeWeigh - 122.74) < 1e-9, 'soap-lye-calculator: 900 g oils, 5% superfat -> 122.74 g NaOH (129.2 g at 0%)');
  check(Math.abs(s.water - 249.1994) < 0.001, 'soap-lye-calculator: 33% concentration -> 249.2 g water');
  check(koh(0.134) === 0.188 && koh(0.183) === 0.257, 'soap-lye-calculator: KOH SAP from NaOH 0.134 -> 0.188, 0.183 -> 0.257');
  const k = soap({ rows, lye: 'KOH', superfat: 5, purity: 90, conc: 33 });
  check(Math.abs(k.lyeWeigh - 172.33 / 0.9) < 1e-9, 'soap-lye-calculator: KOH at 90% purity needs 172.33 / 0.9 = 191.5 g');
  check(soap({ rows: [], lye: 'NaOH', superfat: 5, purity: 100, conc: 33 }) === null && soap({ rows, lye: 'NaOH', superfat: 5, purity: 100, conc: 100 }) === null, 'soap-lye-calculator: no oils and 100% concentration give no answer');
  await page.goto(`${BASE}/everyday/soap-lye-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.slc .${c}`)).trim();
  check((await page.textContent('.slc .slc-safe')).includes('Always add lye to water') && (await t('slc-lye')).includes('122.7 g'), 'soap-lye-calculator: safety box and 122.7 g NaOH on the page');
  await page.fill('.slc [data-k="sf"]', '0');
  check((await t('slc-lye')).includes('129.2 g'), 'soap-lye-calculator: superfat 0 -> 129.2 g');
  await page.fill('.slc [data-k="sf"]', '120');
  check((await t('slc-say')).includes('0 to 99') && !(await page.textContent('.slc')).includes('NaN'), 'soap-lye-calculator: superfat 120 gives a message, no NaN');
};

// #T1793 Epoxy resin calculator
import { pieceMl, mix, layers } from '../../src/lib/everyday/epoxy-resin-calculator.ts';
export const path = '/everyday/epoxy-resin-calculator/';
export default async ({ page, check, BASE }) => {
  // Maths first, no browser
  const a = pieceMl({ shape: 'rect', a: 120, b: 60, depth: 0.5, unit: 'cm', customMl: 0, qty: 1 });
  check(a === 3600, 'epoxy-resin-calculator: 120 x 60 x 0.5 cm = 3,600 ml');
  const m = mix({ ml: 3600, wastePct: 10, ratioA: 1, ratioB: 1, by: 'volume', densA: 1.1, densB: 1 });
  check(Math.round(m.needMl) === 3960 && Math.round(m.aG) === 2178 && Math.round(m.bG) === 1980, 'epoxy-resin-calculator: 10% extra, 1:1, grams 2,178 and 1,980');
  const w = mix({ ml: 1000, wastePct: 0, ratioA: 100, ratioB: 50, by: 'weight', densA: 1.1, densB: 1 });
  check(Math.abs(w.aG / w.bG - 2) < 1e-9 && Math.abs(w.aMl + w.bMl - 1000) < 1e-9, 'epoxy-resin-calculator: weight ratio 100:50 gives A twice B by weight');
  check(mix({ ml: 100, wastePct: 0, ratioA: 0, ratioB: 1, by: 'volume', densA: 1, densB: 1 }) === null && Number.isNaN(pieceMl({ shape: 'round', a: -1, b: 0, depth: 1, unit: 'mm', customMl: 0, qty: 1 })), 'epoxy-resin-calculator: zero ratio and negative size give no answer');
  await page.goto(`${BASE}/everyday/epoxy-resin-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.erc .${s}`)).trim();
  check((await t('erc-need')).includes('3,960 ml') && (await t('erc-parts')).includes('Part A 1,980 ml + Part B 1,980 ml'), 'epoxy-resin-calculator: page shows 3,960 ml, 1,980 + 1,980');
  await page.selectOption('.erc [data-k="shape"]', 'round');
  await page.fill('.erc [data-k="a"]', '10'); await page.fill('.erc [data-k="depth"]', '0.6'); await page.fill('.erc [data-k="qty"]', '4'); await page.fill('.erc [data-k="ra"]', '2');
  check((await t('erc-parts')).includes('Part A 138 ml + Part B 69 ml'), 'epoxy-resin-calculator: 4 coasters at 2:1 gives 138 and 69 ml');
  await page.fill('.erc [data-k="depth"]', '2');
  check((await t('erc-lay')).includes('4 pours'), 'epoxy-resin-calculator: 20 mm depth with 6 mm limit needs 4 pours');
  await page.fill('.erc [data-k="a"]', '-3');
  check((await t('erc-say')).includes('more than 0') && !(await page.textContent('.erc')).includes('NaN'), 'epoxy-resin-calculator: negative size gives a message, no NaN');
};

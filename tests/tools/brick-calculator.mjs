// #T1218 Brick calculator
import { brickWall } from '../../src/lib/everyday/brick-calculator.ts';
export const path = '/everyday/brick-calculator/';
export default async ({ page, check, BASE }) => {
  // Browser-free: a double-skin Indian wall (2 x 90 mm + 10 mm collar joint = 190 mm) of 10.2 m2 holds 1.938 m3; 1,020 bricks take 1.570 m3, so 0.368 m3 of mortar
  const dbl = brickWall({ area: 10.2, l: 190, w: 90, h: 90, joint: 10, waste: 5, skins: 2, cementParts: 1, sandParts: 6 });
  check(dbl.count === 1071 && Math.abs(dbl.wallM3 - 1.938) < 1e-9 && Math.abs(dbl.mortar - 0.36822) < 1e-6, 'brick-calculator: double skin counts the collar joint in the wall volume (0.368 m3 mortar)');
  await page.goto(`${BASE}/everyday/brick-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.brc .${s}`)).trim();
  const f = (k, v) => page.fill(`.brc [data-k="${k}"]`, v);
  // 10 x 2.5 m less door 1.89 and window 1.44 = 21.67 m2; UK brick, 10 mm joint: 1,284 exact, +5% = 1,349
  check((await t('brc-main')) === '1,349 bricks for 21.67 m² of wall' && (await t('brc-l2')).includes('1,284 without waste'), 'brick-calculator: UK wall 21.67 m2 = 1,349 bricks (1,284 exact)');
  check((await t('brc-l1')).includes('0.382 m³ wet') && (await t('brc-l1')).includes('140 kg = 3 bags') && (await t('brc-l1')).includes('621 kg'), 'brick-calculator: mortar 0.382 m3, cement 140 kg = 3 bags, sand 621 kg');
  await page.selectOption('.brc [data-k="skins"]', '2');
  check((await t('brc-main')).startsWith('2,697 bricks'), 'brick-calculator: double skin doubles bricks (2,568 x 1.05)');
  await page.selectOption('.brc [data-k="skins"]', '1'); await page.selectOption('.brc [data-k="type"]', 'in');
  check((await page.inputValue('.brc [data-k="bh"]')) === '90' && (await t('brc-main')).startsWith('1,'), 'brick-calculator: Indian brick fills 190 x 90 x 90');
  await page.selectOption('.brc [data-k="type"]', 'cmu');
  check((await t('brc-main')).includes('blocks'), 'brick-calculator: CMU is counted as blocks');
  await f('dw', '20');
  check((await t('brc-main')).includes('bigger than the wall'), 'brick-calculator: huge door gives a message');
  await f('len', '0');
  check((await t('brc-main')).includes('above 0') && !(await page.textContent('.brc')).includes('NaN'), 'brick-calculator: zero length gives a message, no NaN');
};

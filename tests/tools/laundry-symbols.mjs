// #T1985 Laundry symbols
import { SYMBOLS, GROUPS, labelSentence, choose } from '../../src/lib/everyday/laundry-symbols.ts';
export const path = '/everyday/laundry-symbols/';
export default async ({ page, check, BASE }) => {
  check(new Set(SYMBOLS.map((s) => s.id)).size === SYMBOLS.length && SYMBOLS.every((s) => GROUPS.some((g) => g.id === s.group) && s.art.startsWith('<svg') && s.meaning.length > 15), 'laundry-symbols: unique ids, every symbol has a group, drawing and meaning');
  check(labelSentence(['iron-mid', 'wash-30', 'bleach-no']) === 'Wash up to 30°C, do not bleach, iron medium (up to 150°C).', 'laundry-symbols: sentence puts groups in label order');
  check(choose(['wash-30', 'bleach-no'], 'wash-40').join() === 'bleach-no,wash-40' && choose(['wash-40'], 'wash-40').length === 0 && choose(['a'], 'nope').join() === 'a', 'laundry-symbols: one symbol per group; tap again removes; unknown ignored');
  check(labelSentence([]) === '' && SYMBOLS.find((s) => s.id === 'wash-95').meaning.includes('95°C') && SYMBOLS.filter((s) => s.group === 'iron').length === 5, 'laundry-symbols: empty label is empty, 95 °C text, 5 iron symbols');
  await page.goto(`${BASE}/everyday/laundry-symbols/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.ls .${c}`)).trim();
  check((await t('ls-say')).startsWith('Tap a symbol'), 'laundry-symbols: starts with a prompt');
  await page.click('.ls [data-id="wash-30"]'); await page.click('.ls [data-id="bleach-no"]'); await page.click('.ls [data-id="iron-lo"]');
  check((await t('ls-say')) === 'Wash up to 30°C, do not bleach, iron low (up to 110°C).' && (await page.locator('.ls .ls-list li').count()) === 3, 'laundry-symbols: three taps read as one sentence');
  await page.click('.ls [data-id="wash-40"]');
  check((await t('ls-say')).startsWith('Do not bleach, wash') === false && (await t('ls-say')).startsWith('Wash up to 40°C'), 'laundry-symbols: a second wash symbol replaces the first');
  await page.click('.ls .ls-clear');
  check((await t('ls-say')).startsWith('Tap a symbol') && (await page.locator('.ls svg').count()) >= 32, 'laundry-symbols: Clear resets; 32 drawn symbols');
};

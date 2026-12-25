// #T1724 Watts to lumens
import { lumensFromWatts, wattsForLumens, yearlyCost, roomLumens } from '../../src/lib/everyday/watts-to-lumens.ts';
export const path = '/everyday/watts-to-lumens/';
export default async ({ page, check, BASE }) => {
  check(lumensFromWatts('incandescent', 60) === 800 && Math.abs(wattsForLumens('led', 800) - 8.889) < 0.001, 'watts-to-lumens lib: 60 W = 800 lm = 8.89 W LED');
  check(Math.abs(yearlyCost(60, 3, 0.15) - 9.855) < 1e-6 && Math.round(roomLumens(200 / 10.7639, 200)) === 3716, 'watts-to-lumens lib: cost 9.855 a year; 200 sq ft at 200 lux = 3,716 lm');
  await page.goto(`${BASE}/everyday/watts-to-lumens/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.wl .${s}`)).trim();
  check((await t('wl-lm')) === 'About 800 lumens', 'watts-to-lumens: 60 W incandescent -> 800 lumens');
  check((await t('wl-eq')).includes('8.9 W') && (await t('wl-eq')).includes('13.3 W') && (await t('wl-eq')).includes('47.1 W'), 'watts-to-lumens: LED 8.9 W, CFL 13.3 W, halogen 47.1 W');
  check((await t('wl-need')) === 'About 3,716 lumens in all' && (await t('wl-roomsay')).includes('That is 5 bulbs'), 'watts-to-lumens: 200 sq ft living room 3,716 lm, 5 bulbs');
  check((await t('wl-save')).includes('saves about 8.4 a year (85%)'), 'watts-to-lumens: LED saves 8.4 a year (85%)');
  await page.selectOption('.wl [data-k="type"]', 'led'); await page.fill('.wl [data-k="watts"]', '9');
  check((await t('wl-lm')) === 'About 810 lumens', 'watts-to-lumens: 9 W LED -> 810 lumens');
  await page.fill('.wl [data-k="watts"]', '-5');
  check((await t('wl-note')).includes('more than 0') && !(await page.textContent('.wl')).includes('NaN'), 'watts-to-lumens: negative watts gives a message, no NaN');
};

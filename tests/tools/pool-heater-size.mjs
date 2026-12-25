// #T1982 Pool heater size
import * as m from '../../src/lib/everyday/pool-heater-size.ts';
export const path = '/everyday/pool-heater-size/';
export default async ({ page, check, BASE }) => {
  const a = m.area('rect', 32, 16);
  check(a === 512 && Math.round(m.outputBtu(a, 20)) === 122880 && Math.round(m.outputBtu(a, 20, 1.5)) === 184320, 'pool-heater-size: 512 sq ft x 20 F x 12 = 122,880 Btu/h; x1.5 = 184,320');
  check(Math.round(m.gasInput(122880, 0.82)) === 149854 && m.nextSize(149854, m.GAS_SIZES) === 150000 && m.nextSize(122880, m.HP_SIZES) === 125000 && m.nextSize(153600, m.HP_SIZES) === null, 'pool-heater-size: gas input 149,854 -> 150,000; heat pump 125,000; 153,600 is beyond common heat pumps');
  check(Math.round(m.area('round', 15)) === 177 && Math.round(m.area('oval', 30, 15)) === 353, 'pool-heater-size: round 15 ft 177 sq ft, oval 30x15 353');
  check(Math.round(m.heatNeeded(19150, 10)) === 1597110 && Number.isNaN(m.outputBtu(0, 25)) && Number.isNaN(m.outputBtu(512, -3)), 'pool-heater-size: heat for 10 F; zero area and negative rise are NaN');
  await page.goto(`${BASE}/everyday/pool-heater-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.phs .${s}`)).replace(/\s+/g, ' ');
  check((await t('phs-out')).includes('122,880 Btu/h') && (await t('phs-gas')).includes('150,000'), 'pool-heater-size: default 122,880 Btu/h, gas 150,000');
  await page.selectOption('.phs [data-k="speed"]', '1.5');
  check((await t('phs-out')).includes('184,320'), 'pool-heater-size: faster x1.5 gives 184,320');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.phs [data-k="therm"]', '1.5'); await page.fill('.phs [data-k="kwh"]', '0.15');
  check((await t('phs-cost')).includes('gas about 43.82') && (await t('phs-cost')).includes('heat pump about 21.06'), 'pool-heater-size: warm-up cost gas 43.82, heat pump 21.06');
  await page.fill('.phs [data-k="air"]', '90');
  check((await t('phs-say')).includes('no heater is needed') && !(await page.textContent('.phs')).includes('NaN'), 'pool-heater-size: air warmer than water gives a message');
};

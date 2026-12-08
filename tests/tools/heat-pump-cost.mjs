// #T1733 Heat pump cost
import { annualHeatBtu, costs, copFromHspf, payback } from '../../src/lib/everyday/heat-pump-cost.ts';
export const path = '/everyday/heat-pump-cost/';
export default async ({ page, check, BASE }) => {
  const Q = annualHeatBtu(50000, 70, 10, 6000);
  const r = costs(Q, { elec: 0.17, gas: 1.5, gasUnit: 'therm', oil: 4, oilUnit: 'gal' }, { cop: 2.5, afueGas: 0.95, afueOil: 0.85 });
  check(Q === 120e6 && Math.round(r.heatPump.cost) === 2391 && Math.round(r.gas.cost) === 1895 && Math.round(r.oil.cost) === 4077 && Math.round(r.baseboard.cost) === 5979, 'heat-pump-cost lib: 2,391 / 1,895 / 4,077 / 5,979');
  check(Math.abs(copFromHspf(8.5) - 2.491) < 0.001 && payback(3000, 500) === 6 && Number.isNaN(payback(3000, -5)), 'heat-pump-cost lib: HSPF2 8.5 = COP 2.49, payback 6 years');
  await page.goto(`${BASE}/everyday/heat-pump-cost/`); await page.waitForTimeout(300);
  const rows = async () => (await page.textContent('.hp .hp-res')).replace(/\s+/g, ' ');
  check((await rows()).includes('2,391') && (await rows()).includes('1,895') && (await rows()).includes('4,077') && (await rows()).includes('5,979'), 'heat-pump-cost: default table shows the four yearly costs');
  check((await page.textContent('.hp .hp-best')).includes('Gas furnace') && (await page.textContent('.hp .hp-heat')).includes('120 million BTU'), 'heat-pump-cost: gas cheapest by default, 120 million BTU');
  await page.fill('.hp [data-k="elec"]', '0.1');
  check((await page.textContent('.hp .hp-best')).includes('Heat pump') && (await rows()).includes('1,407'), 'heat-pump-cost: at 0.10 per kWh the heat pump wins (1,407)');
  await page.fill('.hp [data-k="extra"]', '7035');
  check((await page.textContent('.hp .hp-pay')).includes('14.4 years') || (await page.textContent('.hp .hp-pay')).includes('years to pay back'), 'heat-pump-cost: payback shown');
  await page.selectOption('.hp [data-k="hpmode"]', 'hspf'); await page.fill('.hp [data-k="hp"]', '8.5');
  check((await rows()).includes('COP 2.49'), 'heat-pump-cost: HSPF2 8.5 -> COP 2.49');
  await page.fill('.hp [data-k="din"]', '5');
  check((await page.textContent('.hp .hp-msg')).includes('warmer') && !(await page.textContent('.hp')).includes('NaN'), 'heat-pump-cost: indoor colder than outside gives a message, no NaN');
};

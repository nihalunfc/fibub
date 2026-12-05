// #T1104 Wire size
export const path = '/everyday/wire-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/wire-size-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.wsc .wsc-big')).trim();
  const set = (k, v) => page.fill(`.wsc [data-k="${k}"]`, v);
  check((await big()) === 'Smallest wire: 4 mm² or 10 AWG' && (await page.textContent('.wsc .wsc-say')).includes('3.65 mm²'), 'wire-size-calculator: 20 A, 230 V, 30 m, 3% copper -> 3.65 mm² -> 4 mm² or 10 AWG');
  check((await page.textContent('.wsc .wsc-tbl tbody tr')).includes('2.73%'), 'wire-size-calculator: 4 mm² drops 6.29 V (2.73%)');
  await page.selectOption('.wsc [data-k="sys"]', 'dc'); await set('amps', '40'); await set('volts', '12'); await set('len', '5');
  check((await big()) === 'Smallest wire: 25 mm² or 3 AWG', 'wire-size-calculator: 12 V DC, 40 A, 5 m -> 25 mm² or 3 AWG');
  await page.selectOption('.wsc [data-k="sys"]', 'ac3'); await page.selectOption('.wsc [data-k="mat"]', 'al'); await set('amps', '100'); await set('volts', '415'); await set('len', '100');
  check((await big()) === 'Smallest wire: 50 mm² or 1/0 AWG', 'wire-size-calculator: 3-phase aluminium 100 A, 415 V, 100 m -> 50 mm² or 1/0 AWG');
  await page.selectOption('.wsc [data-k="sys"]', 'ac1'); await page.selectOption('.wsc [data-k="mat"]', 'cu'); await set('amps', '20'); await set('volts', '230'); await set('len', '5');
  check((await big()) === 'Smallest wire: 2.5 mm² or 12 AWG', 'wire-size-calculator: short run, ampacity decides: 2.5 mm² or 12 AWG (14 AWG capped at 15 A by NEC 240.4(D))');
  await page.evaluate(() => document.querySelectorAll('.wsc details').forEach((d) => (d.open = true))); await page.check('.wsc [data-k="cont"]');
  check((await big()) === 'Smallest wire: 2.5 mm² or 10 AWG', 'wire-size-calculator: continuous load 125% (25 A) -> 10 AWG');
  await set('amps', '-4');
  check((await page.textContent('.wsc .wsc-say')).includes('more than 0') && !(await page.textContent('.wsc')).includes('NaN'), 'wire-size-calculator: negative current gives a message');
  check((await page.textContent('.wsc')).includes('licensed electrician'), 'wire-size-calculator: electrician warning shown');
};

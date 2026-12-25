// #T1431 Signal scaling
export const path = '/everyday/signal-scaling/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/signal-scaling/`); await page.waitForTimeout(300);
  const v = (a, k) => page.inputValue(`.ss [data-${a}="${k}"]`);
  check((await v('l', 'e')) === '100', 'signal-scaling: 12 mA on 0-200 psi is 100 psi');
  await page.fill('.ss [data-l="e"]', '150');
  check((await v('l', 's')) === '16', 'signal-scaling: 150 psi is 16 mA');
  check((await page.textContent('.ss [data-l="out"]')).includes('75%'), 'signal-scaling: 75% of span shown');
  check((await v('t', 'mv')) === '4.0964' || (await v('t', 'mv')).startsWith('4.096'), 'signal-scaling: type K 100 C = 4.096 mV');
  await page.fill('.ss [data-r="c"]', '100');
  check((await v('r', 'ohm')).startsWith('138.5'), 'signal-scaling: Pt100 at 100 C = 138.51 ohms');
  await page.fill('.ss [data-r="ohm"]', '60.26');
  check(Math.abs(Number(await v('r', 'c')) + 100) < 0.05, 'signal-scaling: 60.26 ohms = -100 C');
};

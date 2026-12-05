// #T1195 Blood pressure
export const path = '/everyday/blood-pressure-checker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/blood-pressure-checker/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bp ${s}`)).trim();
  check((await t('.bp-avg')) === '128/82' && (await t('.bp-cat')) === 'Stage 1 high blood pressure', 'blood-pressure-checker: three readings average 128/82, stage 1');
  const set = (v) => page.fill('.bp [data-k="text"]', v);
  await set('118/76'); check((await t('.bp-cat')) === 'Normal', 'blood-pressure-checker: 118/76 normal');
  await set('125/70'); check((await t('.bp-cat')) === 'Elevated', 'blood-pressure-checker: 125/70 elevated');
  await set('142/85'); check((await t('.bp-cat')) === 'Stage 2 high blood pressure', 'blood-pressure-checker: 142/85 stage 2');
  await set('185/125'); check((await t('.bp-warn')).includes('180/120') && (await t('.bp-cat')).startsWith('Very high'), 'blood-pressure-checker: 185/125 gives the urgent warning');
  await set('85/55'); check((await t('.bp-cat')).startsWith('Low'), 'blood-pressure-checker: 85/55 low');
  await set('abc\n80/120'); check((await t('.bp-say')).includes('could not be read') && !(await page.textContent('.bp')).includes('NaN'), 'blood-pressure-checker: nonsense gives a message');
  await set(''); check((await t('.bp-say')).includes('Type a reading'), 'blood-pressure-checker: blank gives a message');
};

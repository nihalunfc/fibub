// #T1195 Blood pressure
import { category, summarise, parseReadings } from '../../src/lib/health/blood-pressure.ts';
export const path = '/everyday/blood-pressure-checker/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Nisar et al. (2024) cut-offs and averaging (blog: pregnancy-blood-pressure-acc-aha-130-80-vs-140-90-stillbirth-table-rebuilt)
  check(category(119, 79) === 'normal' && category(120, 79) === 'elevated' && category(130, 79) === 'stage1' && category(119, 80) === 'stage1' && category(140, 89) === 'stage2' && category(139, 90) === 'stage2' && category(180, 100) === 'urgent', 'blood-pressure-checker: (no browser) ACC/AHA boundaries 120, 130/80, 140/90 and 180/120');
  const all3 = summarise(parseReadings('138/88\n128/78\n126/76').readings), last2 = summarise(parseReadings('128/78\n126/76').readings);
  check(all3.sys === 131 && all3.dia === 81 && all3.cat === 'stage1' && last2.sys === 127 && last2.dia === 77 && last2.cat === 'elevated', 'blood-pressure-checker: (no browser) 138/88, 128/78, 126/76 -> 131/81 stage 1; readings 2 and 3 only -> 127/77 elevated');
  if (!page) return;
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

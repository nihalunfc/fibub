// #T1563 Workout log
import { est1rm, volume, summarise, toCsv, checkEntry, parseKept } from '../../src/lib/everyday/workout-log.ts';
export const path = '/everyday/workout-log/';
export default async ({ page, check, BASE }) => {
  const E = [{ id: 1, date: '2026-12-01', ex: 'Squat', w: 100, reps: 5, sets: 3 }, { id: 2, date: '2026-12-01', ex: 'squat', w: 110, reps: 3, sets: 2 }];
  check(volume(E[0]) === 1500 && summarise(E).volume === 2160 && summarise(E).sets === 5, 'workout-log: volume 100x5x3 = 1,500, total 2,160');
  check(Math.abs(est1rm(100, 5) - 116.667) < 0.01 && est1rm(100, 1) === 100 && Math.abs(est1rm(100, 5, 'Brzycki') - 112.5) < 1e-9, 'workout-log: Epley 116.7, Brzycki 112.5, a single is itself');
  check(Number.isNaN(est1rm(100, 40, 'Brzycki')), 'workout-log: Brzycki is not defined at 40 reps (no NaN shown on the page)');
  const s = summarise(E).perEx[0]; check(s.bestW === 110 && s.bestReps === 3 && Math.abs(s.best1rm - 121) < 1e-9 && summarise(E).perEx.length === 1, 'workout-log: same exercise in two cases merges, best set 110 x 3');
  check(checkEntry('', 1, 1, 1) !== '' && checkEntry('A', -5, 1, 1) !== '' && checkEntry('A', 50, 0, 1) !== '' && checkEntry('A', 50, 5, 1) === '' && checkEntry('A', 0, 10, 1) === '', 'workout-log: validation, body weight 0 is fine');
  check(toCsv([{ ...E[0], ex: '=1+1' }], 'kg').split('\n')[1] === "2026-12-01,'=1+1,100,5,3,1500,116.7", 'workout-log: CSV row, formula text is defused');
  check(parseKept('not json').length === 0 && parseKept(JSON.stringify([{ id: 1, date: 'd', ex: 'x', w: 1, reps: 1, sets: 1 }, { bad: 1 }])).length === 1, 'workout-log: bad saved data is ignored');
  // Page
  await page.goto(`${BASE}/everyday/workout-log/`); await page.waitForTimeout(400);
  await page.evaluate(() => localStorage.removeItem('fibub-workout-log-v1'));
  await page.reload(); await page.waitForTimeout(300);
  check(!(await page.isChecked('.wl .wl-keepbox')), 'workout-log: keep box starts unticked');
  await page.click('.wl .wl-add'); check((await page.textContent('.wl .wl-msg')).includes('exercise'), 'workout-log: blank exercise gives a message');
  await page.fill('.wl .wl-ex', 'Squat'); await page.click('.wl .wl-add');
  check((await page.textContent('.wl .wl-sum')).includes('1,500 kg') && (await page.textContent('.wl .wl-sum')).includes('116.7'), 'workout-log: 100 x 5 x 3 shows 1,500 kg and est. 1RM 116.7');
  await page.selectOption('.wl .wl-f', 'Brzycki'); check((await page.textContent('.wl .wl-sum')).includes('112.5'), 'workout-log: Brzycki changes the estimate to 112.5');
  await page.fill('.wl .wl-r', '-2'); await page.click('.wl .wl-add'); check((await page.textContent('.wl .wl-msg')).includes('Reps') && !(await page.textContent('.wl')).includes('NaN'), 'workout-log: negative reps give a message, no NaN');
  await page.fill('.wl .wl-r', '5');
  check(await page.evaluate(() => localStorage.getItem('fibub-workout-log-v1')) === null, 'workout-log: nothing stored before opting in');
  await page.check('.wl .wl-keepbox'); check(await page.evaluate(() => (localStorage.getItem('fibub-workout-log-v1') || '').includes('Squat')), 'workout-log: ticking the box saves the log');
  await page.click('.wl .wl-clear'); check(await page.evaluate(() => localStorage.getItem('fibub-workout-log-v1')) === null, 'workout-log: Clear removes what was saved');
  await page.selectOption('.wl .wl-unit', 'lb'); check((await page.textContent('.wl .wl-sum')).includes('1,500 lb'), 'workout-log: unit label switches to lb');
};

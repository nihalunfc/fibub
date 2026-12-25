// #T1980 Flight compensation
import * as m from '../../src/lib/everyday/flight-delay-compensation.ts';
export const path = '/everyday/flight-delay-compensation/';
export default async ({ page, check, BASE }) => {
  // Pure rules first (browser-free)
  const b = { km: 1200, event: 'delay', delayH: 3.5, noticeDays: 99, from: 'eu', to: 'eu', carrier: 'eu', large: true, reason: 'technical' };
  check(m.check(b)[0].amount === 250 && m.check({ ...b, km: 2000 })[0].amount === 400, 'flight-delay-compensation: EU 1,200 km 250, 2,000 km 400');
  check(m.check({ ...b, km: 6000, to: 'other', delayH: 3.5 })[0].amount === 300 && m.check({ ...b, km: 6000, to: 'other', delayH: 4 })[0].amount === 600, 'flight-delay-compensation: over 3,500 km 300 if 3-4 h, else 600');
  check(m.check({ ...b, km: 2000, from: 'uk', to: 'other', carrier: 'uk' })[0].amount === 350 && m.check({ ...b, delayH: 2.9 })[0].amount === 0, 'flight-delay-compensation: UK 350, under 3 h nothing');
  check(m.apprAmount(7, true) === 700 && m.apprAmount(10, false) === 500 && m.apprAmount(2.5, true) === 0, 'flight-delay-compensation: APPR tiers');
  check(m.check({ ...b, event: 'cancel', noticeDays: 14, delayH: 5 })[0].amount === 0 && m.check({ ...b, event: 'cancel', noticeDays: 3, delayH: 5 })[0].amount === 250, 'flight-delay-compensation: cancelled with 14 days notice nothing');
  await page.goto(`${BASE}/everyday/flight-delay-compensation/`); await page.waitForTimeout(300);
  const t = async () => (await page.textContent('.fdc .fdc-cards')).replace(/\s+/g, ' ');
  check((await t()).includes('EU261') && (await t()).includes('€400 per passenger'), 'flight-delay-compensation: default 2,200 km shows EU261 €400');
  await page.selectOption('.fdc [data-k="reason"]', 'weather');
  check((await t()).includes('Not payable'), 'flight-delay-compensation: weather means not payable');
  await page.selectOption('.fdc [data-k="from"]', 'ca'); await page.selectOption('.fdc [data-k="to"]', 'ca'); await page.fill('.fdc [data-k="late"]', '7'); await page.selectOption('.fdc [data-k="reason"]', 'technical');
  check((await t()).includes('C$700'), 'flight-delay-compensation: Canada large airline 7 h gives C$700');
  await page.fill('.fdc [data-k="dist"]', '-5');
  check((await page.textContent('.fdc .fdc-say')).includes('more than 0') && !(await page.textContent('.fdc')).includes('NaN'), 'flight-delay-compensation: bad distance gives a message');
};

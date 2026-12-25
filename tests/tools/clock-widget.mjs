// #T2250 Clock widget
export const path = '/everyday/clock-widget/';
export default async ({ page, check, BASE }) => {
  const ctx = await page.context().browser().newContext({ viewport: { width: 375, height: 800 }, timezoneId: 'America/Toronto', locale: 'en-GB' });
  await ctx.route(BASE + '/api/**', (r) => r.fulfill({ json: {} }));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  // 20 Dec 2026 15:00 UTC = 10:00 in Waterloo (UTC-5), 20:30 in Palakkad (UTC+5:30).
  await p.clock.install({ time: new Date('2026-12-20T15:00:00Z') });
  await p.goto(`${BASE}/everyday/clock-widget/?c=waterloo,palakkad`); await p.waitForTimeout(400);
  check((await p.locator('.ck-card').count()) === 2, 'clock-widget: link with Waterloo and Palakkad gives 2 clocks');
  const t = await p.locator('.ck-card .ck-t').allTextContents();
  check(t[0] === '10:00' && t[1] === '20:30', `clock-widget: Waterloo 10:00, Palakkad 20:30 (got ${t})`);
  check((await p.locator('.ck-card').nth(1).textContent()).includes('+10:30 h from Waterloo'), 'clock-widget: Palakkad is +10:30 h from Waterloo');
  const wins = await p.locator('.ck-wins li').allTextContents();
  check(wins.length === 2 && wins[0].includes('07:00–12:30 Waterloo') && wins[0].includes('17:30–23:00 Palakkad') && wins[0].includes('5 h 30 min'), `clock-widget: everyone awake 07:00–12:30 Waterloo = 17:30–23:00 Palakkad (got ${wins})`);
  check(wins[1]?.includes('20:30–23:00 Waterloo') && wins[1].includes('07:00–09:30 Palakkad') && wins[1].includes('2 h 30 min'), 'clock-widget: and 20:30–23:00 Waterloo = 07:00–09:30 Palakkad next morning');
  check((await p.textContent('.ck-now')).includes('Everyone is awake now, for 2 h 30 min more'), 'clock-widget: awake now, 2 h 30 min left');
  check((await p.locator('.ck-bar b').count()) === 2, 'clock-widget: two green everyone-awake bands');
  // Later: 23:30 in Palakkad, so Palakkad is asleep.
  await p.clock.setFixedTime(new Date('2026-12-20T18:00:00Z')); await p.waitForTimeout(1200);
  await p.locator('.ck-wake').fill('07:00'); await p.locator('.ck-wake').dispatchEvent('change');
  const now = await p.textContent('.ck-now');
  check(now.includes('Palakkad is asleep now') && now.includes('in 7 h 30 min'), `clock-widget: Palakkad asleep, next window in 7 h 30 min (got ${now})`);
  // Bed time after midnight widens the window.
  await p.locator('.ck-sleep').fill('01:00'); await p.locator('.ck-sleep').dispatchEvent('change');
  check((await p.locator('.ck-wins li').allTextContents()).some((x) => x.includes('07:00–14:30 Waterloo')), 'clock-widget: bed at 01:00 gives 07:00–14:30 in Waterloo');
  // Add and remove a city.
  await p.fill('.ck-q', 'tokyo'); await p.locator('.ck-sug button').first().click();
  check((await p.locator('.ck-card').count()) === 3, 'clock-widget: add Tokyo');
  await p.fill('.ck-q', 'Pacific/Auck'); check((await p.textContent('.ck-sug')).includes('Pacific/Auckland'), 'clock-widget: any IANA time zone can be found');
  await p.fill('.ck-q', 'zzzz'); check((await p.textContent('.ck-sug')).includes('No city'), 'clock-widget: unknown city gives a message');
  await p.locator('[data-rm="2"]').click();
  check((await p.locator('.ck-card').count()) === 2, 'clock-widget: remove a city');
  check(!(await p.evaluate(() => localStorage.getItem('fibub-widget-clock-v1'))), 'clock-widget: nothing kept before Keep');
  await p.click('.ck-keep');
  check(JSON.parse(await p.evaluate(() => localStorage.getItem('fibub-widget-clock-v1'))).cities.length === 2, 'clock-widget: Keep stores the cities in this browser');
  // The installable page opens with the kept cities and has its own manifest.
  await p.goto(`${BASE}/widgets/clock/`); await p.waitForTimeout(400);
  check((await p.locator('.ck-card h3').allTextContents()).join() === 'Waterloo,Palakkad', 'clock-widget: /widgets/clock/ opens with the kept cities');
  check(await p.locator('.ck-edit').isHidden(), 'clock-widget: settings folded away on the widget page');
  const man = await (await fetch(BASE + (await p.getAttribute('link[rel=manifest]', 'href')))).json();
  check(man.id === '/widgets/clock/' && man.scope === '/widgets/clock/' && man.display === 'standalone' && man.icons.some((i) => i.purpose === 'maskable'), 'clock-widget: own manifest, scope and maskable icon');
  for (const i of man.icons) check((await fetch(BASE + i.src)).ok, `clock-widget: icon ${i.src} exists`);
  check(await p.evaluate(() => document.documentElement.scrollWidth <= 375), 'clock-widget: no sideways scroll at 375 px');
  await p.click('.ck-edit-btn'); await p.click('.ck-forget');
  check(!(await p.evaluate(() => localStorage.getItem('fibub-widget-clock-v1'))), 'clock-widget: Forget wipes it');
  check(!errs.length, `clock-widget: no page errors ${errs.join(' ')}`);
  await ctx.close();
};

// #T2251 Weather widget (Open-Meteo is mocked: nothing leaves the test machine)
export const path = '/everyday/weather-widget/';
function fake(url) {
  const u = new URL(url), lats = u.searchParams.get('latitude').split(','), lons = u.searchParams.get('longitude').split(',');
  const T = Array.from({ length: 7 * 24 }, (_, i) => new Date(Date.UTC(2026, 11, 20, i)).toISOString().slice(0, 16));
  const one = (k) => {
    const snow = T.map((_, i) => (k == null ? [0, 0, 0.5, 1.1, 0.9, 0.7, 0.6, 0.4][i - 20] ?? 0 : i > 10 && i < 30 ? k * 0.05 : 0));
    return {
      latitude: k == null ? 43.4575 : +lats[k] + 0.004, longitude: k == null ? -80.5125 : +lons[k] - 0.004, elevation: 330, timezone: 'America/Toronto', timezone_abbreviation: 'EST',
      current: { time: '2026-12-20T10:00', temperature_2m: -3.4, apparent_temperature: -9.1, relative_humidity_2m: 81, weather_code: 3, is_day: 1, precipitation: 0, snowfall: 0, wind_speed_10m: 21, wind_direction_10m: 270, wind_gusts_10m: 38 },
      hourly_units: { snow_depth: 'm', freezing_level_height: 'm' },
      hourly: { time: T, snowfall: snow, snow_depth: T.map(() => 0.12), freezing_level_height: T.map(() => 450), temperature_2m: T.map(() => -3), precipitation: T.map(() => 0), precipitation_probability: T.map(() => 40), weather_code: T.map(() => 3) },
      daily: { time: ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'], weather_code: [73, 73, 3, 3, 2, 1, 0], temperature_2m_max: [-1, -2, 0, 1, 2, 1, 0], temperature_2m_min: [-6, -8, -7, -5, -4, -6, -7], precipitation_sum: [1.6, 2.6, 0, 0, 0, 0, 0], snowfall_sum: [1.6, 2.6, 0, 0, 0, 0, 0], precipitation_probability_max: [80, 90, 20, 10, 10, 5, 5] },
    };
  };
  return lats.length > 1 ? lats.map((_, k) => one(k)) : one(null);
}
export default async ({ page, check, BASE }) => {
  const ctx = await page.context().browser().newContext({ viewport: { width: 375, height: 800 }, timezoneId: 'America/Toronto', locale: 'en-GB' });
  await ctx.route(BASE + '/api/**', (r) => r.fulfill({ json: {} }));
  const sent = [];
  await ctx.route('https://api.open-meteo.com/**', (r) => { sent.push(r.request().url()); r.fulfill({ json: fake(r.request().url()), headers: { 'access-control-allow-origin': '*' } }); });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`${BASE}/everyday/weather-widget/`); await p.waitForTimeout(300);
  check(!sent.length && (await p.textContent('.wx-msg')).includes('Choose a place'), 'weather-widget: nothing is fetched until a place is chosen');
  await p.fill('.wx-q', 'waterl'); await p.locator('.wx-sug button').first().click(); await p.waitForTimeout(400);
  const q = new URL(sent[0]).searchParams;
  check(sent.length === 1 && q.get('latitude') === '43.46' && q.get('longitude') === '-80.52' && q.get('models') === 'gem_seamless', 'weather-widget: Waterloo sends only 43.46, -80.52 and picks Canada GEM');
  check((await p.textContent('.wx-temp')) === '-3°C' && (await p.textContent('.wx-cond')) === 'Overcast', 'weather-widget: now -3°C, overcast');
  const pt = await p.textContent('.wx-pt');
  check(pt.includes('43.4575, -80.5125') && /6\d\d m ESE/.test(pt), `weather-widget: grid square centre 43.4575, -80.5125, about 670 m ESE (got ${pt})`);
  const gz = await p.textContent('.wx-gridsz');
  check(gz.includes('0 to 48 h') && gz.includes('2.5 km × 2.5 km (6.25 km²)') && gz.includes('48 to 84 h') && gz.includes('10 km × 10 km'), 'weather-widget: grid sizes per forecast hour (2.5 km then 10 km)');
  const snow = await p.textContent('.wx-snow');
  check(snow.includes('4.2 cm of new snow expected in the next 24 hours') && snow.includes('12 cm') && snow.includes('450 m above sea level'), 'weather-widget: 4.2 cm next 24 h, 12 cm on the ground, freezing level 450 m');
  const spell = await p.textContent('.wx-spells li');
  check(/Today 9 PM to Mon 3 AM: 4\.2 cm, heaviest 1\.1 cm an hour around 11 PM \(2\.5 km grid\)/.test(spell), `weather-widget: snow spell timing and peak (got ${spell})`);
  check((await p.locator('.wx-bars i').count()) === 48, 'weather-widget: 48 hourly snow bars');
  check((await p.locator('.wx-week > div').count()) === 7, 'weather-widget: 7-day list');
  await p.click('.wx-grid-btn'); await p.waitForTimeout(400);
  const around = new URL(sent.at(-1)).searchParams;
  check(around.get('latitude').split(',').length === 25 && (await p.locator('.wx-grid div').count()) === 25 && (await p.locator('.wx-grid div.me').count()) === 1, 'weather-widget: snow around shows a 5 by 5 grid with your place in the middle');
  check((await p.locator('.wx-grid div').nth(24).textContent()).startsWith('22.8'), 'weather-widget: each square shows its own 24 h snow (south-east corner 22.8)');
  await p.selectOption('.wx-units', 'imperial'); await p.waitForTimeout(400);
  check(new URL(sent.at(-1)).searchParams.get('precipitation_unit') === 'inch' || sent.some((s) => s.includes('temperature_unit=fahrenheit')), 'weather-widget: imperial units are asked for');
  await p.fill('.wx-ll', '10.7867, 76.6548'); await p.click('.wx-ll-go'); await p.waitForTimeout(400);
  check(new URL(sent.filter((s) => !s.includes('%2C')).at(-1)).searchParams.get('models') === 'ecmwf_ifs' && (await p.textContent('.wx-place')).includes('Near Palakkad'), 'weather-widget: coordinates near Palakkad use ECMWF IFS');
  await p.fill('.wx-ll', 'abc'); await p.click('.wx-ll-go');
  check((await p.textContent('.wx-msg')).includes('Type latitude then longitude'), 'weather-widget: bad coordinates give a message');
  check(await p.evaluate(() => document.documentElement.scrollWidth <= 375), 'weather-widget: no sideways scroll at 375 px');
  // The installable page: a link with a place opens straight to it.
  await p.goto(`${BASE}/widgets/weather/?lat=43.46&lon=-80.52&name=Waterloo`); await p.waitForTimeout(500);
  check((await p.textContent('.wx-place')) === 'Waterloo' && (await p.locator('.wx-edit').isHidden()), 'weather-widget: /widgets/weather/ opens with the place, settings folded');
  const man = await (await fetch(BASE + (await p.getAttribute('link[rel=manifest]', 'href')))).json();
  check(man.id === '/widgets/weather/' && man.start_url === '/widgets/weather/', 'weather-widget: own manifest');
  check(!errs.length, `weather-widget: no page errors ${errs.join(' ')}`);
  await ctx.close();
};

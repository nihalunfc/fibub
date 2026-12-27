// #T2386 Pump Prices. The two live feeds are mocked in their real shapes (read 2026-12-27), so the checks do not
// depend on today's prices.
export const path = '/vehicles/pump-prices/';
const now = Date.now(), iso = (h) => new Date(now - h * 3600e3).toISOString();
const uk = (id, name, brand, lat, prices, more = {}) => ({ node_id: id, trading_name: name, brand_name: brand, is_motorway: false, is_supermarket: false, is_temporarily_closed: false, is_permanently_closed: false, amenities: [], location: { address_line_1: '1 HIGH STREET', address_line_2: '', city: 'LEEDS', postcode: 'LS1 1AA', latitude: lat, longitude: -1.549 }, prices: prices.map(([fuel_type, price, h]) => ({ fuel_type, price, price_last_updated: iso(h) })), ...more });
const UK = { stations: [
  uk('a', 'NEAR GARAGE', 'SHELL', 53.8, [['E10', 150, 3], ['B7_STANDARD', 170.9, 3]]),
  uk('b', 'FAR <b>STATION', 'ESSO', 53.83, [['E10', 149.5, 24 * 20]]),
  uk('c', 'TYPING SLIP', 'BP', 53.801, [['E10', 1.499, 1]]),
  uk('d', 'WAY OUT', 'JET', 54.2, [['E10', 120, 1]]),
], meta: { lastUpdated: { prices: iso(0.1) } } };
const st = (Name, brand, lat, reg) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [-73.71, lat] }, properties: { Name, brand, Address: '1 rue Test, Laval', PostalCode: 'H7A 1A1', Status: 'En opération', Prices: [{ GasType: 'Régulier', IsAvailable: true, Price: reg }, { GasType: 'Diesel', IsAvailable: false, Price: null }] } });
const QC = { type: 'FeatureCollection', metadata: { generated_at: iso(0.05) }, features: [st('9000 Québec Inc.', 'Costco', 45.58, '149.4¢'), st('Garage Test', 'Aucun', 45.571, '152.9¢')] };
export default async ({ page, check, BASE }) => {
  const asked = []; let down = false;
  await page.context().route(BASE + '/api/fuel/**', (r) => { const p = new URL(r.request().url()).pathname; asked.push(p); return down ? r.fulfill({ status: 503, json: { error: 'x' } }) : r.fulfill({ json: p.endsWith('/qc') ? QC : UK }); });
  await page.context().route(BASE + '/pump/places.json', (r) => r.fulfill({ json: { codes: { LS1: [53.8, -1.549] }, towns: [['Leeds', 53.8, -1.549, 'uk'], ['Montréal', 45.51, -73.57, 'qc'], ['Laval', 45.57, -73.71, 'qc'], ['York', 53.96, -1.08, 'uk']] } }));
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  const names = () => page.$$eval('.pp-list > li b', (e) => e.map((x) => x.textContent));
  const go = async (t) => { await page.fill('.pp-q', t); await page.waitForSelector('.pp-sugg button'); await page.press('.pp-q', 'Enter'); await page.waitForTimeout(250); };
  await go('ls1 1aa');
  check((await names()).join('|') === 'FAR <b>STATION|Near Garage', `pump-prices: cheapest first, slip and far one left out, names escaped (${await names()})`);
  check(asked.every((p) => /^\/api\/fuel\/uk\/\d{3}_-?\d+$/.test(p)) && new Set(asked).size === asked.length, `pump-prices: asks only for whole squares, each once (${asked})`);
  const t = await page.textContent('.pp-list');
  check(/Old price, check first/.test(t) && /set by the station 3 hours ago/.test(t) && /Diesel \(B7\) 170\.9/.test(t), 'pump-prices: age, old-price tag and other fuels');
  await page.selectOption('.pp-sort', 'best'); await page.waitForTimeout(100);
  check((await names())[0] === 'Near Garage' && /in all/.test(await page.textContent('.pp-list')), 'pump-prices: the drive makes the near one cheapest');
  await page.fill('.pp-l', '0'); await page.waitForTimeout(50);
  check(await page.isVisible('.pp-err'), 'pump-prices: zero litres gives a message'); await page.fill('.pp-l', '40');
  await page.selectOption('.pp-fuel', 'B7_STANDARD'); await page.waitForTimeout(100);
  check((await names()).length === 1, 'pump-prices: diesel shows only stations with a diesel price');
  await page.selectOption('.pp-sort', 'cheap');
  await go('laval');
  check((await names()).join('|') === 'Costco|Garage Test' && /149\.4/.test(await page.textContent('.pp-list')) && /Members only/.test(await page.textContent('.pp-list')) && asked.at(-1) === '/api/fuel/qc', `pump-prices: Quebec (${await names()})`);
  await page.fill('.pp-q', 'montreal'); await page.waitForTimeout(100);
  check(/Montréal/.test(await page.textContent('.pp-sugg')), 'pump-prices: search ignores accents');
  down = true; await go('york');
  check(/not answering/.test(await page.textContent('.pp-err')) && !(await page.isVisible('.pp-out')), 'pump-prices: says so when the feed is down');
  down = false; await go('leeds');
  check(await page.isVisible('.pp-out') && !(await page.isVisible('.pp-err')), 'pump-prices: recovers');
};

// #T1421 Speed Distance
export const path = '/everyday/speed-distance-time/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/speed-distance-time/`); await page.waitForTimeout(300);
  await page.selectOption('.sdt [data-k=find]', 'speed'); await page.waitForTimeout(100);
  check(/Speed: 60 km\/h/.test(await page.textContent('.sdt .sdt-main')), 'speed-distance-time: 150 km in 2:30 is 60 km/h');
  await page.selectOption('.sdt [data-k=find]', 'time'); await page.fill('.sdt [data-k=dist]', '120'); await page.fill('.sdt [data-k=speed]', '50'); await page.waitForTimeout(100);
  check(/Time: 2:24:00/.test(await page.textContent('.sdt .sdt-main')), 'speed-distance-time: 120 km at 50 km/h is 2:24:00');
  await page.selectOption('.sdt [data-k=su]', 'mph'); await page.waitForTimeout(100);
  check(/Time: 1:29:/.test(await page.textContent('.sdt .sdt-main')), 'speed-distance-time: unit change changes the answer');
  check(/Average speed 48 /.test(await page.textContent('.sdt .sdt-avg')), 'speed-distance-time: average of 60 and 40 over equal legs is 48');
  check(/5:00 per km/.test(await page.textContent('.sdt .sdt-pace')), 'speed-distance-time: 12 km/h is 5:00 per km');
};

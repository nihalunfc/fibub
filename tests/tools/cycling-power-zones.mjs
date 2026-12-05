// #T1203 Cycling zones
export const path = '/everyday/cycling-power-zones/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/cycling-power-zones/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.cz .cz-big')).trim();
  const rows = async () => page.locator('.cz tbody tr').allTextContents();
  check((await big()) === 'FTP about 228 W', 'cycling-power-zones: 240 W x 0.95 = FTP 228 W');
  let r = await rows();
  check(r.length === 7 && r[3].includes('207–239 W') && r[3].includes('91–105%'), 'cycling-power-zones: zone 4 = 207 to 239 W (91 to 105%)');
  check((await page.textContent('.cz .cz-say')).includes('3.26 W/kg') && (await page.textContent('.cz .cz-say')).includes('club-level'), 'cycling-power-zones: 228 W / 70 kg = 3.26 W/kg');
  await page.selectOption('.cz [data-k="how"]', 'ramp'); await page.fill('.cz [data-k="w"]', '400');
  check((await big()) === 'FTP about 300 W', 'cycling-power-zones: ramp 400 W x 0.75 = 300 W');
  await page.fill('.cz [data-k="hr"]', '165'); r = await rows();
  check(r[3].includes('157–173 bpm') && r[0].includes('up to 112 bpm'), 'cycling-power-zones: LTHR 165 -> zone 4 157 to 173 bpm');
  await page.selectOption('.cz [data-k="wu"]', 'lb'); await page.fill('.cz [data-k="kg"]', '154.324');
  check((await page.textContent('.cz .cz-say')).includes('4.29 W/kg'), 'cycling-power-zones: 154.3 lb = 70 kg -> 4.29 W/kg');
  await page.fill('.cz [data-k="w"]', '-5');
  check((await big()).includes('more than 0') && !(await page.textContent('.cz')).includes('NaN'), 'cycling-power-zones: negative power gives a message, no NaN');
};

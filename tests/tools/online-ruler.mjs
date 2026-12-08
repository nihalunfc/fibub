// #T1481 Online ruler
export const path = '/everyday/online-ruler/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/online-ruler/`); await page.waitForTimeout(400);
  check((await page.textContent('.or .or-status')).includes('Not calibrated'), 'ruler: starts uncalibrated');
  await page.selectOption('.or .or-method', 'screen');
  await page.fill('.or .or-diag', '13.3'); await page.fill('.or .or-w', '1920'); await page.fill('.or .or-hh', '1080');
  const s = await page.textContent('.or .or-status');
  check(s.includes('6.521') && s.includes('165.6'), 'ruler: 13.3 inch 1080p gives 6.521 px/mm and 165.6 ppi');
  await page.selectOption('.or .or-method', 'card');
  await page.focus('.or .or-cv');
  for (let i = 0; i < 25; i++) await page.keyboard.press('ArrowRight');
  const r = await page.textContent('.or .or-read');
  check(r.includes('25.0 mm') && r.includes('2.5 cm'), 'ruler: arrow keys move the mark 25 mm');
  await page.selectOption('.or .or-dir', 'v');
  check((await page.textContent('.or .or-read')).includes('25.0 mm'), 'ruler: vertical keeps the mark');
};

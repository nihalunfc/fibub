// #T1482 White noise
export const path = '/everyday/noise-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/noise-generator/`); await page.waitForTimeout(300);
  check((await page.innerText('.nz .nz-warn')).includes('American Academy of Pediatrics'), 'noise-generator: baby volume note shown');
  await page.fill('.nz .nz-pink', '60'); await page.waitForTimeout(100);
  check((await page.innerText('.nz .nz-v-pink')).includes('60%'), 'noise-generator: slider label updates');
  await page.click('.nz [data-pre="fan"]'); await page.waitForTimeout(400);
  check((await page.inputValue('.nz .nz-brown')) === '90', 'noise-generator: fan preset sets brown to 90');
  check((await page.innerText('.nz .nz-state')) === 'Playing', 'noise-generator: preset starts playing');
  await page.selectOption('.nz .nz-timer', '15'); await page.waitForTimeout(700);
  check((await page.innerText('.nz .nz-left')).includes('Stops in'), 'noise-generator: timer counts down');
  await page.click('.nz .nz-play'); await page.waitForTimeout(200);
  check((await page.innerText('.nz .nz-state')) === 'Stopped', 'noise-generator: stop works');
};

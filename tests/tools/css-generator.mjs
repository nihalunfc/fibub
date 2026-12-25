// #T1416 CSS Generator
export const path = '/everyday/css-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/css-generator/`); await page.waitForTimeout(300);
  const out = async () => await page.inputValue('.cg .cg-out');
  check((await out()).startsWith('box-shadow: 0 4px 12px 0 rgb(0 0 0 / 0.25)'), 'css-generator: default shadow layer');
  await page.click('.cg [data-t="radius"]'); await page.fill('.cg [data-k="r-tl"]', '8');
  check((await out()) === 'border-radius: 8px;', 'css-generator: linked radius corners');
  await page.click('.cg [data-t="gradient"]'); await page.fill('.cg [data-k="g-angle"]', '90');
  check((await out()).startsWith('background: linear-gradient(90deg, #1a56db 0%, #7e3af2 100%)'), 'css-generator: gradient angle');
  await page.click('.cg [data-t="clamp"]');
  check((await out()) === 'font-size: clamp(1rem, 0.833rem + 0.833vw, 1.5rem);', 'css-generator: clamp worked example');
  await page.fill('.cg [data-k="c-max"]', '32');
  check((await out()).includes('2rem'), 'css-generator: max change updates clamp');
};

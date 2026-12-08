// #T1583 Logo maker
export const path = '/documents/logo-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/logo-maker/`); await page.waitForTimeout(300);
  const svg = async () => await page.innerHTML('.lgm .lgm-light');
  check((await svg()).includes('Green Leaf') && (await svg()).includes('Fresh and local'), 'logo-maker: shows the name and tagline');
  await page.fill('.lgm .lgm-name', 'Blue Door'); await page.waitForTimeout(100);
  check((await svg()).includes('Blue Door') && (await page.innerHTML('.lgm .lgm-dark')).includes('Blue Door'), 'logo-maker: typing a name updates both previews');
  await page.selectOption('.lgm .lgm-layout', 'badge-circle'); await page.waitForTimeout(100);
  check((await svg()).includes('<circle'), 'logo-maker: round badge draws a circle');
  await page.selectOption('.lgm .lgm-layout', 'text'); await page.waitForTimeout(100);
  check(!(await svg()).includes('<circle') && !(await svg()).includes('<polygon'), 'logo-maker: text only has no mark');
  await page.selectOption('.lgm .lgm-layout', 'icon-left'); await page.selectOption('.lgm .lgm-mark', 'initials'); await page.waitForTimeout(100);
  check((await svg()).includes('>BD<'), 'logo-maker: initials BD');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.lgm .lgm-svg')]);
  check(dl.suggestedFilename() === 'blue-door.svg', 'logo-maker: SVG downloads as blue-door.svg');
};

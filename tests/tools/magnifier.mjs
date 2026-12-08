// #T1573 Magnifier
export const path = '/everyday/magnifier/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/magnifier/`); await page.waitForTimeout(300);
  check(await page.isVisible('.mg .mg-on'), 'magnifier: start button shown');
  check(await page.isDisabled('.mg .mg-freeze') && await page.isDisabled('.mg .mg-zoom'), 'magnifier: freeze and zoom wait for the camera');
  await page.click('.mg [data-look="invert"]');
  check((await page.getAttribute('.mg [data-look="invert"]', 'aria-pressed')) === 'true', 'magnifier: invert toggles on');
  check((await page.innerText('.mg')).includes('never recorded'), 'magnifier: says nothing is recorded');
};

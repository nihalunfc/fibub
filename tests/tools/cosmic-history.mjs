// #T2222 Cosmic history: the animation loads for every model, the fate and chapters follow the model,
// the time bar moves the readouts, play advances, and a closed universe crunches.
export const path = '/science/cosmic-history/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/cosmic-history/`); await page.waitForTimeout(600);
  const fate = () => page.textContent('.ch .ch-fate');
  check((await fate()).includes('Big Freeze') && (await fate()).includes('13.79'), 'cosmic-history: ΛCDM is a Big Freeze, 13.79 billion years old');
  check((await page.$$('.ch .ch-chips button')).length === 10, 'cosmic-history: ΛCDM has 10 chapters');
  const seekTo = (v) => page.evaluate((v) => { const s = document.querySelector('.ch .ch-seek'); s.value = String(v); s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); }, v);
  await seekTo(5); await page.waitForTimeout(200);
  check((await page.textContent('.ch .ch-facts')).includes('372 thousand years'), 'cosmic-history: start of the dark ages is the CMB at 372 thousand years');
  await page.goto(`${BASE}/science/cosmic-history/?de=planck18-w`); await page.waitForTimeout(600);
  check((await fate()).includes('Big Rip in 386 billion years'), 'cosmic-history: Planck 2018 w = −1.03 rips in 386 billion years');
  check((await page.textContent('.ch .ch-ev')).includes('The Milky Way is torn apart'), 'cosmic-history: rip milestones listed');
  await page.selectOption('.ch .ch-de', 'desi2-y5'); await page.waitForTimeout(400);
  check((await fate()).includes('acceleration ends in'), 'cosmic-history: DESI CPL fit stops accelerating');
  await page.selectOption('.ch .ch-de', 'linear'); await page.waitForTimeout(400);
  check(!(await page.locator('.ch .ch-warn').isHidden()), 'cosmic-history: linear-z model warns about its early universe');
  await page.selectOption('.ch .ch-de', 'lcdm'); await page.waitForTimeout(300);
  await page.click('.ch .ch-all'); await page.waitForTimeout(600);
  check((await page.$$('.ch .ch-tab tbody tr')).length === 13, 'cosmic-history: all 13 models compared');
  await page.evaluate(() => document.querySelectorAll('.ch details').forEach((d) => (d.open = true)));
  await page.uncheck('.ch .ch-flat'); await page.fill('.ch .ch-ol', '0'); await page.fill('.ch .ch-om', '2'); await page.waitForTimeout(400);
  check((await fate()).includes('Big Crunch'), 'cosmic-history: Ωm = 2 with no dark energy crunches');
  await seekTo(0); await page.click('.ch .ch-play'); await page.waitForTimeout(1500);
  check(Number(await page.inputValue('.ch .ch-seek')) > 0.1, 'cosmic-history: Play moves through time');
  await page.click('.ch .ch-play');
};

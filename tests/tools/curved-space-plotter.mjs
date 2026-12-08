// #T1334 Curved space
export const path = '/science/curved-space-plotter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/curved-space-plotter/`); await page.waitForTimeout(800);
  const table = async () => page.$$eval('.cs-st tr', (r) => Object.fromEntries(r.map((x) => [x.cells[0].textContent, x.cells[1].textContent])));
  let t = await table();
  const km = Number(/([\d.]+) km/.exec(t['On Earth (radius 6371 km)'])?.[1]);
  check(Math.abs(km - 5570) < 20, `curved-space-plotter: London to New York is about 5570 km (${km})`);
  // octant triangle
  await page.selectOption('.cs-ex', 'octant'); await page.waitForTimeout(400); t = await table();
  check(/270/.test(t['Angle sum']) && /1\.5708/.test(t['Angle excess = area on the unit sphere']), `curved-space-plotter: octant triangle sums to 270 and has area pi/2 (${t['Angle sum']})`);
  // antipodal (broken)
  await page.selectOption('.cs-ex', 'antipodal'); await page.waitForTimeout(400); t = await table();
  check(/undefined/.test(t['Initial bearing']) && !(await page.textContent('.cs')).includes('NaN'), 'curved-space-plotter: antipodal points report an undefined bearing, no NaN');
  // bad formula
  await page.fill('.cs-fi', 'foo(lat'); await page.waitForTimeout(300);
  check(await page.locator('.cs-err').isVisible(), 'curved-space-plotter: bad formula gives a friendly message');
  await page.fill('.cs-fi', 'cos(lat)'); await page.waitForTimeout(300);
  // hyperbolic triangle
  await page.click('[data-sp="hyp"]'); await page.waitForTimeout(500);
  await page.selectOption('.cs-ex', 'htri'); await page.waitForTimeout(400); t = await table();
  const sum = Number(/([\d.]+)°/.exec(t['Angle sum'])?.[1]);
  check(sum < 180 && sum > 0, `curved-space-plotter: hyperbolic triangle angle sum below 180 (${sum})`);
  await page.selectOption('.cs-ex', 'hpar'); await page.waitForTimeout(400); t = await table();
  const miss = Number(/^(\d+) never/.exec(t['Of 72 lines through C'])?.[1]);
  check(miss > 5, `curved-space-plotter: many lines through C miss line AB (${miss} of 72)`);
  // torus
  await page.click('[data-sp="torus"]'); await page.waitForTimeout(500);
  await page.selectOption('.cs-ex', 'tclosed'); await page.waitForTimeout(400); t = await table();
  check(/3\.6056/.test(t['Closes after length']) && /back at the start/.test(t['Line length now']), `curved-space-plotter: slope 2:3 closes after sqrt(13) (${t['Closes after length']})`);
  // black hole
  await page.click('[data-sp="bh"]'); await page.waitForTimeout(500);
  await page.selectOption('.cs-ex', 'bcapture'); await page.waitForTimeout(500); t = await table();
  check(/captured/.test(Object.values(t).join(' ')), 'curved-space-plotter: ray with b = 2.4 is captured');
  await page.selectOption('.cs-ex', 'bweak'); await page.waitForTimeout(500); t = await table();
  check(/escapes/.test(Object.values(t).join(' ')) && /2\.598/.test(t['Critical impact parameter']), 'curved-space-plotter: ray with b = 7 escapes; critical b is 2.598');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cs-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'curved-space-plotter: PNG downloads');
};

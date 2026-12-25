// #T2054 Signed distance fields
export const path = '/science/signed-distance-fields/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/signed-distance-fields/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.sdf-ex', String(i)); await page.waitForTimeout(700); };
  const paint = () => page.evaluate(() => { const d = document.querySelector('.sdf-cv').getContext('2d').getImageData(0, 0, 720, 720).data; let b = 0, o = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 2] > d[i] + 30) b++; else if (d[i] > d[i + 2] + 40) o++; } return [b, o]; });
  // circle of radius 0.6: perimeter 3.77, mostly blue outside and some orange inside
  const per = parseFloat(await txt('.sdf-fper')); check(Math.abs(per - 2 * Math.PI * 0.6) < 0.03, `signed-distance-fields: circle r 0.6 zero line is ${per} long (3.77)`);
  const [b, o] = await paint(); check(b > 50000 && o > 5000, `signed-distance-fields: blue outside and orange inside are painted (${b}, ${o})`);
  check((await txt('.sdf-feik')).startsWith('0%') || parseFloat(await txt('.sdf-feik')) < 2, `signed-distance-fields: exact circle has slope 1 (${await txt('.sdf-feik')})`);
  check((await txt('.sdf-trace')).includes('hit the surface') && !(await txt('.sdf-trace')).includes('NaN'), `signed-distance-fields: default ray hits (${(await txt('.sdf-trace')).slice(0, 70)})`);
  // all examples show no NaN and give a ray message
  const names = await page.locator('.sdf-ex option').allTextContents();
  check(names.length >= 12 && names.filter((n) => n.startsWith('Broken')).length >= 4, `signed-distance-fields: ${names.length} examples with broken ones`);
  for (let i = 1; i < names.length; i++) { await ex(i); const t = await txt('.sdf'); if (/NaN|undefined|Infinity/.test(t) || !(await txt('.sdf-trace')).includes('Ray')) check(false, `signed-distance-fields: example "${names[i]}" shows a bad value`); }
  // broken: intersection -> pink + lower bound
  await ex(8); check((await txt('.sdf-verdict')).includes('lower bound'), `signed-distance-fields: intersection is a lower bound (${(await txt('.sdf-verdict')).slice(0, 70)})`);
  // broken: stretch -> overestimate, unsafe ray
  await ex(10); check((await txt('.sdf-verdict')).includes('overestimates') && (await txt('.sdf-trace')).includes('unsafe'), `signed-distance-fields: naive stretch overshoots (${(await txt('.sdf-trace')).slice(0, 90)})`);
  check(parseFloat(await txt('.sdf-feik')) > 50, `signed-distance-fields: slope check fails over most of the view (${await txt('.sdf-feik')})`);
  // the safe factor repairs it
  await ex(11); check((await txt('.sdf-verdict')).includes('lower bound') && (await txt('.sdf-trace')).includes('safe'), `signed-distance-fields: safe factor gives a lower bound (${(await txt('.sdf-verdict')).slice(0, 60)})`);
  // union is exact outside
  await ex(1); check((await txt('.sdf-ftru')).length > 0 && !(await txt('.sdf-verdict')).includes('overestimates'), `signed-distance-fields: union never overestimates (${(await txt('.sdf-verdict')).slice(0, 60)})`);
  // typed formula: bad text gives a message, good text works
  await ex(7); await page.fill('.sdf-A-f', 'x^2 +'); await page.waitForTimeout(500);
  check(!(await page.locator('.sdf-err').isHidden()), 'signed-distance-fields: unreadable formula shows a message');
  await page.fill('.sdf-A-f', 'x^2 + y^2 - 0.25'); await page.waitForTimeout(500);
  check((await page.locator('.sdf-err').isHidden()) && Math.abs(parseFloat(await txt('.sdf-fper')) - Math.PI) < 0.05, `signed-distance-fields: formula circle of radius 0.5 has length pi (${await txt('.sdf-fper')})`);
  // drag the start point: the ray changes
  await ex(0); await page.locator('.sdf-cv').scrollIntoViewIfNeeded(); const bb = await page.locator('.sdf-cv').boundingBox(); const before = await txt('.sdf-steps');
  await page.mouse.click(bb.x + bb.width * 0.2, bb.y + bb.height * 0.3); await page.waitForTimeout(500);
  check((await txt('.sdf-steps')) !== before, 'signed-distance-fields: tapping moves the ray start');
  // smooth min slider and repeat
  await ex(2); await page.fill('.sdf-k', '0.9'); await page.dispatchEvent('.sdf-k', 'input'); await page.waitForTimeout(400);
  check(!(await txt('.sdf')).includes('NaN'), 'signed-distance-fields: smooth k slider works');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sdf-png')]); check(dl.suggestedFilename().endsWith('.png'), 'signed-distance-fields: PNG downloads');
};

// #T1604 Algebraic curves
export const path = '/science/algebraic-curves/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/algebraic-curves/`); await page.waitForTimeout(500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ready = () => page.waitForFunction(() => !document.querySelector('.ac-facts').innerHTML.includes('Working') && document.querySelector('.ac-facts').children.length > 0 && document.querySelector('.ac-wait').hidden, null, { timeout: 60000 });
  const painted = () => page.evaluate(() => { const c = document.querySelector('.ac-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 2] < 150 || (d[i] < 60 && d[i + 2] > 150)) n++; return n; });
  await ready();
  let f = await txt('.ac-facts');
  check(f.includes('Genus0') && f.includes('Degree d3') && f.includes('Sum of deltas1'), `algebraic-curves: folium degree 3, delta 1, genus 0 (${f.slice(0, 160)})`);
  check((await txt('.ac-sing')).includes('node') && (await txt('.ac-sing')).includes('(0, 0)'), 'algebraic-curves: node at (0, 0)');
  check(await painted() > 300, `algebraic-curves: the curve is drawn (${await painted()} px)`);
  // lemniscate: 3 singular points, genus 0, local view shows Newton polygon
  await page.selectOption('.ac-ex', 'lemn'); await ready();
  f = await txt('.ac-facts'); check(f.includes('3 singular points') && f.includes('Genus0'), `algebraic-curves: lemniscate has 3 singular points, genus 0 (${f.slice(0, 140)})`);
  check(await page.locator('.ac-local').isVisible() && (await txt('.ac-ltext')).includes('node'), 'algebraic-curves: local card shows the node');
  // astroid: delta 10
  await page.selectOption('.ac-ex', 'astroid'); await ready();
  f = await txt('.ac-facts'); check(f.includes('Sum of deltas10') && f.includes('Genus0'), `algebraic-curves: astroid delta 10, genus 0 (${f.slice(0, 140)})`);
  check((await page.locator('.ac-sing tr').count()) === 11, 'algebraic-curves: astroid lists 10 singular points');
  // cusp: Puiseux 3/2
  await page.selectOption('.ac-ex', 'cusp'); await ready();
  check((await txt('.ac-ltext')).includes('^(3/2)'), `algebraic-curves: cusp shows y ~ x^(3/2) (${(await txt('.ac-ltext')).slice(0, 160)})`);
  // elliptic: smooth, genus 1
  await page.selectOption('.ac-ex', 'elliptic'); await ready();
  check((await txt('.ac-facts')).includes('Genus1') && (await txt('.ac-sing')).includes('smooth everywhere'), 'algebraic-curves: elliptic curve is smooth with genus 1');
  // Bezout: concentric circles, 4 points none visible
  await page.selectOption('.ac-ex', 'circles'); await ready(); await page.waitForSelector('.ac-bez:not([hidden])');
  const b = await txt('.ac-bfacts'); check(b.includes('Bezout says4') && b.includes('Found4') && b.includes('Real and visible0'), `algebraic-curves: two circles, 4 by Bezout, none visible (${b.slice(0, 120)})`);
  // empty curve: no real points, still a curve
  await page.selectOption('.ac-ex', 'empty'); await ready();
  check((await txt('.ac-facts')).includes('Genus0') && !(await txt('.ac')).includes('NaN'), 'algebraic-curves: x^2+y^2+1 has genus 0 and no NaN');
  // repeated factor message
  await page.selectOption('.ac-ex', 'repeat'); await ready();
  check((await txt('.ac-genus')).includes('repeated factor'), 'algebraic-curves: (x-y)^2 explains the repeated factor');
  // typed bad input and a typed good curve
  await page.fill('.ac-f', 'x^2.5+y'); await page.waitForTimeout(600);
  check(await page.locator('.ac-err').isVisible(), 'algebraic-curves: bad power gives a message');
  await page.fill('.ac-f', 'y^2 = x^2*(x+1)'); await page.waitForTimeout(500); await ready();
  check((await txt('.ac-facts')).includes('Genus0') && (await txt('.ac-sing')).includes('node'), 'algebraic-curves: typed nodal cubic');
  // tap reads a tangent
  await page.locator('.ac-cv').scrollIntoViewIfNeeded();
  const bb = await page.locator('.ac-cv').boundingBox();
  await page.mouse.click(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); await page.waitForTimeout(200);
  check((await txt('.ac-read')).length > 10, `algebraic-curves: tap reads a point (${await txt('.ac-read')})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ac-png')]); check(dl.suggestedFilename().endsWith('.png'), 'algebraic-curves: PNG downloads');
  await page.selectOption('.ac-ex', 'lemn'); await ready(); await page.locator('.ac-local').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'algebraic-curves-375.png' });
};

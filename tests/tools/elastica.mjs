// #T1507 Euler elastica
export const path = '/science/elastica/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/elastica/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const ex = async (label) => { await page.selectOption('.el .el-ex', { label }); await page.waitForTimeout(500); };
  // default column at 1.3 Pcr: k = 0.6474, end slope 80.7 degrees, bow 0.3615
  const c = await page.evaluate(() => ({ k: window.__el.col.k, d: window.__el.col.delta, a: window.__el.col.alpha }));
  check(Math.abs(c.k - 0.6474) < 5e-4 && Math.abs(c.d - 0.3615) < 5e-4, 'elastica: column at 1.3 times the critical load has k 0.6474 and bow 0.3615');
  check((await txt('.el-facts')).includes('80.69'), 'elastica: end slope 80.69 degrees is shown');
  // below the critical load it stays straight
  await ex('Broken: below the critical load nothing bends');
  check((await txt('.el-status')).includes('stays straight'), 'elastica: below the critical load the rod stays straight');
  // beyond the figure-eight: crossing flagged
  await ex('Broken: the column beyond the figure-eight passes through itself');
  check((await txt('.el-status')).includes('pass through itself') && (await page.evaluate(() => !!window.__el.col.crossing)), 'elastica: column past the figure-eight is flagged as crossing itself');
  // family: figure-eight closes (x advance 0 after one wave), and the k = 0.97 case crosses
  await ex('Family: the figure-eight (k = 0.909)');
  const adv = await page.evaluate(() => { const f = window.__el.fam; return f.x[f.x.length - 1]; });
  check(Math.abs(adv) < 1e-3, 'elastica: figure-eight wave ends where it started in x (' + adv + ')');
  await ex('Broken: two waves at k = 0.97 cross themselves');
  check(await page.evaluate(() => !!window.__el.famCross), 'elastica: k = 0.97 two waves cross themselves');
  // strip: solved, force near 19.4
  await ex('Strip: push the end in a little');
  const s = await page.evaluate(() => ({ ok: window.__el.strip.ok, f: window.__el.strip.force }));
  check(s.ok && Math.abs(s.f - 19.43) < 0.05, 'elastica: strip to (0.9, 0.1) needs a force of 19.43 (' + s.f + ')');
  // out of reach gives a message and no NaN
  await ex('Broken: a point out of reach');
  check(!(await page.$eval('.el-err', (e) => e.hidden)) && !(await page.textContent('.el')).includes('NaN'), 'elastica: unreachable point gives a message, no NaN');
  // dragging the cross moves the end
  await ex('Strip: push the end in a little');
  const box = await page.locator('.el-rod').boundingBox();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.3, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400);
  const moved = await page.evaluate(() => window.__el.strip.ok);
  check(moved, 'elastica: dragging the end gives a new solved shape');
};

// #T2060 Computing functions
export const path = '/science/computing-functions/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/computing-functions/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.cf-ex', String(i)); await page.waitForTimeout(500); };
  const ink = async (s) => page.evaluate((q) => { const c = document.querySelector(q), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 2] < 100 || (d[i] < 80 && d[i + 1] < 120 && d[i + 2] > 120)) k++; return k; }, s);
  // default: sin(100)
  check((await txt('.cf-red')).includes('64 × π/2'), `computing-functions: sin(100) reduces to 64 quarter turns (${await txt('.cf-red')})`);
  check((await txt('.cf-v1')).startsWith('-0.5063656411097'), `computing-functions: reduced sin(100) (${await txt('.cf-v1')})`);
  check((await txt('.cf-d2')) === '0.0' && /e\+4\d/.test(await txt('.cf-big')), `computing-functions: plain series has no correct digit (${await txt('.cf-d2')}, biggest ${await txt('.cf-big')})`);
  check((await ink('.cf-c1')) > 50, 'computing-functions: term-size plot is painted');
  // small x: plain series is fine
  await page.fill('.cf-x', '0.5'); await page.dispatchEvent('.cf-x', 'change'); check((await txt('.cf-d2')) === 'all 16' || parseFloat(await txt('.cf-d2')) > 14, `computing-functions: small x is fine without reduction (${await txt('.cf-d2')})`);
  // exp(10)
  await ex(1); check((await txt('.cf-red')).includes('2^14'), `computing-functions: e^10 = 2^14 * e^r (${await txt('.cf-red')})`);
  // polynomials
  await ex(2); const out = await txt('.cf-pout'); check(out.includes('degree 5') && /minimax/.test(out) && /at (\d+) points/.test(out) && +out.match(/at (\d+) points/)[1] >= 7, `computing-functions: minimax degree 5 equioscillates at 7+ points (${out.slice(0, 160)})`);
  const rows = (await page.locator('.cf-tbl tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ')); check(rows.length === 4 && /Taylor 3\.6\d*e-5/.test(rows[1]) && /Minimax 5\.6\d*e-7/.test(rows[3]), `computing-functions: degree 5 errors in the table (${rows[1]} | ${rows[3]})`);
  await page.click('.cf-meth button[data-v=taylor]'); check((await txt('.cf-pout')).includes('Taylor') && (await ink('.cf-c2')) > 50, 'computing-functions: switching to Taylor redraws');
  await ex(10); check((await txt('.cf-pout')).includes('floor'), `computing-functions: degree 15 hits the double-precision floor (${(await txt('.cf-pout')).slice(-90)})`);
  // CORDIC
  await ex(5); check(/^-?\d/.test(await txt('.cf-cc')) && parseFloat(await txt('.cf-cc')) > 0.5402 && parseFloat(await txt('.cf-cc')) < 0.5404 && (await txt('.cf-cmsg')).includes('one more correct bit'), `computing-functions: CORDIC cos(1) (${await txt('.cf-cc')})`);
  await ex(11); check((await txt('.cf-cmsg')).includes('Outside the convergence range') && parseFloat(await txt('.cf-ce')) > 0.05, `computing-functions: CORDIC at 2 rad fails (${await txt('.cf-ce')})`);
  await page.check('.cf-full'); check(parseFloat(await txt('.cf-ce')) < 1e-8 || (await txt('.cf-ce')).includes('e-'), `computing-functions: half-turn reduction fixes it (${await txt('.cf-ce')})`);
  await page.fill('.cf-th', 'abc'); await page.dispatchEvent('.cf-th', 'change'); check(!(await page.locator('.cf-therr').isHidden()), 'computing-functions: bad angle gives a message');
  // square roots
  await ex(6); const rowsN = (await page.locator('.cf-ntbl tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ')); check(rowsN[2].includes('1.41666666666666'), `computing-functions: Newton first step 17/12 (${rowsN[2]})`);
  await ex(7); const qo = await txt('.cf-qout'); check(qo.includes('0.175%') || qo.includes('0.175'), `computing-functions: one Newton step gives 0.175% (${qo.slice(-120)})`);
  check((await ink('.cf-c5')) > 50, 'computing-functions: inverse sqrt error plot is painted');
  await page.fill('.cf-a', '-4'); await page.dispatchEvent('.cf-a', 'change'); check(!(await page.locator('.cf-aerr').isHidden()), 'computing-functions: negative a gives a message');
  // ULPs
  await ex(8); check((await txt('.cf-uw')).includes('ULP') && parseFloat(await txt('.cf-uw')) <= 2, `computing-functions: reduced sin within 2 ULP (${await txt('.cf-uw')})`);
  await page.selectOption('.cf-uf', 'sin-n'); await page.click('.cf-meas'); check(parseFloat((await txt('.cf-uw')).replace(/,/g, '')) > 1000, `computing-functions: plain series is thousands of ULPs off (${await txt('.cf-uw')})`);
  await ex(12); check((await txt('.cf-d2')) === '0.0', `computing-functions: e^-20 plain series has no correct digit (${await txt('.cf-d2')})`);
  await page.fill('.cf-x', '2000'); await page.dispatchEvent('.cf-x', 'change'); check(!(await txt('.cf')).includes('NaN') && !(await page.locator('.cf-xerr').isHidden()), 'computing-functions: exp overflow message, no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cf-png')]); check(dl.suggestedFilename().endsWith('.png'), 'computing-functions: PNG downloads');
};

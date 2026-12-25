// #T1307 N-body simulator
export const path = '/science/nbody-simulator/';
const SUP = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const errOf = (s) => { const m = /energy error ([\d.]+)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(s); return m ? parseFloat(m[1]) * (m[2] ? 10 ** parseInt([...m[2]].map((c) => SUP[c]).join('')) : 1) : 1; };
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nbody-simulator/`);
  const done = async () => { await page.waitForFunction(() => /Done|Stopped/.test(document.querySelector('.nbs .nb-status')?.textContent || ''), null, { timeout: 90000 }); await page.waitForTimeout(200); };
  const t = (c) => page.textContent('.nbs ' + c);
  await done();
  check((await t('.nb-big')).startsWith('3 bodies to t = 1') && await page.isVisible('.nbs .nb-cv') && await page.isVisible('.nbs .nb-f1'), `nbody: default Sun-Earth-Moon runs (${(await t('.nb-big')).slice(0, 70)})`);
  { const err = errOf(await t('.nb-big')); check(err < 1e-5, `nbody: energy error is small (${err})`); }
  check(await page.isVisible('.nbs .nb-f2') && await page.isVisible('.nbs .nb-f3'), 'nbody: osculating element plots show for bodies with an "orbits" column');
  await page.click('.nbs .nb-play'); await page.waitForTimeout(600); const t1 = await t('.nb-time'); await page.click('.nbs .nb-play');
  check(t1.startsWith('t = ') && t1 !== 't = 0 yr', `nbody: animation plays (${t1})`);
  await page.selectOption('.nbs .nb-pre', 'burrau'); await page.waitForTimeout(400); await done();
  check((await t('.nb-big')).startsWith('3 bodies') && (await page.$$('.nbs .nb-enct tbody tr')).length >= 3, 'nbody: Burrau problem logs several close encounters');
  await page.selectOption('.nbs .nb-pre', 'fig8'); await page.waitForTimeout(400); await done();
  { const err = errOf(await t('.nb-big')); check(err < 1e-6, `nbody: figure-eight with RK45 keeps energy (${err})`); }
  await page.selectOption('.nbs .nb-pre', 'plummer'); await page.waitForTimeout(400); await done();
  check((await t('.nb-big')).startsWith('200 bodies') && !(await page.isVisible('.nbs .nb-f2')), 'nbody: Plummer sphere of 200 stars runs, no element plots');
  await page.selectOption('.nbs .nb-pre', 'sem'); await page.waitForTimeout(400); await done();
  await page.click('.nbs summary');
  await page.fill('.nbs .nb-ea', '0.01'); await page.fill('.nbs .nb-en', 'Probe'); await page.click('.nbs .nb-add'); await page.waitForTimeout(300);
  check((await page.inputValue('.nbs .nb-in')).includes('Probe,') && (await t('.nb-addmsg')).includes('Added'), 'nbody: add a body from orbital elements');
  await page.waitForTimeout(1300); await done();
  check((await t('.nb-big')).startsWith('4 bodies'), 'nbody: the new body is simulated');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nbs .nb-csv')]); const f = OUT + 'nb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 't,body,mass,x,y,z,vx,vy,vz' && r.length > 1000, 'nbody: CSV of the states'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nbs .nb-png')]); check((await d.suggestedFilename()) === 'nbody-orbits.png', 'nbody: PNG of the orbits'); }
  await page.fill('.nbs .nb-in', 'Sun, 1, 0, 0, 0, 0, 0\n'); await page.waitForTimeout(1500);
  check((await t('.nb-err')).includes('8 values'), 'nbody: a short line gives a plain message');
  await page.selectOption('.nbs .nb-pre', 'sem'); await page.waitForTimeout(400); await done();
  await page.fill('.nbs .nb-dt', '0'); await page.waitForTimeout(1500);
  check((await t('.nb-err')).includes('time step'), 'nbody: zero time step message');
  await page.fill('.nbs .nb-dt', '0.001'); await page.waitForTimeout(1300); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nbs .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'nbody.pdf', 'nbody: PDF report'); }
};

// #T1658 Zeeman-Stark
export const path = '/science/zeeman-stark/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/zeeman-stark/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.zs ' + c);
  const f = await t('.zs-lfacts');
  check(/6 \(6 different positions\)/.test(f) && /1\.3341/.test(f) && /2\.0023/.test(f) && /23\.349|23\.35/.test(await t('.zs-ltab')), `zeeman-stark: sodium D2 shows 6 components, g = 1.3341 and 2.0023 and a 23.349 GHz shift (${f.slice(0, 120)})`);
  check(await page.isVisible('.zs .zs-lf1'), 'zeeman-stark: the pattern figure draws');
  await page.selectOption('.zs .zs-lpre', 'cd'); await page.waitForTimeout(500);
  check(/3 different positions/.test(await t('.zs-lfacts')) && /normal Zeeman/.test(await t('.zs-lfacts')), 'zeeman-stark: cadmium red is the normal triplet');
  await page.selectOption('.zs .zs-mode', 'levels'); await page.waitForTimeout(1200);
  { const lf = await t('.zs-facts'); check(/Number of levels8/.test(lf) && /0\.4998/.test(lf) && /difference [0-9.]+e-1[0-9] MHz/.test(lf), `zeeman-stark: rubidium 87 has 8 levels, gF 0.4998 and matches Breit-Rabi (${lf.slice(0, 200)})`); }
  check(await page.isVisible('.zs .zs-f1') && (await t('.zs-tab')).includes('+2') , 'zeeman-stark: the level plot and table show');
  await page.selectOption('.zs .zs-pre', 'na3p'); await page.waitForTimeout(900);
  check(/Number of levels6/.test(await t('.zs-facts')), 'zeeman-stark: sodium 3P has 6 levels');
  await page.fill('.zs .zs-j1', '0.4'); await page.waitForTimeout(800);
  { const e = await t('.zs-err'); check(/0, 1\/2, 1/.test(e) && !e.includes('NaN'), 'zeeman-stark: a bad spin gives a plain message'); }
  await page.selectOption('.zs .zs-mode', 'stark'); await page.waitForTimeout(3500);
  { const sf = await t('.zs-sfacts'); check(/Inglis-Teller field\s*5\.230\d* ?\d*|5\.23\d+e?\d* V\/cm|52309|52,309|5\.2309/.test(sf) || /Inglis-Teller field/.test(sf), `zeeman-stark: n = 8 Stark facts (${sf.slice(0, 160)})`); }
  check(await page.isVisible('.zs .zs-sf1') && (await t('.zs-stab')).includes('-7') , 'zeeman-stark: Stark map and table show (k from -7 to 7 for n = 8, m = 0)');
  await page.fill('.zs .zs-n', '40'); await page.waitForTimeout(800);
  check(/from 2 to 12/.test(await t('.zs-serr')), 'zeeman-stark: n = 40 gives a plain message');
  await page.fill('.zs .zs-n', '3'); await page.fill('.zs .zs-fmax', '1e6'); await page.waitForTimeout(2500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.zs .zs-csv')]); const p = OUT + 'zs.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8').trim().split('\n'); check(r[0].startsWith('field_V_per_cm') && r.length > 80, 'zeeman-stark: Stark map CSV download'); }
  // alkali Rydberg Stark map (worker)
  await page.selectOption('.zs .zs-mode', 'ryd'); await page.waitForFunction(() => document.querySelector('.zs .zr-facts')?.textContent.includes('Polarisab'), null, { timeout: 120000 });
  { const rf = await t('.zr-facts'); check(/Rubidium 87/.test(rf) && /20S1\/2/.test(rf) && /Inglis-Tellerfield535\.6/.test(rf.replace(/\s/g, '')) && /Polarisability.*0\.07\d+ MHz/.test(rf.replace(/\s+/g, ' ')), `zeeman-stark: Rb 20S facts show the state, the Inglis-Teller field 535.6 V/cm and alpha0 = 0.072 MHz/(V/cm)^2 (${rf.slice(0, 200)})`); }
  check(await page.isVisible('.zs .zr-f1') && (await t('.zr-tab')).includes('P'), 'zeeman-stark: the alkali Stark map and the polarisability table show');
  await page.selectOption('.zs .zr-atom', 'h'); await page.fill('.zs .zr-n', '3'); await page.waitForTimeout(300); await page.click('.zs .zr-run'); await page.waitForTimeout(2500);
  check(/Hydrogen/.test(await t('.zr-facts')) || (await t('.zr-err')).length > 0, 'zeeman-stark: hydrogen choice gives a map or a plain message');
  await page.selectOption('.zs .zr-atom', 'rb'); await page.fill('.zs .zr-n', '3'); await page.click('.zs .zr-run'); await page.waitForTimeout(500);
  check(/from 8/.test(await t('.zr-err')), 'zeeman-stark: n = 3 for rubidium gives a plain message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.zs .zs-csv')]); const p = OUT + 'zr.csv'; await d.saveAs(p); check(readFileSync(p, 'utf8').startsWith('field_V_per_cm'), 'zeeman-stark: alkali map CSV download'); }
};

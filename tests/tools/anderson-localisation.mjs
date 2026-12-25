// #T1740 Anderson localisation
export const path = '/science/anderson-localisation/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/anderson-localisation/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.ald ' + c), wait = async (sel = '.al-big', ms = 25000) => { await page.waitForFunction((s) => document.querySelector('.ald ' + s)?.textContent.length > 0 && !document.querySelector('.ald .al-run').disabled, sel, { timeout: ms }); await page.waitForTimeout(200); };
  await wait();
  check((await t('.al-big')).startsWith('1D, 300 sites: <r> = ') && (await t('.al-facts')).includes('Lyapunov exponent at E = 0') && (await t('.al-facts')).includes('Weak-disorder theory'), 'anderson: default 1D chain shows the ratio, Lyapunov exponent and theory');
  { const m = (await t('.al-facts')).match(/Lyapunov exponent at E = 0([0-9.]+) ±/); const g = m ? Number(m[1]) : NaN; check(g > 0.036 && g < 0.042, `anderson: gamma at E = 0 is about W^2/96 = 0.0417 (${g})`); }
  check(await page.isVisible('.ald .al-f1') && await page.isVisible('.ald .al-f2') && await page.isVisible('.ald .al-f4'), 'anderson: figures show');
  await page.selectOption('.ald .al-pre', '2'); await page.waitForTimeout(300); await wait();
  { const f = await t('.al-facts'); check(f.includes('Aubry-Andre exact exponent0.4055') && /Lyapunov exponent at E = 00\.40/.test(f), 'anderson: Aubry-Andre V = 3 gives gamma = ln 1.5 = 0.4055'); }
  await page.selectOption('.ald .al-pre', '5'); await page.waitForTimeout(300); await wait('.al-big', 60000);
  { const b = await t('.al-big'); const r = Number(b.match(/<r> = ([0-9.]+)/)[1]); check(b.startsWith('3D, 512 sites') && r > 0.48 && r < 0.58, `anderson: 3D metal has GOE-like ratio (${b})`); }
  await page.fill('.ald .al-L', '3000'); await page.click('.ald .al-run'); await page.waitForTimeout(400);
  check((await t('.al-err')).includes('this page diagonalises up to'), 'anderson: too many sites gives a friendly message');
  await page.fill('.ald .al-W', 'abc'); await page.click('.ald .al-run'); await page.waitForTimeout(300);
  check((await t('.al-err')).includes('Type a number for W'), 'anderson: bad W gives a message');
  await page.selectOption('.ald .al-pre', '0'); await page.waitForTimeout(300); await wait();
  check(await page.isVisible('.ald .kr-out') && (await t('.kr-facts')).includes('Classical diffusion rate D = K^2/(2h^2) = 12.5'), 'anderson: kicked rotor result shows');
  await page.fill('.ald .kr-K', '-2'); await page.click('.ald .kr-run'); await page.waitForTimeout(200);
  check((await t('.kr-err')).includes('Type a kick strength'), 'anderson: negative K gives a message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ald .al-csv')]); const f = OUT + 'al.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'quantity,x,y' && r.length > 50, 'anderson: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ald .al-svg')]); check((await d.suggestedFilename()).endsWith('.svg'), 'anderson: SVG download'); }
  await page.selectOption('.ald .al-pre', '5'); await page.waitForTimeout(300); await wait('.al-big', 60000);
  await page.fill('.ald .sc-a', '6'); await page.fill('.ald .sc-b', '26'); await page.fill('.ald .sc-np', '5'); await page.fill('.ald .sc-n', '3'); await page.fill('.ald .al-L', '5'); await page.click('.ald .sc-run');
  await page.waitForSelector('.ald .sc-out:not([hidden])', { timeout: 60000 }); check(await page.isVisible('.ald .sc-f1'), 'anderson: disorder scan draws');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ald .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'anderson-localisation.pdf', 'anderson: PDF report'); }
};

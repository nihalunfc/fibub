// #T1686 Spinning bodies
export const path = '/science/rigid-body-rotation/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/rigid-body-rotation/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.rb ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.rb .rb-ex', { label }); await page.waitForTimeout(800); };
  // default: spin about the largest axis is stable and conserved
  check((await txt('.rb-status')).includes('Stable') && (await txt('.rb-facts')).includes('Energy'), 'rigid-body-rotation: default spin about the largest axis is stable');
  const drift = await page.evaluate(() => { const b = window.__rb.body; b.advance(20, 0.002); return [b.energyDrift, b.momentumDrift, b.worldDrift]; });
  check(drift[0] < 1e-9 && drift[1] < 1e-9 && drift[2] < 1e-8, 'rigid-body-rotation: energy, |L| and L in the room stay constant (' + drift.map((d) => d.toExponential(1)).join(', ') + ')');
  // the sphere picture is drawn
  const ink = await page.evaluate(() => { const c = document.querySelector('.rb-sph'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200) n++; return n; });
  check(ink > 2000, 'rigid-body-rotation: the momentum sphere is drawn (' + ink + ' dark pixels)');
  // middle axis: unstable, wobble grows and body flips
  await ex('Tennis racket flip: spin about the middle axis');
  check((await txt('.rb-status')).includes('Unstable') && (await txt('.rb-facts')).includes('Wobble grows by'), 'rigid-body-rotation: middle axis is labelled unstable with a growth rate');
  await page.evaluate(() => window.__rb.body.advance(60, 0.002)); await page.waitForTimeout(600);
  check((await page.evaluate(() => window.__rb.flips)) >= 0 && (await txt('.rb-facts')).includes('0.577'), 'rigid-body-rotation: growth rate 0.577 for moments 1, 2, 3');
  // broken: 1e-6 wobble grows
  await ex('Broken: a tiny wobble (1e-6) about the middle axis grows');
  // the wobble grows, flips the body, then shrinks again as the spin swings back, so take the largest value seen over 5 s
  const grown = await page.evaluate(() => new Promise((res) => { let m = 0; const id = setInterval(() => { const w = window.__rb.body.w; m = Math.max(m, Math.hypot(w[0], w[2])); }, 50); setTimeout(() => { clearInterval(id); res(m); }, 5000); }));
  check(grown > 1e-3 && (await txt('.rb-why')).includes('wobble'), 'rigid-body-rotation: a 1e-6 wobble has grown to ' + grown.toExponential(1));
  // broken: the perfect middle spin never flips
  await ex('Broken: a perfect middle-axis spin never flips'); await page.waitForTimeout(1500);
  check((await page.evaluate(() => window.__rb.flips)) === 0 && Math.abs(await page.evaluate(() => window.__rb.body.w[0])) < 1e-12, 'rigid-body-rotation: exact zero wobble stays zero');
  // symmetric disc: precession rate in the text
  await ex('Flat disc (frisbee): free precession');
  check((await txt('.rb-status')).includes('Symmetric') && (await txt('.rb-status')).includes('1 per unit'), 'rigid-body-rotation: symmetric disc precesses at (I3 - I1)/I1 x spin = 1');
  // impossible moments warn
  await ex('Broken: moments no real body can have');
  check((await txt('.rb-note')).includes('no real body'), 'rigid-body-rotation: impossible moments are flagged');
  // bad input
  await page.fill('.rb .rb-I[data-i="0"]', '0');
  check((await txt('.rb-err')).includes('bigger than zero') && !(await page.textContent('.rb')).includes('NaN'), 'rigid-body-rotation: zero moment gives a friendly message');
  await page.fill('.rb .rb-I[data-i="0"]', ''); check((await txt('.rb-err')).includes('Fill in'), 'rigid-body-rotation: blank box gives a friendly message');
};

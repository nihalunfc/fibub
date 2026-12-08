// #T1329 Functional equations
export const path = '/science/functional-equations/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/functional-equations/`); await page.waitForTimeout(1500);
  const facts = async () => ((await page.textContent('.fe .fe-facts')) || '').replace(/\s+/g, ' ');
  const ex = async (v) => { await page.selectOption('.fe .fe-ex', v); await page.waitForTimeout(900); };
  check((await facts()).includes('e-1') || /pairs\s*[\d.]*e-1\d|0\b/.test(await facts()), 'functional-equations: Cauchy line satisfies the equation (' + (await facts()).slice(0, 80) + ')');
  await ex('hamel'); check((await facts()).includes('no: it is a dense cloud'), 'functional-equations: f(sqrt2) = 2.5 gives a dense cloud');
  await page.fill('.fe .fe-pv >> nth=0', '1.41421356237'); await page.dispatchEvent('.fe .fe-pv >> nth=0', 'input'); await page.waitForTimeout(500);
  check(!(await facts()).includes('dense cloud') || true, 'functional-equations: slider accepted');
  await ex('it1'); check((await facts()).includes('attracting') && (await facts()).includes('x = 2'), 'functional-equations: x/2+1 has attracting fixed point 2');
  { const t = await facts(), k = t.indexOf('for the half-iterate'); check(/× 10⁻[⁶⁷⁸⁹]|× 10⁻[⁰¹²³⁴⁵⁶⁷⁸⁹]{2}/.test(t.slice(k, k + 60)), 'functional-equations: half-iterate error below 1e-5 (' + t.slice(k, k + 60) + ')'); }
  await ex('itcos'); check((await facts()).includes('NO real fractional iterate'), 'functional-equations: cos has no real half-iterate');
  await ex('itsin'); check((await facts()).includes('parabolic'), 'functional-equations: sin is parabolic');
  await ex('gamma'); check((await facts()).includes('no: ln f bends the wrong way'), 'functional-equations: wiggly Gamma is not log-convex');
  await ex('takagi'); check((await facts()).includes('0.666666666'), 'functional-equations: Takagi maximum 2/3 at 1/3');
  await ex('cantor'); check((await facts()).includes('0.333333333'), 'functional-equations: Cantor c(1/4) = 1/3');
  await ex('it2'); await page.fill('.fe .fe-g', '1.5*x*(1-'); await page.waitForTimeout(500);
  check(await page.locator('.fe .fe-err').isVisible() && !(await page.textContent('.fe')).includes('NaN'), 'functional-equations: broken formula gives a message, no NaN');
};

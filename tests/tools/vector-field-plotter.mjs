// #T1277 Vector fields
export const path = '/science/vector-field-plotter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/vector-field-plotter/`); await page.waitForTimeout(600);
  const txt = async (s) => (await page.textContent(s)).replace(/\s+/g, ' ').trim();
  // Rotation: curl 2, div 0, origin is a centre
  check((await txt('.vf-dc')).includes('curl F = ∂Q/∂x − ∂P/∂y2') && (await txt('.vf-dc')).includes('div F = ∂P/∂x + ∂Q/∂y0'), 'vector-field-plotter: rotation (-y, x) has div 0 and curl 2 (worked out exactly)');
  check((await txt('.vf-ct')).includes('centre'), 'vector-field-plotter: rotation field has a centre at the origin');
  // Van der Pol with m = 1: spiral source, eigenvalues 0.5 +- 0.866i
  await page.selectOption('.vf-ex', 'vdp'); await page.waitForTimeout(500);
  const t = await txt('.vf-ct');
  check(t.includes('spiral source') && t.includes('0.5 ± 0.86603 i'), 'vector-field-plotter: Van der Pol m=1 origin is a spiral source, eigenvalues 0.5 ± 0.866i');
  check((await page.locator('.vf-par').count()) === 1, 'vector-field-plotter: the letter m becomes one slider');
  // Saddle
  await page.selectOption('.vf-ex', 'saddle'); await page.waitForTimeout(400);
  check((await txt('.vf-ct')).includes('saddle'), 'vector-field-plotter: (x, -y) has a saddle');
  // Green's theorem on rotation, then on the vortex (broken)
  await page.selectOption('.vf-ex', 'rot'); await page.waitForTimeout(300);
  await page.click('.vf-t[data-t="circle"]'); await page.waitForTimeout(300);
  check((await txt('.vf-cf')).includes('6.2832') && (await txt('.vf-cmsg')).includes('checks out'), 'vector-field-plotter: rotation circle: circulation = total curl = 2π, Green checks out');
  await page.selectOption('.vf-ex', 'vortex'); await page.waitForTimeout(500);
  check((await txt('.vf-cmsg')).includes('do not match') && (await txt('.vf-cf')).includes('6.2832'), 'vector-field-plotter: vortex circle round the origin: circulation 2π but curl 0, so they do not match');
  // Bad formula: friendly message, no NaN
  await page.fill('.vf-P', 'sin(');
  check((await page.locator('.vf-err').isVisible()) && !(await page.textContent('.vf')).includes('NaN'), 'vector-field-plotter: broken formula gives a message, no NaN');
  await page.fill('.vf-P', 'zz');
  check((await txt('.vf-err')).includes('not a name'), 'vector-field-plotter: unknown multi-letter name is explained');
  // Gradient mode
  await page.selectOption('.vf-ex', 'g3'); await page.waitForTimeout(700);
  check((await page.locator('.vf-ct tbody tr').count()) >= 4, 'vector-field-plotter: Himmelblau gradient has at least 4 rest points in view');
  // ?eq= prefill
  await page.goto(`${BASE}/science/vector-field-plotter/?eq=y%3Bx`); await page.waitForTimeout(800);
  check((await page.inputValue('.vf-P')) === 'y' && (await page.inputValue('.vf-Q')) === 'x', 'vector-field-plotter: ?eq=P;Q fills both boxes');
  await page.goto(`${BASE}/science/vector-field-plotter/?eq=x%5E2%2By%5E2`); await page.waitForTimeout(800);
  check((await page.inputValue('.vf-phi')) === 'x^2+y^2' && (await page.isVisible('.vf-g')), 'vector-field-plotter: one ?eq= opens the gradient mode');
};

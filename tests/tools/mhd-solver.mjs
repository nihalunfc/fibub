// #T1824 MHD solver
export const path = '/science/mhd-solver/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/mhd-solver/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.ms ' + c), until = async (fn, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await page.waitForTimeout(250); } return false; };
  check(await until(async () => (await t('.ms-big')).includes('difference from the reference')), 'mhd-solver: Brio-Wu result with a reference is shown by default');
  check((await t('.ms-waves')).includes('1.7923') && (await t('.ms-waves')).includes('0.59179'), 'mhd-solver: fast and slow speeds of the left state');
  check((await t('.ms-cmp')).includes('Rusanov') && (await t('.ms-cmp')).includes('HLLD'), 'mhd-solver: scheme comparison table');
  await page.selectOption('.ms .ms-pre', 'hydro');
  check(await until(async () => (await t('.ms-facts')).includes('Plasma β') && (await t('.ms-note')).includes('exact Sod')), 'mhd-solver: field-free preset loads');
  await page.fill('.ms .ms-left [data-k=p]', '-1');
  check(await until(async () => (await t('.ms-err')).includes('Pressures must be above 0')), 'mhd-solver: friendly message for negative pressure');
  await page.click('.ms .ms-mode button[data-m=alfven]');
  check(await until(async () => (await t('.ms-big')).startsWith('Amplitude kept')), 'mhd-solver: Alfvén wave mode shows the amplitude kept');
  check((await t('.ms-waves')).includes('HLLD') && (await t('.ms-facts')).includes('Alfvén speed'), 'mhd-solver: Alfvén damping per scheme');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ms .ms-csv')]); const f = OUT + 'ms.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 65 && r[0] === 'x,By,Bz,By_exact,Bz_exact', 'mhd-solver: CSV download'); }
};

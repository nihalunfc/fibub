// #T1508 Precision calculator
export const path = '/science/precision-calculator/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/precision-calculator/`);
  const t = (c) => page.textContent('.pcl ' + c), done = (txt) => page.waitForFunction((x) => !document.querySelector('.pcl .pc-out')?.hidden && document.querySelector('.pcl .pc-val')?.textContent.startsWith(x), txt, { timeout: 60000 });
  await done('262537412640768743.9999999999992500725972');
  check((await t('.pc-big')) === '40 correct digits' && (await t('.pc-facts')).includes('Checked at'), 'prec: Ramanujan constant to 40 verified digits');
  await page.selectOption('.pcl .pc-pre', 'pi'); await done('3.14159265358979323846264338327950288419716939937510');
  check((await t('.pc-val')).length > 1000 && (await t('.pc-big')) === '1000 correct digits', 'prec: pi to 1000 digits');
  await page.fill('.pcl .pc-e', 'zeta(2) - pi^2/6'); await page.fill('.pcl .pc-d', '30'); await page.waitForFunction(() => document.querySelector('.pcl .pc-big')?.textContent.startsWith('0 (to within'), null, { timeout: 30000 });
  check((await t('.pc-big')).includes('10^-30'), 'prec: an identity gives zero to the digits asked');
  await page.fill('.pcl .pc-e', 'sqrt(2)'); await page.fill('.pcl .pc-d', '40'); await done('1.41421356237309504880168872420969807857');
  await page.fill('.pcl .pc-e', 'besselk(1/3, 1)'); await page.fill('.pcl .pc-d', '40'); await done('0.4384306334415343617131150105');
  check(true, 'prec: besselk(1/3, 1) matches mpmath to 28 digits');
  await page.fill('.pcl .pc-e', 'sqrt(2)'); await done('1.41421356237309504880168872420969807857');
  await page.check('.pcl .pc-grp'); await page.waitForTimeout(300);
  check((await t('.pc-val')).startsWith('1.4142135623 7309504880'), 'prec: group digits in tens');
  await page.fill('.pcl .pc-e', 'sqrt(-2)'); await page.waitForSelector('.pcl .pc-err:not([hidden])', { timeout: 20000 });
  check((await t('.pc-err')).includes('not real'), 'prec: sqrt(-2) gives a friendly message');
  await page.fill('.pcl .pc-e', 'foo(1)'); await page.waitForTimeout(1500); check((await t('.pc-err')).includes('do not know'), 'prec: unknown function message');
  await page.fill('.pcl .pc-e', 'gamma(1/3)'); await page.waitForFunction(() => document.querySelector('.pcl .pc-val')?.textContent.replace(/ /g, '').startsWith('2.678938534707747'), null, { timeout: 30000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pcl .pc-csv')]); const f = OUT + 'prec.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'expression,digits,result,ms' && r.length >= 5, 'prec: history CSV'); }
};

// #T1255 Random number generator
export const path = '/everyday/random-number-generator/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Schulz et al. (2012), PLoS ONE 7: e41531 (blog: human-random-digits-27-percent-predictable-secure-generator-stays-at-11).
  // below() is a line-for-line copy of the one in src/tools/random-number-generator/Tool.astro; keep them in step.
  {
    const below = (n) => {
      const buf = new Uint32Array(1);
      const limit = 4294967296 - (4294967296 % n);
      do crypto.getRandomValues(buf); while (buf[0] >= limit);
      return buf[0] % n;
    };
    const near = (a, b, t) => Math.abs(a - b) <= t;
    const N = 90000, train = Array.from({ length: N }, () => below(9) + 1), test = Array.from({ length: N }, () => below(9) + 1);
    const counts = Array(10).fill(0); for (const d of train) counts[d]++;
    check(counts.slice(1).every((c) => near(c / N, 1 / 9, 0.006)) && counts[0] === 0, 'random-number-generator: 90,000 digits 1-9 each within 0.6 points of 1 in 9');
    const fav = counts.indexOf(Math.max(...counts));
    check(near(test.filter((d) => d === fav).length / N, 1 / 9, 0.006), 'random-number-generator: favourite-digit guess (h = 0) scores 1 in 9 on fresh digits, unlike people\'s 14 %');
    const lg = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
    const pmf = (k, n, p) => Math.exp(lg(n) - lg(k) - lg(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
    const q = (n, p, x) => { let c = 0; for (let k = 0; k <= n; k++) { c += pmf(k, n, p); if (c >= x) return k; } return n; };
    check(q(300, 1 / 9, 0.025) === 23 && q(300, 1 / 9, 0.975) === 44, 'random-number-generator: 95 % chance band for 300 guesses at 1 in 9 is 23 to 44 hits (7.7 to 14.7 %)');
  }
  if (!page) return;
  await page.goto(`${BASE}/everyday/random-number-generator/`); await page.waitForTimeout(400);
  const lis = async () => (await page.locator('.rn .rn-res li').allTextContents());
  let r = (await lis()).map(Number);
  check(r.length === 5 && r.every((n) => Number.isInteger(n) && n >= 1 && n <= 100), 'random-number-generator: default 5 whole numbers 1 to 100');
  await page.fill('.rn [data-k="max"]', '10'); await page.fill('.rn [data-k="count"]', '10');
  await page.check('.rn [data-k="uniq"]'); await page.check('.rn [data-k="sort"]');
  r = (await lis()).map(Number);
  check(r.join() === '1,2,3,4,5,6,7,8,9,10' && (await page.textContent('.rn .rn-sum')).includes('Sum 55'), 'random-number-generator: 10 of 1..10 no repeats sorted = 1..10, sum 55');
  await page.fill('.rn [data-k="count"]', '11');
  check((await page.textContent('.rn .rn-err')).includes('Only 10 different values') && (await lis()).length === 0, 'random-number-generator: 11 without repeats gives a message');
  await page.fill('.rn [data-k="min"]', '20');
  check((await page.textContent('.rn .rn-err')).includes('must not be above'), 'random-number-generator: lowest above highest gives a message');
  await page.fill('.rn [data-k="min"]', '0'); await page.fill('.rn [data-k="max"]', '1'); await page.fill('.rn [data-k="count"]', '50'); await page.fill('.rn [data-k="dp"]', '2'); await page.uncheck('.rn [data-k="uniq"]');
  r = await lis();
  check(r.length === 50 && r.every((s) => /^[01]\.\d\d$/.test(s) && Number(s) <= 1), 'random-number-generator: 50 decimals with 2 places in 0..1');
  await page.fill('.rn [data-k="dp"]', '0'); await page.fill('.rn [data-k="min"]', '1.2'); await page.fill('.rn [data-k="max"]', '1.8');
  check((await page.textContent('.rn .rn-err')).includes('No number'), 'random-number-generator: no whole number between 1.2 and 1.8');
  const [dl] = await Promise.all([page.waitForEvent('download'), (async () => { await page.fill('.rn [data-k="min"]', '1'); await page.fill('.rn [data-k="max"]', '6'); await page.click('.rn .rn-csv'); })()]);
  check(dl.suggestedFilename() === 'random-numbers.csv', 'random-number-generator: CSV downloads');
  await page.click('.rn [data-m="list"]');
  await page.check('.rn [data-k="all"]');
  r = await lis();
  check([...r].sort().join() === 'Asha,Ben,Chen,Dara,Eli', 'random-number-generator: shuffle keeps all 5 names');
  await page.uncheck('.rn [data-k="all"]');
  r = await lis();
  check(r.length === 2 && r[0] !== r[1], 'random-number-generator: picks 2 different names');
  await page.fill('.rn [data-k="pick"]', '9');
  check((await page.textContent('.rn .rn-err')).includes('cannot pick 9'), 'random-number-generator: picking more than the list gives a message');
};

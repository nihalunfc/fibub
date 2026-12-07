// #T1330 Tropical and p-adic
export const path = '/science/exotic-algebra/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/exotic-algebra/`); await page.waitForTimeout(1500);
  const facts = async () => ((await page.textContent('.ea .ea-facts')) || '').replace(/\s+/g, ' ');
  const ex = async (v) => { await page.selectOption('.ea .ea-ex', v); await page.waitForTimeout(800); };
  const mode = async (m) => { await page.click(`.ea .ea-modes [data-m="${m}"]`); await page.waitForTimeout(900); };
  check((await facts()).includes('−4, 1'), 'exotic-algebra: roots of max(0, 4+x, 3+2x) are -4 and 1 (' + (await facts()).slice(0, 60) + ')');
  await ex('same'); check((await facts()).includes('(×2)') && (await facts()).includes('never win'), 'exotic-algebra: middle term below the hull is ignored: double root');
  await page.fill('.ea .ea-co', '1'); await page.waitForTimeout(400); check(await page.locator('.ea .ea-err').isVisible(), 'exotic-algebra: one coefficient gives a message');
  await mode('t2'); check((await facts()).includes('= 3 × degree'), 'exotic-algebra: tropical line has 3 rays = 3 x degree');
  await ex('cubic'); check((await facts()).includes('loops)1') && (await facts()).includes('= 3 × degree'), 'exotic-algebra: the genus-one cubic has one loop and 9 rays');
  await ex('flat'); check((await facts()).includes('Non-generic'), 'exotic-algebra: equal coefficients are flagged non-generic');
  await mode('pn'); check((await facts()).includes('Valuation v_2(x)0') && (await facts()).includes('1 1 1 1'), 'exotic-algebra: -1 is all ones in the 2-adics');
  await ex('big'); check((await facts()).includes('= 1') && (await facts()).includes('1/4'), 'exotic-algebra: product formula for -12/35 equals 1');
  await page.fill('.ea .ea-p', '6'); await page.waitForTimeout(400); check(await page.locator('.ea .ea-err').isVisible(), 'exotic-algebra: composite p is refused');
  await mode('pe'); check((await facts()).includes('1802916') && (await facts()).includes('3961885'), 'exotic-algebra: sqrt2 mod 7^8 gives the two roots 1802916 and 3961885');
  await ex('no5'); check((await facts()).includes('no root in Z_5'), 'exotic-algebra: x^2 = 2 has no root in Z_5');
};

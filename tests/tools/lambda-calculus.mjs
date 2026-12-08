// #T2093 Lambda calculus
export const path = '/science/lambda-calculus/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/lambda-calculus/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(`.lc ${s}`)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (label) => { await page.selectOption('.lc .lc-ex', { label }); await page.waitForTimeout(500); };
  const fact = (sel, name) => page.evaluate(([s, n]) => { for (const d of document.querySelectorAll(`.lc ${s} div`)) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, [sel, name]);
  // default PLUS 2 3 = 5 in 6 steps
  check((await txt('.lc-final')) === 'λf x.f (f (f (f (f x))))' && (await fact('.lc-facts', 'Steps taken')) === '6' && (await fact('.lc-facts', 'Reads as')).includes('numeral 5'), 'lambda-calculus: PLUS 2 3 is the numeral 5 in 6 steps');
  // stepper highlights the redex
  await page.click('.lc .lc-next'); check((await page.locator('.lc .lc-term mark').count()) === 1 && (await txt('.lc-pos')).includes('Step 1 of 6'), 'lambda-calculus: next step shows one highlighted redex');
  await page.click('.lc .lc-last'); check((await txt('.lc-pos')).includes('normal form'), 'lambda-calculus: to the end reaches the normal form');
  const painted = await page.evaluate(() => { const c = document.querySelector('.lc .lc-tree'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200) k++; return k; });
  check(painted > 200, 'lambda-calculus: the tree is drawn');
  await ex('Church multiplication: TIMES 3 4'); check((await fact('.lc-facts', 'Reads as')).includes('numeral 12'), 'lambda-calculus: TIMES 3 4 is 12');
  await ex('Predecessor: PRED 3'); check((await fact('.lc-facts', 'Reads as')).includes('numeral 2'), 'lambda-calculus: PRED 3 is 2');
  await ex('Factorial with Y: FACT 3'); check((await fact('.lc-facts', 'Reads as')).includes('numeral 6'), 'lambda-calculus: FACT 3 is 6 through Y');
  // broken cases
  await ex('Broken: Ω never ends'); check((await fact('.lc-facts', 'Ended with')).includes('Step limit') && (await txt('.lc-why')).includes('No normal form'), 'lambda-calculus: Omega hits the step limit');
  await ex('Broken: applicative order loops, normal order finishes'); const rows = await page.$$eval('.lc .lc-cmp tbody tr', (rs) => rs.map((x) => x.textContent));
  check(rows[0].includes('1') && rows[0].includes('y') && rows[1].includes('no answer'), `lambda-calculus: normal order drops Omega, applicative loops (${rows.join(' | ')})`);
  await ex('Broken: naive substitution captures a variable'); check((await txt('.lc-final')) === 'λy.y', 'lambda-calculus: naive substitution gives the wrong λy.y');
  await page.click('.lc .lc-sub [data-v=safe]'); await page.waitForTimeout(300); check((await txt('.lc-final')) === 'λy1.y', 'lambda-calculus: safe renaming gives λy1.y');
  await page.click('.lc .lc-next'); check((await txt('.lc-alpha')).includes('Renamed'), 'lambda-calculus: the renaming is announced');
  // typing, errors
  await page.fill('.lc .lc-in', '\\x y.x'); await page.waitForTimeout(300); check((await fact('.lc-more', 'De Bruijn')).includes('λ λ 2'), 'lambda-calculus: de Bruijn form of K is λ λ 2');
  await page.fill('.lc .lc-in', '(λx.x'); await page.waitForTimeout(300); check(await page.locator('.lc .lc-err').isVisible() && !(await page.textContent('.lc')).includes('NaN'), 'lambda-calculus: an unclosed bracket gives a friendly message');
  await page.fill('.lc .lc-in', 'FOO 1'); await page.waitForTimeout(300); check((await txt('.lc-err')).includes('Unknown name'), 'lambda-calculus: unknown name message');
  await page.fill('.lc .lc-in', ''); await page.waitForTimeout(300); check(await page.locator('.lc .lc-err').isVisible(), 'lambda-calculus: blank input message');
  await ex('SKI: S K K a (S K K is the identity)'); check((await txt('.lc-final')) === 'a', 'lambda-calculus: S K K a is a');
};

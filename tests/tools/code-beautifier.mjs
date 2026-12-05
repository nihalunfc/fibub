// #T1126 Code beautifier
export const path = '/everyday/code-beautifier/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/code-beautifier/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.cb .out'));
  const say = async () => (await page.textContent('.cb .say'));
  let o = await out();
  check(o.split('\n').length === 23 && o.includes('  <ul>\n    <li>One</li>') && o.includes('      if (n > 1) {') && (await say()).includes('HTML beautified: 263 bytes became 359'), 'code-beautifier: example HTML beautified to 23 lines');
  await page.click('.cb [data-m="min"]');
  check((await out()).length === 232 && (await say()).includes('31 bytes saved, 12% smaller'), 'code-beautifier: minified 263 -> 232 bytes, 31 saved');
  await page.click('.cb [data-m="beau"]');
  await page.fill('.cb .in', 'a,b>c{color:red;margin:0 auto!important}@media (max-width:600px){.x{background:url("a;b.png")}}');
  o = await out();
  check((await say()).startsWith('CSS') && o.includes('a, b > c {\n  color: red;') && o.includes('margin: 0 auto !important;') && o.includes('url("a;b.png");'), 'code-beautifier: CSS detected and formatted, string with ; kept');
  await page.fill('.cb .in', 'const a=1;let s=`x${a+1}`;if(a>0){console.log(a?"yes":"no")}else{a++}');
  await page.selectOption('.cb .ind', '4');
  o = await out();
  check((await say()).startsWith('JavaScript') && o.includes('const a = 1;') && o.includes('`x${a+1}`') && o.includes('    console.log(a ? "yes" : "no")') && o.includes('} else {'), 'code-beautifier: JavaScript formatted, template literal untouched');
  await page.click('.cb [data-m="min"]');
  check((await out()) === 'const a=1;let s=`x${a+1}`;if(a>0){console.log(a?"yes":"no")}else{a++}', 'code-beautifier: JavaScript minify gives the compact form');
  await page.fill('.cb .in', ''); check((await say()).includes('Paste or type') && !(await page.textContent('.cb')).includes('NaN'), 'code-beautifier: blank gives a friendly message');
};

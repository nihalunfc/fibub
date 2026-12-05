// #T1090 XML formatter
export const path = '/everyday/xml-formatter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/xml-formatter/`); await page.waitForTimeout(400);
  const out = async () => await page.textContent('.xf .xf-out');
  const say = async () => await page.textContent('.xf .xf-say');
  let o = await out();
  check(o.split('\n').length === 11 && o.includes('    <title>A &amp; B</title>') && (await say()).includes('7 elements, 2 attributes, 3 levels deep'), 'xml-formatter: example pretty-prints to 11 lines, 7 elements, 3 levels');
  await page.click('.xf [data-m="min"]'); o = await out();
  check(o.length === 162 && !o.includes('\n'), 'xml-formatter: minify gives 162 characters on one line');
  await page.click('.xf [data-m="pretty"]');
  const src = await page.inputValue('.xf .xf-in');
  await page.fill('.xf .xf-in', src.replace('</title>', '</titel>'));
  check((await say()).includes('line 1, column 77') && (await say()).includes('does not match the open <title>'), 'xml-formatter: mismatched tag at line 1, column 77');
  await page.fill('.xf .xf-in', '<a>\n  <b>x &y</b>\n</a>');
  check((await say()).includes('line 2, column 8') , 'xml-formatter: bare ampersand at line 2, column 8');
  await page.fill('.xf .xf-in', '<a><!-- hi --><b/></a>'); await page.check('.xf .xf-nc');
  check(!(await out()).includes('hi') && (await out()).includes('<b/>'), 'xml-formatter: remove comments');
  await page.fill('.xf .xf-in', '<a/><b/>');
  check((await say()).includes('second one'), 'xml-formatter: two roots rejected');
  await page.fill('.xf .xf-in', ''); check((await say()).includes('Paste or type') && !(await page.textContent('.xf')).includes('NaN'), 'xml-formatter: blank is friendly');
};

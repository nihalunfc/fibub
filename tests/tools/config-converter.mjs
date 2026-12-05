// #T1086 Config converter
export const path = '/everyday/config-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/config-converter/`); await page.waitForTimeout(400);
  const out = async () => await page.textContent('.cc .cc-out');
  const say = async () => await page.textContent('.cc .cc-say');
  let o = await out();
  check(o.split('\n').length === 13 && o.startsWith('name: demo') && o.includes('  - name: a\n    ip: 10.0.0.1'), 'config-converter: example JSON to YAML is 13 lines');
  await page.selectOption('.cc .cc-to', 'toml'); o = await out();
  check(o.split('\n').length === 15 && o.includes('[db]') && o.includes('[[servers]]'), 'config-converter: JSON to TOML is 15 lines with [db] and [[servers]]');
  await page.click('.cc .cc-swap'); // now TOML -> JSON
  o = await out();
  check(JSON.parse(o).servers[1].ip === '10.0.0.2' && JSON.parse(o).db.ports[1] === 5433 && (await say()).includes('Read as TOML'), 'config-converter: TOML back to JSON keeps the data');
  await page.selectOption('.cc .cc-from', 'auto'); await page.selectOption('.cc .cc-to', 'xml');
  await page.fill('.cc .cc-in', 'a: 1\nb:\n  - x\n  - y');
  o = await out();
  check(o.includes('<a>1</a>') && o.includes('<b>x</b>') && o.includes('<root>'), 'config-converter: YAML to XML, list becomes repeated elements, root added');
  await page.fill('.cc .cc-in', '<item id="7"><n>5</n></item>'); await page.selectOption('.cc .cc-to', 'json');
  check(JSON.parse(await out()).item['@id'] === '7' && JSON.parse(await out()).item.n === 5, 'config-converter: XML attributes become @id');
  await page.fill('.cc .cc-in', 'name,age\nAsha,31\n"Lee, J",40'); await page.selectOption('.cc .cc-to', 'json');
  const j = JSON.parse(await out());
  check(j.length === 2 && j[1].name === 'Lee, J' && j[1].age === 40, 'config-converter: CSV with a quoted comma to JSON');
  await page.fill('.cc .cc-in', '{"a": [1, 2,]}');
  check((await say()).includes('line 1, column 13') || (await say()).includes('trailing comma'), 'config-converter: bad JSON gives a message');
  await page.fill('.cc .cc-in', ''); check((await say()).includes('Paste some'), 'config-converter: blank is friendly');
};

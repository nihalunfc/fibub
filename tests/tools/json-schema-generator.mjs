// #T2385 json-schema-generator
export const path = '/everyday/json-schema-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.jsg-big')?.textContent);
  const t = async (c) => (await page.textContent(`.jsg .${c}`)).trim(), S = async () => JSON.parse(await page.inputValue('.jsg .jsg-sc'));
  const s = await S(); check(s.properties.email.format === 'email' && s.properties.joined.format === 'date' && s.properties.orders.items.properties.price.type === 'number', 'schema: types and formats');
  check(!s.properties.orders.items.required.includes('note') && s.title === 'Customer', 'schema: a key missing from one item is optional');
  check((await t('jsg-big')) === 'The sample fits the schema', 'schema: sample fits');
  await page.fill('.jsg .jsg-data', '{"id":"x","email":"no","joined":"2026-03-14","active":true,"tags":[],"orders":[{"sku":"A","price":1}]}'); await page.waitForFunction(() => /3 problems/.test(document.querySelector('.jsg-big').textContent));
  check((await t('jsg-list')).includes('$.orders[0] is missing "qty"'), 'schema: 3 problems with paths');
  await page.fill('.jsg .jsg-data', '{bad'); await page.waitForFunction(() => /not valid JSON/.test(document.querySelector('.jsg-big').textContent)); check(true, 'schema: bad JSON gives a message');
  await page.check('.jsg [data-k="closed"]'); check((await S()).additionalProperties === false, 'schema: extra keys can be banned');
};

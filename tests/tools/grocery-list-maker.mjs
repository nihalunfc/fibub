// #T1160 Grocery list maker
import { aisleOf } from '../../src/lib/everyday/grocery.ts';
export const path = '/everyday/grocery-list-maker/';
export default async ({ page, check, BASE }) => {
  check(['Apples', 'Grapes', 'Oranges', 'Limes'].every((x) => aisleOf(x) === 'Produce') && aisleOf('Sausages') === 'Meat and fish', 'grocery-list-maker: plurals ending in -es after an e (apples, grapes) find their aisle');
  await page.goto(`${BASE}/everyday/grocery-list-maker/`); await page.waitForTimeout(400);
  await page.evaluate(() => localStorage.removeItem('fibub-grocery-v1'));
  await page.fill('.glm .glm-in', '2 milk, bread, tomatoes, 1 kg rice\nchicken x2\ntoothpaste, gizmo');
  await page.click('.glm .glm-add');
  const heads = await page.$$eval('.glm .glm-aisle h3', (e) => e.map((x) => x.textContent));
  check(heads.join('|') === 'Produce (1)|Bakery (1)|Dairy and eggs (1)|Meat and fish (1)|Pantry (1)|Personal care (1)|Other (1)', 'grocery-list-maker: items sorted into aisles in shop order: ' + heads.join('|'));
  const spans = await page.$$eval('.glm .glm-aisle li span', (e) => e.map((x) => x.textContent));
  check(spans.includes('2 Milk') && spans.includes('1 kg Rice') && spans.includes('2 Chicken'), 'grocery-list-maker: quantities kept');
  await page.locator('.glm .glm-aisle li input[type=checkbox]').first().check();
  check((await page.textContent('.glm .glm-msg')).includes('6 still to get'), 'grocery-list-maker: ticking leaves 6 of 7 to get');
  await page.selectOption('.glm .glm-aisle:last-child select', 'Household');
  check((await page.$$eval('.glm .glm-aisle h3', (e) => e.map((x) => x.textContent))).includes('Household (1)'), 'grocery-list-maker: moving an item to another aisle');
  await page.click('.glm .glm-rmdone');
  check((await page.textContent('.glm .glm-msg')).startsWith('6 items'), 'grocery-list-maker: Remove ticked leaves 6');
  check((await page.evaluate(() => localStorage.getItem('fibub-grocery-v1'))) === null, 'grocery-list-maker: nothing stored unless the box is ticked');
  await page.click('.glm .glm-all'); await page.fill('.glm .glm-in', ' , ,'); await page.click('.glm .glm-add');
  check((await page.textContent('.glm .glm-msg')).includes('Type at least one'), 'grocery-list-maker: empty input gives a message');
};

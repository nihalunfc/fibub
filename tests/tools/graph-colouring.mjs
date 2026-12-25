// #T1681 Graph colouring
export const path = '/science/graph-colouring/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/graph-colouring/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.gcol ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.gcol .gc-ex', { label }); await page.waitForTimeout(600); };
  const cell = async (name) => { const rows = await page.$$eval('.gcol .gc-methods tbody tr', (rs) => rs.map((r) => [r.children[0].textContent.trim(), r.children[1].textContent.trim()])); return rows.find((r) => r[0].startsWith(name))?.[1]; };
  // Default: triangle with a tail needs 3 colours
  check((await txt('.gc-facts')).includes('Chromatic number χ3') && (await txt('.gc-poly')).startsWith('P(G, k) = k'), 'graph-colouring: default graph needs 3 colours and has a polynomial');
  // Petersen
  await ex('Petersen graph (3 colours, not planar)');
  check((await txt('.gc-facts')).includes('Chromatic number χ3'), 'graph-colouring: Petersen graph has chromatic number 3');
  await page.fill('.gcol .gc-k', '3'); await page.waitForTimeout(200);
  check((await txt('.gc-polyk')).includes('120 proper colourings'), 'graph-colouring: Petersen has 120 proper 3-colourings');
  // Groetzsch: triangle-free but needs 4
  await ex('Grötzsch graph (no triangle, still needs 4)');
  const gf = await txt('.gc-facts'); check(gf.includes('Largest clique ω2') && gf.includes('Chromatic number χ4'), 'graph-colouring: Groetzsch graph has clique 2 and chi 4');
  // Australia
  await ex('Map of Australia (planar, 3 colours)');
  check((await txt('.gc-facts')).includes('Chromatic number χ3') && (await txt('.gc-poly')).includes('k⁷ − 9k⁶ + 32k⁵ − 56k⁴ + 48k³ − 16k²'), 'graph-colouring: Australia needs 3 colours, polynomial matches');
  await page.fill('.gcol .gc-k', '3'); await page.waitForTimeout(200);
  check((await txt('.gc-polyk')).includes('18 proper colourings'), 'graph-colouring: Australia has 18 colourings with 3 colours');
  // Broken: greedy on a crown graph uses 5, exact 2
  await ex('Broken: greedy on a crown graph uses 5 colours, 2 are enough');
  check((await cell('Greedy, as typed')).startsWith('5') && (await cell('DSatur')).startsWith('2') && (await cell('Exact')).startsWith('2'), 'graph-colouring: crown graph greedy as typed uses 5, DSatur and exact use 2');
  check((await txt('.gc-why')).includes('bipartite') && (await txt('.gc-facts2')).includes('Bipartite: yes'), 'graph-colouring: crown graph is explained and bipartite');
  await page.selectOption('.gcol .gc-order', 'smallest-last'); await page.waitForTimeout(400);
  check((await txt('.gc-status')).includes('2 colours'), 'graph-colouring: smallest-last order fixes the greedy colouring');
  // Broken: loop
  await ex('Broken: a vertex joined to itself (no colouring exists)');
  check((await txt('.gc-err')).includes('itself') && !(await page.textContent('.gcol')).includes('NaN'), 'graph-colouring: a loop gives a friendly message');
  // K5 not planar
  await ex('Broken: K5 is not planar, so the four colour theorem says nothing');
  check((await txt('.gc-facts2')).includes('NOT planar') && (await txt('.gc-facts')).includes('Chromatic number χ5'), 'graph-colouring: K5 needs 5 colours and fails the planar edge test');
  await ex('Broken: an odd cycle beats the Brooks bound of 2');
  check((await txt('.gc-facts2')).includes('Odd cycle found') && (await txt('.gc-facts')).includes('Chromatic number χ3'), 'graph-colouring: C7 is not bipartite and needs 3');
  // Timetable
  await ex('Exam timetable (who shares a student)');
  check((await txt('.gc-kind')).includes('timetable') && (await page.locator('.gcol .gc-slots li').count()) === 3, 'graph-colouring: timetable example uses 3 slots');
  await ex('Conference talks (interval graph)');
  check((await txt('.gc-facts')).includes('Largest clique ω3') && (await txt('.gc-facts')).includes('Chromatic number χ3'), 'graph-colouring: interval example has clique 3 and chi 3');
  // Typing text: bad input and a K4
  await page.fill('.gcol .gc-text', 'a-b, b-c, c-a, a-d, b-d, c-d'); await page.waitForTimeout(600);
  check((await txt('.gc-facts')).includes('Chromatic number χ4'), 'graph-colouring: typed K4 needs 4');
  await page.fill('.gcol .gc-text', 'a-'); await page.waitForTimeout(600);
  check((await txt('.gc-err')).length > 5, 'graph-colouring: bad text gives a friendly message');
  // Colour by hand: tap a vertex
  await ex('A triangle with a tail (3 colours)');
  await page.click('.gcol .gc-modes [data-m=hand]'); await page.locator('.gcol .gc-cv').scrollIntoViewIfNeeded();
  const cb = await page.locator('.gcol .gc-cv').boundingBox();
  const handBefore = await page.evaluate(() => JSON.stringify(window.__gc.hand));
  { const x = cb.x + 34 + (cb.width - 68) * (0.5 + 0.43 * Math.cos(-Math.PI / 2)), y = cb.y + 34 + (cb.height - 76) * (0.5 + 0.43 * Math.sin(-Math.PI / 2)); await page.mouse.click(x, y); await page.waitForTimeout(20); }
  check(handBefore !== (await page.evaluate(() => JSON.stringify(window.__gc.hand))), 'graph-colouring: tapping a vertex in Colour by hand gives it a colour');
};

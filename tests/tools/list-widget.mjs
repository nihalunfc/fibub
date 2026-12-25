// #T2252 List widget
export const path = '/everyday/list-widget/';
export default async ({ page, check, BASE }) => {
  const ctx = await page.context().browser().newContext({ viewport: { width: 375, height: 800 } });
  await ctx.route(BASE + '/api/**', (r) => r.fulfill({ json: {} }));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`${BASE}/everyday/list-widget/`); await p.waitForTimeout(300);
  check((await p.locator('.ls-tabs button').allTextContents()).join('|') === 'To do0|To buy0', 'list-widget: starts with To do and To buy');
  await p.locator('.ls-tabs button').nth(1).click();
  for (const t of ['2 milk', '1 kg rice', 'bread']) { await p.fill('.ls-in', t); await p.press('.ls-in', 'Enter'); }
  const items = await p.locator('.ls-items li span').allTextContents();
  check(items.join('|') === '2 milk|1 kg rice|bread' && (await p.locator('.ls-items b').allTextContents()).join() === '2,1 kg', 'list-widget: quantities read on the to buy list');
  check((await p.locator('.ls-tabs button').nth(1).textContent()) === 'To buy3', 'list-widget: tab counts 3 open items');
  await p.locator('.ls-items li', { hasText: 'milk' }).locator('input').check();
  await p.locator('.ls-items li', { hasText: 'bread' }).locator('input').check();
  check((await p.locator('.ls-items li span').allTextContents())[0] === '1 kg rice' && (await p.locator('.ls-tabs button').nth(1).textContent()) === 'To buy1', 'list-widget: ticked items drop to the bottom; count 1');
  await p.click('.ls-clear');
  check((await p.locator('.ls-items li').count()) === 1 && (await p.textContent('.ls-msg')).includes('Removed 2'), 'list-widget: Remove ticked leaves rice');
  await p.locator('.ls-tabs button').first().click();
  await p.fill('.ls-in', '3 emails to answer'); await p.press('.ls-in', 'Enter');
  check((await p.locator('.ls-items b').count()) === 0 && (await p.textContent('.ls-items li span')) === '3 emails to answer', 'list-widget: to do items keep their text as typed');
  check(!(await p.evaluate(() => localStorage.getItem('fibub-widget-list-v1'))), 'list-widget: nothing kept before Keep');
  await p.click('.ls-keep');
  await p.click('.ls-edit-btn'); await p.fill('.ls-new-in', 'Pharmacy'); await p.click('.ls-new button');
  check((await p.locator('.ls-tabs button').count()) === 3 && (await p.locator('.ls-tabs button[aria-selected=true]').textContent()).startsWith('Pharmacy'), 'list-widget: add a list');
  const kept = JSON.parse(await p.evaluate(() => localStorage.getItem('fibub-widget-list-v1')));
  check(kept.lists.length === 3 && kept.lists[1].items[0].t === 'rice', 'list-widget: after Keep, changes are saved in this browser');
  await p.goto(`${BASE}/widgets/list/?list=to%20buy`); await p.waitForTimeout(300);
  check((await p.locator('.ls-tabs button[aria-selected=true]').textContent()).startsWith('To buy') && (await p.textContent('.ls-items')).includes('rice'), 'list-widget: /widgets/list/ opens the kept lists (?list= picks the tab)');
  const man = await (await fetch(BASE + (await p.getAttribute('link[rel=manifest]', 'href')))).json();
  check(man.id === '/widgets/list/' && man.short_name === 'Lists', 'list-widget: own manifest');
  await p.click('.ls-forget'); await p.click('.ls-forget');
  check(!(await p.evaluate(() => localStorage.getItem('fibub-widget-list-v1'))) && (await p.locator('.ls-items li').count()) === 0, 'list-widget: Forget everything (twice) wipes it');
  check(await p.evaluate(() => document.documentElement.scrollWidth <= 375), 'list-widget: no sideways scroll at 375 px');
  check(!errs.length, `list-widget: no page errors ${errs.join(' ')}`);
  await ctx.close();
};

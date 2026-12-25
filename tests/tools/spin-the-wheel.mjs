// #T1248 Spin the wheel
export const path = '/everyday/spin-the-wheel/';
export default async ({ page, check, BASE, browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/everyday/spin-the-wheel/`); await p.waitForTimeout(500);
  const txt = async (s) => (await p.textContent(`.sw ${s}`)).trim();
  check((await txt('.sw-chance')).includes('5 names') && (await txt('.sw-chance')).includes('1 in 5') && (await txt('.sw-chance')).includes('72 degrees'), 'wheel: 5 names -> 1 in 5, 72 degrees');
  await p.click('.sw-spin');
  const win = await txt('.sw-pick');
  check(['Asha', 'Ben', 'Chen', 'Dana', 'Eli'].includes(win) && (await p.locator('.sw-hist li').count()) === 1, 'wheel: reduced motion gives an instant pick that lands in history');
  await p.check('.sw-rm');
  const seen = new Set();
  for (let i = 0; i < 5; i++) { if (await p.locator('.sw-spin').isDisabled()) break; await p.click('.sw-spin'); seen.add(await txt('.sw-pick')); }
  check((await p.inputValue('.sw-in')).trim() === '' && (await txt('.sw-chance')).includes('at least one'), 'wheel: removing winners empties the list, friendly message');
  await p.click('.sw-back');
  check((await p.inputValue('.sw-in')).split('\n').length >= 4 && (await txt('.sw-chance')).includes('names'), 'wheel: Put everyone back restores names');
  await p.fill('.sw-in', 'Yes\nNo\n\n  \nYes');
  check((await txt('.sw-chance')).includes('3 names') && (await txt('.sw-chance')).includes('1 in 3'), 'wheel: blank lines ignored, duplicate counts twice');
  await p.fill('.sw-in', '');
  check((await p.locator('.sw-spin').isDisabled()), 'wheel: empty list disables Spin');
  await p.click('.sw-clear').catch(() => {});
  await ctx.close();
};

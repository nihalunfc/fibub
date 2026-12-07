// #T1455 Sudoku solver
export const path = '/everyday/sudoku-solver/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sudoku-solver/`); await page.waitForTimeout(300);
  const W = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
  await page.fill('.ss .ss-str', W);
  await page.click('.ss [data-a="load"]');
  check((await page.inputValue('.ss .ss-c[data-i="0"]')) === '5', 'sudoku-solver: pasted string fills the grid');
  await page.click('.ss [data-a="count"]');
  check((await page.innerText('.ss .ss-msg')).includes('Exactly one'), 'sudoku-solver: known puzzle has one solution');
  await page.click('.ss [data-a="solve"]');
  check((await page.inputValue('.ss .ss-str')) === '534678912672195348198342567859761423426853791713924856961537284287419635345286179', 'sudoku-solver: solves the known puzzle');
  await page.click('.ss [data-a="clear"]');
  await page.fill('.ss .ss-str', W); await page.click('.ss [data-a="load"]');
  await page.click('.ss [data-a="hint"]');
  check((await page.innerText('.ss .ss-msg')).includes('single'), 'sudoku-solver: hint names a single');
  await page.selectOption('.ss .ss-lv', 'easy'); await page.click('.ss [data-a="gen"]');
  check((await page.innerText('.ss .ss-msg')).includes('exactly one solution'), 'sudoku-solver: generated puzzle is unique');
};

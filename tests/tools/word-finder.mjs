// #T1472 Word finder
export const path = '/everyday/word-finder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/word-finder/`); await page.waitForSelector('.wf .wf-chip', { timeout: 10000 });
  const out = async () => (await page.innerText('.wf .wf-out'));
  const has = (t, w) => new RegExp(`(^|\\s)${w}(\\s|\\d|$)`).test(t);
  let t = await out();
  check(/3 letters/.test(t) && t.includes('act') && t.includes('cot'), 'word-finder: tca? finds act and cot');
  await page.fill('.wf [data-k="letters"]', 'tca'); await page.fill('.wf [data-k="min"]', '3');
  t = await out();
  check(t.includes('act') && !t.includes('cot'), 'word-finder: without blank, cot is gone');
  await page.click('.wf [data-m="cw"]'); await page.fill('.wf [data-k="pat"]', 'c?t');
  t = await out();
  check(t.includes('cat') && t.includes('cot') && !t.includes('cast'), 'word-finder: c?t pattern');
  await page.click('.wf [data-m="wd"]'); await page.fill('.wf [data-k="green"]', 'cr...'); await page.fill('.wf [data-k="grey"]', 'a');
  t = await out();
  check(t.includes('crept') && !t.includes('crane'), 'word-finder: wordle helper keeps crept, drops crane (a is grey)');
};

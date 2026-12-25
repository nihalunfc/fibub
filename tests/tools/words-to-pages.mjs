// #T1843 Words to pages
export const path = '/documents/words-to-pages/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/words-to-pages/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.wtp .${s}`)).trim();
  check((await t('wtp-per')).includes('About 289 words per page') && (await t('wtp-out')) === '2,000 words = about 6.9 pages', 'words-to-pages: 12 pt Times double Letter -> 289 words/page, 2,000 words = 6.9 pages');
  await page.selectOption('.wtp [data-k="spacing"]', '1');
  check((await t('wtp-per')).includes('About 578 words per page') && (await t('wtp-out')) === '2,000 words = about 3.5 pages', 'words-to-pages: single spacing -> 578 words/page, 3.5 pages');
  await page.fill('.wtp [data-k="pages"]', '10');
  check((await t('wtp-out')) === '10 pages = about 5,780 words', 'words-to-pages: 10 pages -> 5,780 words');
  await page.selectOption('.wtp [data-k="preset"]', 'ms'); await page.fill('.wtp [data-k="words"]', '80000');
  check((await t('wtp-out')) === '80,000 words = about 320 pages', 'words-to-pages: manuscript rule 80,000 words = 320 pages');
  await page.fill('.wtp [data-k="text"]', 'one two  three\nfour');
  check((await t('wtp-out')).startsWith('4 words'), 'words-to-pages: pasted text is counted (4 words)');
  await page.selectOption('.wtp [data-k="preset"]', 'custom');
  await page.fill('.wtp [data-k="margin"]', '5');
  check((await t('wtp-per')).includes('no room') && !(await page.textContent('.wtp')).includes('NaN'), 'words-to-pages: huge margins give a message');
};

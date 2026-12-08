// #T1546 Pace band
export const path = '/everyday/pace-band/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pace-band/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pb ${s}`)).trim();
  const rows = async () => (await page.locator('.pb .pb-tbl tbody tr').allTextContents());
  check((await t('.pb-big')) === '5:00 per km on average' && (await rows()).length === 10, 'pace-band: 10 km in 50:00 -> 5:00 per km, 10 rows');
  check((await rows())[9] === '105:0050:00', 'pace-band: last row km 10, split 5:00, total 50:00');
  await page.selectOption('.pb [data-k="plan"]', 'neg'); await page.fill('.pb [data-k="shift"]', '10');
  const r = await rows();
  check(r[0] === '15:105:10', 'pace-band: negative split first km 5:10');
  check(r[9].endsWith('50:00') && r[5].includes('4:50'), 'pace-band: second half km at 4:50, still finishes 50:00');
  await page.fill('.pb [data-k="time"]', '0');
  check((await t('.pb-say')).includes('goal time') && !(await page.textContent('.pb')).includes('NaN'), 'pace-band: zero time gives a message');
  await page.fill('.pb [data-k="time"]', '50:00'); await page.fill('.pb [data-k="shift"]', '400');
  check((await t('.pb-say')).includes('bigger than the pace'), 'pace-band: shift larger than the pace gives a message');
  await page.click('.pb-reset'); await page.click('.pb-quick [data-d="42.195"]'); await page.fill('.pb [data-k="time"]', '3:30:00');
  const m = await rows();
  check(m.length === 43 && m[42].startsWith('42.2') && m[42].endsWith('3:30:00'), 'pace-band: marathon 3:30:00 gives 43 rows ending 3:30:00');
};

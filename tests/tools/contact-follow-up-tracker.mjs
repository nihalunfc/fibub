// #T1240 Follow-up tracker
export const path = '/money/contact-follow-up-tracker/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/money/contact-follow-up-tracker/`); await page.waitForTimeout(500);
  const today = await page.evaluate(() => window.__cft.today);
  const add = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  const csv = `Name,Company,Stage,Last contact,Next follow-up,Notes\r\nAsha,"Acme, Inc",Lead,,${add(today, -2)},"said ""call"""\r\nBen,Beta,Meeting,,${today},\r\nChen,Gamma,Proposal,,${add(today, 4)},\r\nDev,Delta,Won,,${add(today, -9)},\r\n,,,,,\r\nEve,Eps,Weird,,31/12/2026,\r\n`;
  const fs = await import('node:fs'); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(OUT + 'cft.csv', csv);
  check((await page.textContent('.cft .cft-due')).includes('No contacts yet'), 'cft: empty state message');
  await page.setInputFiles('.cft .cft-imp', OUT + 'cft.csv'); await page.waitForTimeout(200);
  const msg = await page.textContent('.cft .cft-msg');
  check(msg.includes('Imported 5 contacts') && msg.includes('1 date not understood'), 'cft: import counts, blank row skipped, bad date reported: ' + msg);
  const due = await page.locator('.cft .cft-due .cft-row').allTextContents();
  check(due.length === 2 && due[0].includes('Asha') && due[0].includes('2 days overdue') && due[1].includes('Ben') && due[1].includes('due today'), 'cft: due list = Asha overdue then Ben today (Won and future excluded)');
  await page.locator('.cft .cft-due [data-done]').nth(1).click();
  check((await page.textContent('.cft .cft-list')).includes('Next ' + add(today, 7)), 'cft: Done +7 days moves next date');
  check((await page.textContent('.cft .cft-list')).includes('Acme, Inc'), 'cft: quoted comma in company survives import');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cft .cft-exp')]);
  const out = fs.readFileSync(await dl.path(), 'utf8');
  check(out.startsWith('Name,Company,Stage,Last contact,Next follow-up,Notes') && out.includes('"Acme, Inc",Lead') && out.includes('"said ""call"""'), 'cft: CSV export quotes properly');
  await page.fill('.cft [data-k="name"]', ''); await page.click('.cft .cft-add');
  check((await page.textContent('.cft .cft-msg')).includes('Type a name'), 'cft: blank add gives message');
  check((await page.evaluate(() => localStorage.getItem('fibub-followups-v1'))) === null, 'cft: nothing stored by default');
  await page.check('.cft .cft-ck');
  check((await page.evaluate(() => localStorage.getItem('fibub-followups-v1') || '')).includes('Asha'), 'cft: stored after ticking');
  await page.click('.cft .cft-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-followups-v1'))) === null && (await page.textContent('.cft .cft-due')).includes('No contacts'), 'cft: Clear wipes storage and list');
};

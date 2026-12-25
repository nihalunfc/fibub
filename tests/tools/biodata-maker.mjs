// #T1445 Biodata maker
export const path = '/documents/biodata-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/biodata-maker/`); await page.waitForTimeout(300);
  const sheet = async () => (await page.innerText('.bd .bd-sheet')).replace(/\s+/g, ' ');
  check((await sheet()).includes('Fill in the boxes'), 'biodata: empty form shows a hint');
  await page.fill('.bd [data-k="title"]', 'Biodata');
  await page.locator('.bd .bd-r .bd-v').first().fill('Asha Rao');
  check((await sheet()).includes('Full name') && (await sheet()).includes('Asha Rao'), 'biodata: a filled row appears on the page');
  check(!/religion|caste/i.test(await sheet() + (await page.textContent('.bd .bd-form'))), 'biodata: no religion or caste rows by default');
  await page.locator('.bd .bd-sec').first().getByRole('button', { name: 'Add row' }).click();
  await page.locator('.bd .bd-sec').first().locator('.bd-r').last().locator('.bd-l').fill('Hobbies');
  await page.locator('.bd .bd-sec').first().locator('.bd-r').last().locator('.bd-v').fill('Chess');
  check((await sheet()).includes('Hobbies Chess'), 'biodata: custom row appears');
  await page.selectOption('.bd [data-k="layout"]', 'photo');
  check((await page.getAttribute('.bd .bd-sheet', 'data-layout')) === 'photo', 'biodata: layout switches');
  await page.locator('.bd .bd-sec').first().locator('.bd-r').last().getByRole('button', { name: /Remove/ }).click();
  check(!(await sheet()).includes('Hobbies'), 'biodata: removing a row removes it from the page');
};

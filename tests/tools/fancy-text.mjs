// #T1462 Fancy text
export const path = '/everyday/fancy-text/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/fancy-text/`); await page.waitForTimeout(300);
  const txt = async () => await page.innerText('.ft .ft-list');
  let t = await txt();
  check(t.includes('𝐇𝐞𝐥𝐥𝐨 𝐖𝐨𝐫𝐥𝐝 𝟐𝟎𝟐𝟔'), 'fancy-text: default shows bold');
  await page.fill('.ft .ft-in', 'Beg');
  t = await txt();
  check(t.includes('ℬℯℊ'), 'fancy-text: script holes filled');
  check(t.includes('Ⓑⓔⓖ'), 'fancy-text: circled shown');
  await page.fill('.ft .ft-in', 'hello');
  check((await txt()).includes('ollǝɥ'), 'fancy-text: upside down reverses');
  check((await page.locator('.ft-list button').count()) > 15, 'fancy-text: a copy button per style');
};

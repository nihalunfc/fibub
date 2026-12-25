export const path = '/everyday/qr-code-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/qr-code-generator/`); await page.waitForTimeout(400);
  const info = async () => (await page.textContent('.qg .qg-info')).trim();
  check((await info()).startsWith('Version 1') || (await info()).startsWith('Version 2'), 'qr: default link makes a small code');
  await page.fill('.qg [data-k="text"]', 'x'.repeat(300));
  check((await info()).includes('300 characters') && !(await info()).startsWith('Version 1 '), 'qr: long text grows the version');
  await page.selectOption('.qg [data-k="type"]', 'wifi'); await page.fill('.qg [data-k="ssid"]', 'Home'); await page.fill('.qg [data-k="wpass"]', 'secret1');
  check((await info()).includes('characters'), 'qr: Wi-Fi tab makes a code');
  await page.check('.qg [data-k="bulk"]'); await page.fill('.qg [data-k="lines"]', 'one\ntwo\nthree');
  check((await info()).includes('line 1 of 3') && await page.isVisible('.qg .qg-zip'), 'qr: bulk shows zip button and 3 lines');
  await page.fill('.qg [data-k="fg"]', '#cccccc');
  check((await page.textContent('.qg .qg-warn')).length > 0, 'qr: pale dark colour warns');
};

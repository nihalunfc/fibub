// #T1126 User-agent reader
import { parseUA } from '../../src/lib/dev/ua.ts';
export const path = '/everyday/user-agent-reader/';
export default async ({ page, check, BASE }) => {
  const ff = parseUA('Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0');
  check(ff.browser === 'Firefox' && ff.os === 'Android' && ff.device === 'Phone' && ff.model === '', 'user-agent-reader: Firefox for Android has no model (not "Mobile")');
  await page.goto(`${BASE}/everyday/user-agent-reader/`); await page.waitForTimeout(400);
  const cells = async () => (await page.locator('.ua .res tbody tr').evaluateAll((rs) => rs.map((r) => r.children[0].textContent + '=' + r.children[1].textContent))).join('|');
  let c = await cells();
  check(c.includes('Browser=Chrome 126.0.0.0') && c.includes('Engine=Blink') && c.includes('System=Android 10') && c.includes('Device type=Phone') && c.includes('Model=K') && c.includes('Reduced string?=Yes'), 'user-agent-reader: reduced Chrome on Android example');
  check((await page.locator('.ua .notes li').count()) >= 2, 'user-agent-reader: notes explain reduction');
  await page.click('.ua .smp >> text=Safari on iPhone');
  c = await cells();
  check(c.includes('Browser=Safari 17.5') && c.includes('Engine=WebKit') && c.includes('System=iOS 17.5') && c.includes('Model=iPhone'), 'user-agent-reader: Safari on iPhone');
  await page.click('.ua .smp >> text=Googlebot');
  check((await cells()).includes('Device type=Bot or crawler') && (await page.textContent('.ua .say')).startsWith('A robot'), 'user-agent-reader: Googlebot is a robot');
  await page.fill('.ua .in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.2592.81');
  c = await cells();
  check(c.includes('Browser=Edge 126.0.2592.81') && c.includes('System=Windows 10 or 11'), 'user-agent-reader: Edge on Windows, not Chrome');
  await page.click('.ua .mine');
  check(!(await page.locator('.ua .mineBox').isHidden()) && (await page.textContent('.ua .in')).includes('Mozilla'), 'user-agent-reader: reads own browser');
  await page.fill('.ua .in', 'hello there');
  check((await page.textContent('.ua .say')).includes('does not look like') && !(await page.textContent('.ua')).includes('NaN'), 'user-agent-reader: nonsense gives a friendly message');
  await page.fill('.ua .in', ''); check((await page.textContent('.ua .say')).includes('Paste a user-agent'), 'user-agent-reader: blank gives a message');
};

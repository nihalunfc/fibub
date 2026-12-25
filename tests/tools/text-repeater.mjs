// #T1486 Text repeater
export const path = '/everyday/text-repeater/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/text-repeater/`); await page.waitForTimeout(300);
  const out = () => page.inputValue('.tr .tr-out');
  check((await out()) === 'Hello\nHello\nHello\nHello\nHello', 'text-repeater: Hello x5 on new lines');
  await page.fill('.tr [data-k="text"]', 'hi'); await page.fill('.tr [data-k="count"]', '3'); await page.check('.tr [data-k="num"]');
  check((await out()) === '1. hi\n2. hi\n3. hi', 'text-repeater: numbered lines');
  await page.selectOption('.tr [data-k="sep"]', 'comma'); await page.uncheck('.tr [data-k="num"]');
  check((await out()) === 'hi, hi, hi', 'text-repeater: comma separator');
  await page.fill('.tr [data-k="count"]', '99999');
  check((await page.textContent('.tr .tr-info')).includes('Capped at 10,000'), 'text-repeater: count capped at 10,000');
  check((await page.$$('.tr .tr-where li')).length === 3, 'text-repeater: three blank characters listed');
};

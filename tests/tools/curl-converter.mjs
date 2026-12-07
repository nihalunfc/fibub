// #T1414 Curl Converter
export const path = '/everyday/curl-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/curl-converter/`); await page.waitForTimeout(300);
  const out = async () => await page.inputValue('.cc .cc-out');
  check((await out()).includes('fetch("https://api.example.com/v1/users"') && (await out()).includes('method: "POST"'), 'curl-converter: worked example gives fetch');
  await page.click('.cc [data-t="python"]');
  check((await out()).includes('requests.post(') && (await out()).includes('json=payload'), 'curl-converter: python tab');
  await page.click('.cc [data-t="http"]');
  check((await out()).startsWith('POST /v1/users HTTP/1.1'), 'curl-converter: http tab');
  await page.fill('.cc [data-k="in"]', 'hello');
  check((await page.textContent('.cc .cc-err')).includes('curl'), 'curl-converter: bad input gives a message');
};

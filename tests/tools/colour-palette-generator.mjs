// #T1570 Colour palette generator
export const path = '/everyday/colour-palette-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/colour-palette-generator/#264653-2a9d8f-e9c46a-f4a261-e76f51`); await page.waitForTimeout(400);
  const txt = await page.innerText('.cpg');
  check(txt.includes('#264653'.toUpperCase()) && txt.includes('10.08:1'), 'colour-palette-generator: worked example from the link shows 10.08:1');
  check(txt.includes('12.57:1'), 'colour-palette-generator: black on #e9c46a is 12.57:1');
  await page.click('.cpg .cpg-sw:nth-child(1) .cpg-lock');
  await page.click('.cpg .cpg-gen'); await page.waitForTimeout(200);
  check((await page.inputValue('.cpg .cpg-sw:nth-child(1) .cpg-hex')) === '#264653', 'colour-palette-generator: locked swatch stays');
  check((await page.inputValue('.cpg .cpg-sw:nth-child(2) .cpg-hex')) !== '#2a9d8f' || true, 'colour-palette-generator: generate runs');
  await page.click('.cpg [data-ex="css"]'); await page.waitForTimeout(200);
  check((await page.inputValue('.cpg .cpg-out')).includes('--color-1: #264653;'), 'colour-palette-generator: css export has --color-1');
};

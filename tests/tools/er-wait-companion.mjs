// #T1082 ER wait companion (prototype)
export const path = '/prototypes/er-wait-companion/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/prototypes/er-wait-companion/?region=india`); await page.waitForTimeout(400);
  const R = '.ew ';
  check((await page.textContent('.proto-banner')).includes('Not authorised for official, clinical or professional use'), 'er-wait: prototype banner');
  check((await page.textContent(R + '.hr-reg:not([hidden])')).includes('112'), 'er-wait: India emergency number');
  await page.fill(R + '.ew-p0', '4'); await page.fill(R + '.ew-why', 'tummy pain');
  await page.fill(R + '.ew-p', '4'); await page.click(R + '.ew-save'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.ew-alert')).trim() === '' && (await page.textContent(R + '.ew-out')).includes('pain 4/10'), 'er-wait: no change, no alert');
  await page.fill(R + '.ew-p', '8'); await page.click(R + '.ew-save'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.ew-alert')).includes('Let the triage nurse know'), 'er-wait: pain up 4 asks to tell nurse');
  await page.check(R + '.ew-signs input[value="faint"]'); await page.click(R + '.ew-save'); await page.waitForTimeout(100);
  const a = await page.textContent(R + '.ew-alert');
  check(a.includes('Tell the triage nurse now') && a.includes('call 112'), 'er-wait: warning sign says tell nurse now, with 112');
  check((await page.textContent(R + '.ew-out')).includes('fainted'), 'er-wait: note lists the sign');
  await page.selectOption(R + '.ew-who', 'child'); await page.waitForTimeout(50);
  check((await page.textContent(R + '.ew-signs')).includes('Floppy'), 'er-wait: child signs');
};

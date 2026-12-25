// #T1413 Email Signature
export const path = '/documents/email-signature-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/email-signature-maker/`); await page.waitForTimeout(300);
  const prev = async () => await page.textContent('.es .es-prev');
  check((await prev()).includes('Asha Rao') && (await prev()).includes('Acme Studio'), 'email-signature: worked example shows name and company');
  await page.fill('.es [data-k="name"]', 'Bo Lee');
  check((await prev()).includes('Bo Lee'), 'email-signature: name change shows in preview');
  await page.fill('.es [data-k="image"]', 'https://example.com/logo.png');
  check((await page.inputValue('.es .es-code')).includes('<img src="https://example.com/logo.png"') && !(await page.innerHTML('.es .es-prev')).includes('<img'), 'email-signature: image tag in source, placeholder in preview');
  await page.selectOption('.es [data-k="layout"]', 'compact');
  check((await page.inputValue('.es .es-code')).includes('border-left:3px solid'), 'email-signature: layout switch changes the HTML');
};

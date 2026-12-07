// #T1438 Contacts file tool
export const path = '/documents/contacts-file-tool/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/contacts-file-tool/`); await page.waitForTimeout(300);
  const v = 'BEGIN:VCARD\nVERSION:3.0\nFN:Rene Dupont\nN:Dupont;Rene;;;\nTEL:+1 (416) 555-0100\nEND:VCARD\nBEGIN:VCARD\nVERSION:2.1\nN;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:Dupont;Ren=C3=A9;;;\nFN;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:Ren=C3=A9 Dupont\nTEL;CELL:4165550100\nEND:VCARD\nBEGIN:VCARD\nVERSION:3.0\nFN:Priya Shah\nEMAIL:priya@example.org\nEND:VCARD\n';
  await page.fill('.cf .cf-in', v);
  check((await page.textContent('.cf .cf-found')).includes('3 contacts'), 'contacts: finds 3 contacts');
  check((await page.textContent('.cf .cf-sum')).includes('1 group'), 'contacts: one duplicate group by phone digits');
  check((await page.textContent('.cf .cf-table tbody')).includes('René Dupont'), 'contacts: quoted-printable name decoded');
  await page.check('.cf .cf-merge');
  check((await page.locator('.cf .cf-table tbody tr').count()) === 2, 'contacts: merging leaves 2 rows');
  await page.fill('.cf .cf-in', 'Name,Email\nAnn Lee,ann@x.com\n');
  check((await page.textContent('.cf .cf-table tbody')).includes('ann@x.com'), 'contacts: CSV opens as contacts');
};

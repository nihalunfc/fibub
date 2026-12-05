// #T1143 Protect PDF
import { protectPdf, permBits, ALL_PERMS, hash2B } from '../../src/lib/docs/pdfprotect.ts';
import { makePdf, text, saved } from '../lib/pdfkit.mjs';
export const path = '/documents/password-protect-pdf/';
async function open(buf, password) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  try { const d = await pdfjs.getDocument({ data: new Uint8Array(buf), password, isEvalSupported: false, useSystemFonts: true }).promise; return { ok: true, doc: d }; }
  catch (e) { return { ok: false, name: e.name }; }
}
export default async ({ page, check, BASE }) => {
  // Logic in Node (pdfjs-dist is the independent reader)
  const src = await makePdf(2, 'Secret');
  const out = await protectPdf(new Uint8Array(src), { userPassword: 'open-sesame', ownerPassword: 'boss', perms: { ...ALL_PERMS, copy: false, print: false } });
  check(!Buffer.from(out).toString('latin1').includes('Secret body'), 'protect-pdf: the original text is not readable in the file bytes');
  check((await open(out)).name === 'PasswordException' && (await open(out, 'wrong')).name === 'PasswordException', 'protect-pdf: no password or a wrong one is refused');
  const good = await open(out, 'open-sesame');
  const t = good.ok ? (await (await good.doc.getPage(2)).getTextContent()).items.map((x) => x.str).join(' ') : '';
  check(good.ok && good.doc.numPages === 2 && t === 'Secret body 2', 'protect-pdf: open password gives all pages and the original text');
  check((await open(out, 'boss')).ok, 'protect-pdf: owner password opens too');
  const perms = good.ok ? await good.doc.getPermissions() : [];
  check(permBits(ALL_PERMS) === -4 && !perms.includes(4) && perms.includes(8), 'protect-pdf: printing off and editing on are in the file (P = -4 when all allowed)');
  let msg = ''; try { await protectPdf(out, { userPassword: 'x' }); } catch (e) { msg = e.message; }
  check(msg.includes('already has a password'), 'protect-pdf: an already locked PDF is refused, not double-locked');
  msg = ''; try { await protectPdf(new Uint8Array(src), { userPassword: '' }); } catch (e) { msg = e.message; }
  check(msg.includes('Type a password'), 'protect-pdf: a blank password is refused');
  const a = await hash2B(new TextEncoder().encode('a'), new Uint8Array(8), new Uint8Array(0)), b = await hash2B(new TextEncoder().encode('a'), new Uint8Array(8), new Uint8Array(0));
  check(a.length === 32 && Buffer.from(a).equals(Buffer.from(b)), 'protect-pdf: hash 2.B is 32 bytes and repeatable');
  // Page
  await page.goto(`${BASE}/documents/password-protect-pdf/`); await page.waitForTimeout(300);
  check(await page.isDisabled('.pr .pr-go'), 'protect-pdf: button is off until a file and a password are given');
  await page.setInputFiles('.pr .pr-file', { name: 'plan.pdf', mimeType: 'application/pdf', buffer: src });
  await page.fill('.pr .pr-user', 'abc'); check((await page.textContent('.pr .pr-strength')).startsWith('Short'), 'protect-pdf: short password is flagged');
  await page.fill('.pr .pr-user', 'correct horse battery');
  const f = await saved(page, () => page.click('.pr .pr-go'));
  check(f.name === 'plan-locked.pdf' && !(await open(f.buf)).ok && (await text2(f.buf, 'correct horse battery')) === 'Secret body 1', 'protect-pdf: downloaded file needs the password and keeps the text');
  await page.setInputFiles('.pr .pr-file', { name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf') });
  await page.click('.pr .pr-go'); await page.waitForTimeout(300);
  check((await page.textContent('.pr .pr-msg')).includes('could not be read'), 'protect-pdf: a non-PDF gives a plain message');
};
async function text2(buf, pw) { const r = await open(buf, pw); return r.ok ? (await (await r.doc.getPage(1)).getTextContent()).items.map((x) => x.str).join(' ') : ''; }

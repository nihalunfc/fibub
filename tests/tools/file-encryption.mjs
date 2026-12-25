// #T1574 File encryption
import { writeFileSync, readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export const path = '/everyday/file-encryption/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/file-encryption/`); await page.waitForTimeout(300);
  check((await page.innerText('.fe')).includes('forget the password'), 'file-encryption: forgotten password warning');
  const dir = mkdtempSync(join(tmpdir(), 'fe-')); const f = join(dir, 'notes.txt'); writeFileSync(f, 'hello fibub');
  await page.setInputFiles('.fe .fe-file', f);
  await page.fill('.fe .fe-pw', 'correct horse battery staple'); await page.fill('.fe .fe-pw2', 'correct horse battery staple');
  await page.click('.fe .fe-go'); await page.waitForSelector('.fe .fe-out a', { timeout: 20000 });
  check((await page.innerText('.fe .fe-out')).includes('notes.txt.fibubenc'), 'file-encryption: locked copy offered');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.fe .fe-out a')]);
  const locked = join(dir, 'locked.fibubenc'); await dl.saveAs(locked);
  check(readFileSync(locked).subarray(0, 9).toString() === 'FIBUBENC1', 'file-encryption: file starts with the magic');
  await page.click('.fe [data-m="unlock"]'); await page.setInputFiles('.fe .fe-file', locked); await page.fill('.fe .fe-pw', 'wrong'); await page.click('.fe .fe-go'); await page.waitForSelector('.fe .fe-out li', { timeout: 20000 });
  check((await page.innerText('.fe .fe-out')).includes('password is wrong'), 'file-encryption: wrong password refused');
  await page.fill('.fe .fe-pw', 'correct horse battery staple'); await page.click('.fe .fe-go'); await page.waitForSelector('.fe .fe-out a', { timeout: 20000 });
  check((await page.innerText('.fe .fe-out')).includes('Download notes.txt'), 'file-encryption: unlock gives the original name back');
};

// #T2327 Clean sound
export const path = '/everyday/clean-video-sound/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/clean-video-sound/`); await page.waitForTimeout(400);
  const R = '.cvs ';
  const fx = (n) => new URL('../fixtures/' + n, import.meta.url).pathname;
  await page.setInputFiles(R + '.cvs-file', fx('clip-vp8.webm'));
  await page.waitForFunction(() => !document.querySelector('.cvs-set').hidden || !document.querySelector('.cvs-err').hidden, null, { timeout: 20000 });
  check((await page.locator(R + '.cvs-set').isVisible()) && (await page.textContent(R + '.cvs-name')).includes('s of sound'), `cvs: reads the sound of a WebM (${(await page.textContent(R + '.cvs-name')).slice(0, 80)})`);
  check((await page.locator(R + '.cvs-lufs').inputValue()) === '-14' && (await page.locator(R + '.cvs-noise').inputValue()) === '12', 'cvs: defaults are -14 LUFS and normal noise cleanup');
  await page.click(R + '.cvs-go');
  await page.waitForFunction(() => !document.querySelector('.cvs-out').hidden || !document.querySelector('.cvs-err').hidden, null, { timeout: 60000 });
  const rep = await page.textContent(R + '.cvs-report');
  check(/to -1[34]\.\d LUFS/.test(rep) && !(await page.textContent(R)).includes('NaN'), `cvs: loudness lands near -14 (${rep})`);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click(R + '.cvs-save')]);
  check(/^clip-vp8-clean\.(mp4|webm)$/.test(dl.suggestedFilename()), `cvs: saves ${dl.suggestedFilename()}`);
  await page.waitForFunction(() => document.querySelector('.cvs-made').textContent.includes('unchanged'), null, { timeout: 30000 });
  check(true, 'cvs: says the picture was copied unchanged');
  // Edge: no file chosen text, a file with no sound is rejected politely
  await page.setInputFiles(R + '.cvs-file', { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await page.waitForFunction(() => !document.querySelector('.cvs-err').hidden, null, { timeout: 10000 });
  check((await page.textContent(R + '.cvs-err')).length > 10 && (await page.locator(R + '.cvs-set').isHidden()), 'cvs: a non-video gives a friendly message and hides the settings');
};

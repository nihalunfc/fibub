// Shared helpers for the AI photo tool browser checks (builder 6).
import { fileURLToPath } from 'node:url';
export const PERSON = fileURLToPath(new URL('./fixtures/person.jpg', import.meta.url));
export async function gateReady(page, root) {
  await page.click(`${root} .ai-gate-go`);
  await page.waitForFunction((r) => { const g = document.querySelector(r + ' .ai-gate'); return g.classList.contains('is-ready') || !g.querySelector('.ai-gate-err').hidden; }, root, { timeout: 120000 });
  return page.$eval(`${root} .ai-gate`, (e) => e.classList.contains('is-ready'));
}
/** Open the fixture photo and wait until the AI has made a cut-out (status line says Done / Tap...). */
export async function openPhoto(page, root) {
  await page.setInputFiles(`${root} [data-sp-file]`, PERSON);
  await page.waitForFunction((r) => /Done|Tap more|No person/.test(document.querySelector(r + ' [data-sp-say]').textContent), root, { timeout: 120000 });
  return page.textContent(`${root} [data-sp-say]`);
}
export const px = (page, sel, fx, fy) => page.$eval(sel, (c, [a, b]) => { const d = c.getContext('2d').getImageData(Math.floor(c.width * a), Math.floor(c.height * b), 1, 1).data; return [d[0], d[1], d[2], d[3]]; }, [fx, fy]);

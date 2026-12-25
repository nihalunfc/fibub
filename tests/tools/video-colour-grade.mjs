// #T2316 Colour grade
export const path = '/everyday/video-colour-grade/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-colour-grade/`); await page.waitForTimeout(300);
  const R = '.vcg';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  const before = await fjPixel(page, R, 0.75, 0.5);
  await page.selectOption(R + ' .vcg-look', 'bw'); await page.waitForTimeout(700);
  const right = await fjPixel(page, R, 0.75, 0.5), left = await fjPixel(page, R, 0.25, 0.5);
  check(Math.abs(right[0] - right[2]) <= 3 && Math.abs(right[1] - right[2]) <= 3, `grade: B&W look greys the right half (${right}; before ${before})`);
  check(+(await page.inputValue(R + ' [data-k=saturation]')) === -1, 'grade: look sets the sliders');
  // An inverting LUT turns a light pixel dark.
  const cube = 'TITLE "invert"\nLUT_3D_SIZE 2\n' + [[1,1,1],[0,1,1],[1,0,1],[0,0,1],[1,1,0],[0,1,0],[1,0,0],[0,0,0]].map((r) => r.join(' ')).join('\n');
  await page.selectOption(R + ' .vcg-look', 'none');
  await page.setInputFiles(R + ' .vcg-lutf', { name: 'invert.cube', mimeType: 'text/plain', buffer: Buffer.from(cube) });
  await page.waitForTimeout(900);
  check((await page.textContent(R + ' .vcg-lutn')).includes('2³ LUT loaded'), 'grade: LUT read');
  const inv = await fjPixel(page, R, 0.75, 0.5), orig = await fjPixel(page, R, 0.25, 0.5);
  check(Math.abs(inv[0] + orig[0] - 255) < 30, `grade: LUT inverts (after ${inv}, before ${orig})`);
  await page.setInputFiles(R + ' .vcg-lutf', { name: 'bad.cube', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await page.waitForTimeout(400);
  check((await page.textContent(R + ' .fj-err')).includes('could not be read'), 'grade: bad LUT explained');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240', `grade: result (${r.size}; ${r.text})`);
};

// #T2317 Green screen
export const path = '/everyday/green-screen/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/green-screen/`); await page.waitForTimeout(300);
  const R = '.gsc';
  await fjOpen(page, R, 'v', 'green-screen.mp4');
  const key = await page.inputValue(R + ' [data-k=key]');
  const [kr, kg, kb] = [1, 3, 5].map((i) => parseInt(key.slice(i, i + 2), 16));
  check(kg > 150 && kr < 40 && kb < 100, `green-screen: screen colour guessed (${key})`);
  await page.$eval(R + ' [data-k=bgc]', (e) => { e.value = '#ff0000'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(800);
  const corner = await fjPixel(page, R, 0.05, 0.1), mid = await fjPixel(page, R, 0.5, 0.6);
  check(corner[0] > 200 && corner[1] < 60, `green-screen: green replaced by red (${corner})`);
  check(mid[0] > 150 && mid[1] > 90 && mid[1] < 160, `green-screen: person kept (${mid})`);
  await fjOpenMade(page, R, 'bg', 'image', '#0000ff');
  check((await page.textContent(R + ' .fj-plan')).includes('behind: your picture'), 'green-screen: background picture used');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && Math.abs(r.duration - 2) < 0.15, `green-screen: result (${r.size}, ${r.duration}; ${r.text})`);
};

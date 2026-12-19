// #T2332 Podcast clips
export const path = '/everyday/podcast-clip-maker/';
import { fjOpenMade, fjRender, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/podcast-clip-maker/`); await page.waitForTimeout(300);
  const R = '.pcm';
  await page.setInputFiles(`${R} input[data-in="a"]`, new URL('../fixtures/podcast-clip-tone.webm', import.meta.url).pathname);
  await page.waitForFunction((r) => /: [\d.]+ s\./.test(document.querySelector(r + ' [data-name="a"]').textContent), R, { timeout: 20000 });
  await page.waitForTimeout(500);
  const settle = () => page.waitForTimeout(800);
  const set = (k, v) => page.$eval(`${R} [data-k=${k}]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const scrub = (t) => page.$eval(`${R} .fj-scrub`, (e, t) => { e.value = String(t); e.dispatchEvent(new Event('input', { bubbles: true })); }, t);
  const count = (x0, y0, x1, y1, f) => page.$eval(`${R} .fj-canvas`, (c, [x0, y0, x1, y1, f]) => { const W = c.width, H = c.height, d = c.getContext('2d').getImageData(Math.floor(W * x0), Math.floor(H * y0), Math.ceil(W * (x1 - x0)), Math.ceil(H * (y1 - y0))).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (new Function('r', 'g', 'b', 'return ' + f)(d[i], d[i + 1], d[i + 2])) n++; return n; }, [x0, y0, x1, y1, f]);
  const YEL = 'r > 230 && g > 180 && b < 60';
  await set('c2', '#102030'); await scrub(1); await settle();
  const plan = await page.textContent(`${R} .fj-plan`);
  check(plan.startsWith('4.0 s, 1080 × 1920') && plan.includes('No cover picture'), `podcast-clip-maker: 4 s, tall shape, no cover (${plan})`);
  const bars = await count(0.1, 0.46, 0.9, 0.57, YEL);
  check(bars > 100, `podcast-clip-maker: bars light up for the tone (${bars} yellow pixels)`);
  await set('viz', 'none'); await settle();
  check((await count(0.1, 0.46, 0.9, 0.57, YEL)) === 0, 'podcast-clip-maker: no bars when switched off');
  await set('viz', 'mirror'); await settle();
  check((await count(0.1, 0.46, 0.9, 0.57, YEL)) > 100, 'podcast-clip-maker: mirrored bars');
  await set('viz', 'wave'); await settle();
  check((await count(0.1, 0.46, 0.9, 0.57, YEL)) > 30, 'podcast-clip-maker: wave line');
  // title text is drawn in white under the bars
  check((await count(0.05, 0.58, 0.95, 0.72, 'r > 235 && g > 235 && b > 235')) > 100, 'podcast-clip-maker: title and name in white');
  await set('title', ''); await set('name', ''); await settle();
  check((await count(0.05, 0.58, 0.95, 0.72, 'r > 235 && g > 235 && b > 235')) === 0, 'podcast-clip-maker: empty title and name draw nothing');
  // progress bar: at 1 s of 4 s about a quarter is filled
  await set('viz', 'none'); await settle();
  const span = await page.$eval(`${R} .fj-canvas`, (c) => { const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, Math.floor(H * 0.928), W, Math.ceil(H * 0.012)).data; let mx = -1; for (let i = 0; i < d.length; i += 4) if (d[i] > 230 && d[i + 1] > 180 && d[i + 2] < 60) mx = Math.max(mx, (i / 4) % W); return mx / W; });
  check(span > 0.24 && span < 0.34, `podcast-clip-maker: progress bar a quarter full at 1 s of 4 s (ends at ${span.toFixed(2)} of the width; 0.08 + 0.84 x 0.25 = 0.29)`);
  // Cover picture: blue picture card appears
  await fjOpenMade(page, R, 'img', 'image', '#2244cc');
  await settle();
  check((await count(0.3, 0.1, 0.7, 0.2, 'b > 150 && r < 80')) > 200, 'podcast-clip-maker: cover picture shown on the card');
  check((await page.textContent(`${R} .fj-plan`)).includes('Your cover picture is used'), 'podcast-clip-maker: says the cover is used');
  // Shapes and trimming
  await set('shape', '1:1'); await set('from', '1'); await set('to', '3'); await settle();
  check((await page.textContent(`${R} .fj-plan`)).startsWith('2.0 s, 1080 × 1080'), 'podcast-clip-maker: trimmed to 1 s to 3 s, square');
  await set('to', '0.2'); await settle();
  check((await page.textContent(`${R} .fj-plan`)).startsWith('0.5 s'), 'podcast-clip-maker: an end before the start gives the shortest clip, not an error');
  await set('to', '3'); await set('srt', '1\n00:00:01,000 --> 00:00:03,000\nHello there friends\n'); await set('look', 'boxed'); await settle();
  const r = await fjRender(page, R);
  check(r.size.join('x') === '1080x1080' && Math.abs(r.duration - 2) < 0.2, `podcast-clip-maker: result square 2 s (${r.size}, ${r.duration}; ${r.text})`);
  const lv = await fjLevels(page, R, [[0.2, 1.8]]);
  check(lv[0] > 0.03, `podcast-clip-maker: sound in the clip (${lv})`);
};

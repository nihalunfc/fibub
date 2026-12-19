// #T2365 Sound effects
export const path = '/everyday/sound-effects-pad/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sound-effects-pad/`); await page.waitForTimeout(500);
  const R = '.sfx ';
  const n = await page.locator(R + '.sfx-pad').count();
  check(n >= 24, `sound-effects: ${n} pads`);
  check((await page.textContent(R + '.sfx-free')).includes('free to use anywhere'), 'sound-effects: says free to use anywhere');
  const info0 = await page.textContent(R + '.sfx-info');
  check(/^1\.00 s,/.test(info0), `sound-effects: whoosh is 1.00 s (${info0})`);
  await page.fill(R + '.sfx-len', '2'); await page.dispatchEvent(R + '.sfx-len', 'input');
  check((await page.textContent(R + '.sfx-info')).startsWith('2.00 s'), 'sound-effects: length 2x gives 2.00 s');
  await page.click(R + '.sfx-pad[data-id="ding"]');
  check((await page.textContent(R + '.sfx-name')) === 'Ding' && (await page.getAttribute(R + '.sfx-pad[data-id="ding"]', 'aria-pressed')) === 'true', 'sound-effects: clicking a pad selects it');
  await page.click(R + '.sfx-reset');
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click(R + '.sfx-wav')]);
  const buf = await (async () => { const s = await d.createReadStream(); const parts = []; for await (const c of s) parts.push(c); return Buffer.concat(parts); })();
  check(d.suggestedFilename() === 'fibub-ding.wav' && buf.toString('ascii', 0, 4) === 'RIFF' && buf.length > 100000, `sound-effects: WAV downloaded (${buf.length} bytes)`);
  const [m] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click(R + '.sfx-mp3')]);
  check(m.suggestedFilename() === 'fibub-ding.mp3', 'sound-effects: MP3 downloaded');
  const [z] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click(R + '.sfx-zip')]);
  check(z.suggestedFilename() === 'fibub-sound-effects.zip', 'sound-effects: ZIP of all downloaded');
};

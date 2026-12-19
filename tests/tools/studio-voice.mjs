// #T2364 Studio voice
export const path = '/everyday/studio-voice/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/studio-voice/`); await page.waitForTimeout(400);
  const R = '.sv ';
  // A 3 s WAV: quiet noise, then a voice-like tone, at 22.05 kHz mono, made in the test
  const rate = 22050, n = rate * 3, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  let s = 5; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 - 0.5; };
  for (let i = 0; i < n; i++) { const t = i / rate; const v = (t > 1 ? 0.15 * Math.sin(2 * Math.PI * 200 * t) : 0) + 0.01 * rnd(); buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2); }
  await page.setInputFiles(R + '.sv-file', { name: 'voice.wav', mimeType: 'audio/wav', buffer: buf });
  await page.waitForSelector(R + '.sv-set:not([hidden])', { timeout: 15000 });
  check((await page.textContent(R + '.sv-name')).includes('3.0 s'), 'studio-voice: reads a 3 s WAV');
  check((await page.inputValue(R + '.sv-lufs')) === '-14', 'studio-voice: social preset is -14 LUFS');
  await page.selectOption(R + '.sv-preset', 'podcast');
  check((await page.inputValue(R + '.sv-lufs')) === '-16', 'studio-voice: podcast preset sets -16 LUFS');
  await page.click(R + '.sv-go');
  await page.waitForSelector(R + '.sv-out:not([hidden])', { timeout: 60000 });
  const rep = await page.textContent(R + '.sv-report');
  check(/to -1[56]\.\d LUFS \(target -16\)/.test(rep), `studio-voice: result is about -16 LUFS (${rep})`);
  const [d1] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click(R + '.sv-save')]);
  check(d1.suggestedFilename() === 'voice-studio.wav', 'studio-voice: saves voice-studio.wav');
  await page.selectOption(R + '.sv-fmt', 'mp3-128');
  const [d2] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click(R + '.sv-save')]);
  check(d2.suggestedFilename() === 'voice-studio.mp3', 'studio-voice: saves an MP3 too');
  await page.setInputFiles(R + '.sv-file', { name: 'x.wav', mimeType: 'audio/wav', buffer: Buffer.from('not sound at all') });
  await page.waitForSelector(R + '.sv-err:not([hidden])', { timeout: 10000 });
  check((await page.textContent(R + '.sv-err')).includes('could not read') && !(await page.textContent(R)).includes('NaN'), 'studio-voice: a broken file gives a friendly message');
};

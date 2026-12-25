// #T2366 AI noise removal (RNNoise compiled to WebAssembly, runs on the device)
const VOICE = "// formant \"speech\" synthesiser used by the test: returns Float32Array at 48k\nfunction makeVoice(seconds, rate) {\n  const n = Math.round(seconds * rate), out = new Float32Array(n);\n  const forms = [[730, 1090, 2440], [270, 2290, 3010], [570, 840, 2410], [660, 1720, 2410], [300, 870, 2240]];\n  let seed = 1; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);\n  const res = (f, bw) => { const r = Math.exp(-Math.PI * bw / rate), c1 = 2 * r * Math.cos(2 * Math.PI * f / rate), c2 = -r * r; return { c1, c2, y1: 0, y2: 0, g: 1 - r }; };\n  let phase = 0, t = 0, syl = 0, rs = forms[0].map((f) => res(f, 90));\n  const sylLen = Math.round(0.2 * rate);\n  for (let i = 0; i < n; i++) {\n    const k = Math.floor(i / sylLen), pos = (i % sylLen) / sylLen;\n    if (k !== syl) { syl = k; rs = forms[k % forms.length].map((f) => res(f, 90)); }\n    const f0 = 115 + 25 * Math.sin(i / rate * 2.2) + 10 * Math.sin(k);\n    phase += f0 / rate; if (phase >= 1) phase -= 1;\n    const src = (phase < 0.3 ? Math.sin(Math.PI * phase / 0.3) : 0) - 0.15 + (rnd() - 0.5) * 0.04;\n    const env = Math.min(1, pos * 8) * Math.min(1, (1 - pos) * 8) * ((k % 5) === 4 ? 0 : 1);\n    let y = 0; for (const r of rs) { const v = r.g * src + r.c1 * r.y1 + r.c2 * r.y2; r.y2 = r.y1; r.y1 = v; y += v; }\n    out[i] = y * env * 1.2;\n  }\n  let pk = 0; for (const v of out) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) out[i] = out[i] / pk * 0.5;\n  return out;\n}\n";
export const path = '/everyday/ai-noise-removal/';
export default async ({ page, check, BASE }) => {
  const reqs = []; page.on('request', (r) => reqs.push(r.url()));
  await page.goto(`${BASE}/everyday/ai-noise-removal/`); await page.waitForTimeout(300);
  check((await page.$('.nr .ai-gate')) === null, 'ai-noise-removal: no model box (the network is inside the code)');
  // 4 s of synthetic speech (a buzzing voice shaped by vowel resonances, in 0.2 s syllables) plus loud hiss and 50 Hz hum, as a WAV
  await page.evaluate(async (src) => {
    eval(src + ';window.makeVoice = makeVoice');
    const rate = 48000, n = rate * 4, v = window.makeVoice(4, rate), x = new Float32Array(n); let s = 9; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) - 0.5;
    for (let i = 0; i < n; i++) x[i] = v[i] + rnd() * 0.1 + 0.03 * Math.sin(2 * Math.PI * 50 * i / rate);
    const buf = new ArrayBuffer(44 + n * 2), dv = new DataView(buf), w = (o, str) => [...str].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
    const dt = new DataTransfer(); dt.items.add(new File([buf], 'noisy.wav', { type: 'audio/wav' }));
    const inp = document.querySelector('.nr-file'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  }, VOICE);
  await page.waitForFunction(() => !document.querySelector('.nr-work').hidden, null, { timeout: 20000 });
  await page.$eval('.nr-go', (b) => b.click());
  await page.waitForFunction(() => /Done|could not/i.test(document.querySelector('.nr-status').textContent + document.querySelector('.nr-err').textContent), null, { timeout: 90000 });
  check((await page.textContent('.nr-status')).startsWith('Done'), 'ai-noise-removal: cleaning finished (' + (await page.textContent('.nr-status')) + ' ' + (await page.textContent('.nr-err')) + ')');
  const lv = await page.textContent('.nr-levels'); const m = /(-?\d+) dB before, (-?\d+) dB after/.exec(lv);
  check(m && +m[1] - +m[2] >= 6, 'ai-noise-removal: background level drops by at least 6 dB (' + lv + ')');
  // the cleaned sound still has the voice: compare the loud and quiet halves of the after audio, and alignment with the original
  const r = await page.evaluate(async () => {
    const dec = async (u) => new OfflineAudioContext(1, 1, 48000).decodeAudioData(await (await fetch(u)).arrayBuffer());
    const a = await dec(document.querySelector('.nr-before').src), b = await dec(document.querySelector('.nr-after').src);
    const A = a.getChannelData(0), B = b.getChannelData(0), rms = (X, t0, t1) => { let s = 0; const i0 = Math.round(t0 * 48000), i1 = Math.round(t1 * 48000); for (let i = i0; i < i1; i++) s += X[i] * X[i]; return Math.sqrt(s / (i1 - i0)); };
    return { len: [A.length, B.length], voiceA: rms(A, 0.05, 0.15), voiceB: rms(B, 0.05, 0.15), gapA: rms(A, 0.85, 0.95), gapB: rms(B, 0.85, 0.95) };
  });
  check(r.len[0] === r.len[1], 'ai-noise-removal: same length before and after (' + r.len + ')');
  check(r.gapB < r.gapA * 0.3, `ai-noise-removal: noise between the words is much quieter (${r.gapA.toFixed(3)} to ${r.gapB.toFixed(3)})`);
  check(r.voiceB > r.voiceA * 0.5, `ai-noise-removal: the voice is still there (${r.voiceA.toFixed(3)} to ${r.voiceB.toFixed(3)})`);
  // mix slider at 0 brings the original back
  await page.$eval('.nr-strength', (e) => { e.value = '0'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(700);
  const lv0 = await page.textContent('.nr-levels'); const m0 = /(-?\d+) dB before, (-?\d+) dB after/.exec(lv0);
  check(m0 && Math.abs(+m0[1] - +m0[2]) <= 1, 'ai-noise-removal: strength 0 keeps the original (' + lv0 + ')');
  await page.$eval('.nr-fmt', (s) => { s.value = 'wav16'; });
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.$eval('.nr-dl', (b) => b.click())]);
  check(/-clean\.wav$/.test(d.suggestedFilename()), 'ai-noise-removal: saves a WAV (' + d.suggestedFilename() + ')');
  // a video with sound: picture copied, sound replaced
  await page.setInputFiles('.nr-file', new URL('../fixtures/clip-vp8.webm', import.meta.url).pathname);
  await page.waitForFunction(() => /^clip-vp8\.webm/.test(document.querySelector('.nr-name').textContent), null, { timeout: 20000 });
  check((await page.$eval('.nr-fmt', (s) => s.options[0].value)) === 'video', 'ai-noise-removal: a video offers a video file');
  await page.$eval('.nr-go', (b) => b.click());
  await page.waitForFunction(() => /Done|could not/i.test(document.querySelector('.nr-status').textContent + document.querySelector('.nr-err').textContent), null, { timeout: 90000 });
  const [d2] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.$eval('.nr-dl', (b) => b.click())]);
  check(/clip-vp8-clean\.(webm|mp4)$/.test(d2.suggestedFilename()), 'ai-noise-removal: saves the video with the clean sound (' + d2.suggestedFilename() + ')');
  const own = reqs.filter((u) => !u.startsWith(BASE) && !u.startsWith('blob:') && !u.startsWith('data:'));
  check(own.length === 0, 'ai-noise-removal: nothing is requested from outside fibub (' + own.slice(0, 2) + ')');
};

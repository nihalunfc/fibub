// #T2100 FM synthesis
export const path = '/science/fm-synthesis/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/fm-synthesis/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.fm-ex', String(i)); await page.waitForTimeout(400); };
  const set = async (s, v) => { await page.fill(s, String(v)); await page.waitForTimeout(250); };
  const get = (k) => page.evaluate((k) => window.__fm[k], k);
  const J = (n, b) => page.evaluate(([n, b]) => window.__fm.comps.find((c) => c.n === n)?.a, [n, b]);
  // 1. pure tone: one line
  await ex(0); check((await get('comps')).length === 1, 'fm-synthesis: index 0 is a single line');
  // 2. carrier vanishes at 2.4048
  await ex(5); const j0 = (await J(0)) ?? 0; check(Math.abs(j0) < 1e-3, `fm-synthesis: carrier J0 = ${j0} at beta 2.4048`);
  check((await txt('.fm-facts')).includes('carrier has all but vanished'), 'fm-synthesis: page says the carrier vanished');
  // 3. beta 1, ratio 1:1 gives the textbook J values 0.7652, 0.4401, 0.1149
  await ex(1); await page.selectOption('.fm-env', 'steady'); await set('.fm-beta', 1); await page.waitForTimeout(200);
  const a0 = await J(0), a1 = await J(1), a2 = await J(2); check(Math.abs(a0 - 0.7651976865579666) < 1e-9 && Math.abs(a1 - 0.4400505857449335) < 1e-9 && Math.abs(a2 - 0.1149034849319005) < 1e-9, `fm-synthesis: J0 J1 J2 at beta 1 (${a0.toFixed(4)}, ${a1.toFixed(4)}, ${a2.toFixed(4)})`);
  // 4. Carson readout: fm 100, beta 5 -> 1200 Hz
  await ex(6); check((await txt('.fm-facts')).includes('1.2 kHz') && (await txt('.fm-facts')).includes('Carson'), `fm-synthesis: Carson 1.2 kHz (${(await txt('.fm-facts')).slice(0, 200)})`);
  // 5. negative sidebands fold with flipped sign
  await ex(9); const folds = await page.evaluate(() => window.__fm.comps.filter((c) => c.fold === 'negative' && c.a2 === -c.a && c.f2 === -c.f).length); check(folds >= 2, `fm-synthesis: ${folds} sidebands reflect from below 0 Hz`);
  check((await page.locator('.fm-tbl tr.fold').count()) >= 2 && (await txt('.fm-foldnote')).includes('reflects'), 'fm-synthesis: table marks folded rows');
  // 6. aliasing at 8 kHz
  await ex(10); const al = await page.evaluate(() => window.__fm.comps.filter((c) => c.fold === 'alias').length); check(al >= 1 && (await txt('.fm-foldnote')).includes('wraps round'), `fm-synthesis: ${al} aliased lines at 8 kHz`);
  // 7. AM has 3 lines, ring has 2 and no carrier
  await ex(7); check((await get('comps')).length === 3, 'fm-synthesis: AM has 3 lines'); await ex(8); const rc = await get('comps'); check(rc.length === 2 && !rc.some((c) => c.n === 0), 'fm-synthesis: ring modulation has 2 lines, no carrier');
  // 8. high beta smears
  await ex(11); const big = await get('comps'); check(big.length > 40 && Math.max(...big.map((c) => Math.abs(c.a))) < 0.25, `fm-synthesis: beta 25 gives ${big.length} lines`);
  // 9. envelope: decay example at the moment 100% has a smaller index
  await ex(2); await page.evaluate(() => { const m = document.querySelector('.fm-moment'); m.value = '100'; m.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(250); const bn = await get('bNow'); check(bn < 0.2, `fm-synthesis: decaying index is ${bn.toFixed(3)} at the end of the note`);
  // 10. ratio select sets the modulator; bell ratio reads inharmonic
  await ex(1); await page.selectOption('.fm-ratio', '1:2'); await page.waitForTimeout(250); check((await page.inputValue('.fm-fmod')) === '880', `fm-synthesis: ratio 1:2 sets fm = 880 (${await page.inputValue('.fm-fmod')})`);
  await ex(2); check((await txt('.fm-facts')).includes('inharmonic') && (await page.inputValue(".fm-ratio")) === "1:1.4", 'fm-synthesis: 1:1.4 reads as inharmonic and selects the ratio');
  // 11. bad input: friendly message, no NaN
  await set('.fm-fc', ''); check((await txt('.fm-err')).includes('carrier'), `fm-synthesis: blank carrier message (${await txt('.fm-err')})`); await set('.fm-fc', 440);
  await set('.fm-beta', '-3'); check((await txt('.fm-err')).includes('index'), 'fm-synthesis: negative index message'); await set('.fm-beta', 2);
  check(!(await page.textContent('.fm')).includes('NaN'), 'fm-synthesis: no NaN on the page');
  // 12. nothing plays until tapped; the volume starts low; play and stop work
  check(!(await get('playing')) && +(await page.inputValue('.fm-vol')) <= 25, 'fm-synthesis: silent at load and volume starts low');
  await page.click('.fm-play'); await page.waitForTimeout(500); check((await get('playing')) && (await txt('.fm-snd')).includes('Playing'), `fm-synthesis: play starts (${await txt('.fm-snd')})`);
  await page.click('.fm-stop'); await page.waitForTimeout(200); check(!(await get('playing')) && (await txt('.fm-snd')).includes('Stopped'), 'fm-synthesis: stop works');
  // 13. canvases drawn, downloads
  const px = await page.evaluate(() => ['.fm-cv-w', '.fm-cv-s', '.fm-cv-g'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; })); check(px.every((n) => n > 300), `fm-synthesis: waveform, spectrum and spectrogram drawn (${px})`);
  const dl = page.waitForEvent('download'); await page.click('.fm-csv'); check((await dl).suggestedFilename() === 'fm-synthesis-spectrum.csv', 'fm-synthesis: CSV downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.fm-png'); check((await dl2).suggestedFilename() === 'fm-synthesis.png', 'fm-synthesis: PNG downloads');
};

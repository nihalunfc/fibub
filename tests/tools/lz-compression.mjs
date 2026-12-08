// #T1962 LZ compression
export const path = '/science/lz-compression/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/lz-compression/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.lz-ex', String(i)); await page.waitForTimeout(500); };
  const bar = async (name) => (await page.locator('.lz-bar', { hasText: name }).first().innerText()).replace(/\s+/g, ' ');
  const bytesOf = async (name) => parseInt((await bar(name)).replace(/,/g, '').match(/(\d+) B/)[1]);
  // 1. abracadabra abracadabra, step 1 is a literal, last token is a copy
  check((await page.inputValue('.lz-in')) === 'abracadabra abracadabra', 'lz-compression: first example loaded');
  check((await txt('.lz-note')).startsWith('Token 1 of') && (await txt('.lz-note')).includes('literal "a"'), `lz-compression: first token is a literal a (${(await txt('.lz-note')).slice(0, 70)})`);
  await page.click('.lz-end'); const last = await txt('.lz-note'); check(/go back 12, copy 11/.test(last), `lz-compression: last token copies 11 bytes from 12 back (${last.slice(0, 90)})`);
  const lit = await page.evaluate(() => window.__lz.toks.length); check(lit === 10, `lz-compression: 7 literals, a copy of abra, a space and the long copy = 10 tokens (${lit})`);
  // 2. LZW textbook
  await ex(1); await page.click('.lz-end'); const t = await txt('.lz-tbl');
  check(t.includes('256 = TO') && t.includes('263') && (await page.evaluate(() => window.__lz.toks.length)) === 16, `lz-compression: LZW makes 16 codes, first entry 256 = TO`);
  check((await bytesOf('LZW')) === 18, `lz-compression: 16 codes of 9 bits = 18 bytes (${await bar('LZW')})`);
  // 3. LZ78 textbook
  await ex(2); await page.click('.lz-end'); const t2 = await txt('.lz-tbl'); check((await page.evaluate(() => window.__lz.toks.length)) === 7 && t2.includes('7 = BCAAB'), `lz-compression: LZ78 makes 7 tokens ending in BCAAB (${t2.slice(-60)})`);
  // 4. repeated sentence compresses hugely
  await ex(3); const o = await bytesOf('Original'), l77 = await bytesOf('LZ77'); check(l77 < o / 4, `lz-compression: repeated sentence LZ77 ${l77} B of ${o} B`);
  // 5. overlap
  await ex(4); check((await page.evaluate(() => window.__lz.toks.length)) === 2 && (await txt('.lz-note')).includes('copy 99'), 'lz-compression: run of 100 a is a literal plus a copy of 99');
  // 6. DNA: entropy near 25% but LZ77 does not reach it
  await ex(6); const ent = await bytesOf('Order-0'), dl = await bytesOf('LZ77'); check(ent < 110 && dl > ent * 1.5, `lz-compression: DNA entropy ${ent} B but LZ77 ${dl} B`);
  // 7. window matters
  await ex(7); const w64 = await bytesOf('LZ77'); await page.selectOption('.lz-win', '256'); await page.waitForTimeout(300); const w256 = await bytesOf('LZ77'); check(w256 < w64 * 0.75, `lz-compression: window 256 (${w256} B) beats window 64 (${w64} B)`);
  // 8. broken: tiny input grows and says so
  await ex(8); check(parseInt((await bar('LZ77')).match(/(\d+)%/)[1]) > 100 && (await txt('.lz-say')).includes('bigger'), `lz-compression: 3 bytes grow (${await txt('.lz-say')})`);
  // 9. random letters
  await ex(9); const ro = await bytesOf('Original'); check((await bytesOf('LZ77')) > 0.9 * ro, 'lz-compression: random letters barely compress under LZ77');
  // 10. method switch and stepping
  await page.click('.lz-m[data-m="78"]'); check((await txt('.lz-what')).includes('dictionary of phrases'), 'lz-compression: LZ78 explanation shows');
  await page.click('.lz-prev'); await page.click('.lz-next'); check((await txt('.lz-note')).startsWith('Token'), 'lz-compression: stepping works');
  // 11. similarity
  const d0 = parseFloat((await txt('.lz-ncd')).match(/Distance = ([\d.]+)/)[1]); await page.selectOption('.lz-pair', '1'); const d1 = parseFloat((await txt('.lz-ncd')).match(/Distance = ([\d.]+)/)[1]);
  await page.selectOption('.lz-pair', '2'); const d2 = parseFloat((await txt('.lz-ncd')).match(/Distance = ([\d.]+)/)[1]);
  check(d1 < d0 && d0 < d2 && d1 < 0.2 && d2 > 0.85, `lz-compression: distance same ${d1} < similar ${d0} < unrelated ${d2}`);
  // 12. counting table and no NaN, empty input
  check((await txt('.lz-count')).includes('65,536') && (await txt('.lz-count')).includes('65,535'), 'lz-compression: counting table lists 65,536 files and 65,535 shorter');
  await page.fill('.lz-in', ''); await page.waitForTimeout(300); check(await page.locator('.lz-err').isVisible() && !(await txt('.lz')).includes('NaN'), 'lz-compression: empty input gives a message, no NaN');
  await page.fill('.lz-in', 'café ☃ café ☃ café ☃'); await page.waitForTimeout(300); check(!(await txt('.lz')).includes('NaN') && (await bytesOf('Original')) === 29, `lz-compression: multi-byte text counted as bytes (${await bar('Original')})`);
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('.lz-png')]); check(dl2.suggestedFilename().endsWith('.png'), 'lz-compression: PNG downloads');
};

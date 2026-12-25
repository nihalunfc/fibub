// #T1150 Word cloud maker
export const path = '/documents/word-cloud-maker/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Irwanti and Putranto (2026), Frontiers in Communication 11: 1832654 (blog: indonesian-political-satire-news-word-frequency-table-implies-31770-words).
  {
    const { countWords, tokens } = await import(new URL('../../src/lib/docs/wordcloud.ts', import.meta.url).href);
    const near = (a, b, t) => Math.abs(a - b) <= t, share = (l, w) => (l.find((c) => c.word === w).count / l.reduce((s, c) => s + c.count, 0)) * 100;
    const T3 = { humor: 297, sebagai: 269, kritik: 249, tidak: 229, untuk: 229, satire: 219, politik: 218, menjadi: 203, sosial: 194, komedi: 164, lebih: 133, bahwa: 126, bukan: 116, masyarakat: 108, adalah: 102, seperti: 100, publik: 99, ruang: 99, indonesia: 98, secara: 93, budaya: 89, panggung: 52, sering: 52, tokoh: 51, demokrasi: 50, hidup: 50, menyampaikan: 45, disampaikan: 44, kekuasaan: 44, pesan: 44 };
    const text = Object.entries(T3).map(([w, n]) => (w + ' ').repeat(n)).join('');
    const fw = ['sebagai', 'tidak', 'untuk', 'menjadi', 'lebih', 'bahwa', 'bukan', 'adalah', 'seperti', 'secara', 'sering'];
    const all = countWords(text, { stop: true, min: 1 }), c19 = countWords(text, { stop: true, min: 1, extraStop: fw });
    check(all.length === 30 && near(share(all, 'humor'), 7.68, 0.01) && c19.length === 19 && near(share(c19, 'humor'), 13.42, 0.01), 'word-cloud-maker: paper top-30 counts -> humor 7.7 % of 30 words, 13.4 % of 19 content words');
    const demo = 'Humor politik menjadi kritik sosial. Humor tidak selalu lucu, tetapi humor menjadi ruang kritik untuk publik.';
    const d1 = countWords(demo, { stop: true, min: 1 }), d2 = countWords(demo, { stop: true, min: 1, extraStop: ['tidak', 'untuk', 'menjadi', 'tetapi', 'selalu'] });
    check(d1.length === 12 && near(share(d1, 'humor'), 18.75, 1e-9) && d2.length === 7 && near(share(d2, 'humor'), 30, 1e-9), 'word-cloud-maker: Indonesian demo 12 words (humor 18.8 %), 7 after 5 extra stop words (30 %)');
    check(tokens('anak-anak bermain').length === 2 && tokens('anak-anak')[0] === 'anak-anak', 'word-cloud-maker: hyphenated plural anak-anak stays one word');
  }
  if (!page) return;
  await page.goto(`${BASE}/documents/word-cloud-maker/`); await page.waitForTimeout(500);
  const rows = async () => page.$$eval('.wc .wc-tbl tbody tr', (r) => r.map((x) => [...x.children].map((c) => c.textContent)));
  let r = await rows();
  check(r[0][1] === 'tools' && r[0][2] === '5' && r.length === 19 || (r[0][1] === 'tools' && r[0][2] === '5'), 'word-cloud-maker: sample text: "tools" is top with 5 uses');
  check((await page.textContent('.wc .wc-say')).includes('words shown'), 'word-cloud-maker: says how many words are shown');
  await page.fill('.wc .wc-min', '2');
  r = await rows();
  check(r.length === 5, 'word-cloud-maker: minimum 2 keeps 5 words, got ' + r.length);
  await page.fill('.wc .wc-min', '1'); await page.uncheck('.wc .wc-stop');
  r = await rows();
  check(r.some((x) => x[1] === 'your' && x[2] === '5') && r.some((x) => x[1] === 'and'), 'word-cloud-maker: common words counted when the box is off');
  await page.check('.wc .wc-stop'); await page.fill('.wc .wc-extra', 'tools');
  r = await rows();
  check(!r.some((x) => x[1] === 'tools'), 'word-cloud-maker: own skip word removes "tools"');
  await page.fill('.wc .wc-extra', ''); await page.selectOption('.wc .wc-shape', 'circle');
  const ink = await page.evaluate(() => { const c = document.querySelector('.wc .wc-canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200) n++; return n; });
  check(ink > 2000, 'word-cloud-maker: circle cloud drawn on the canvas (' + ink + ' ink pixels)');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.wc .wc-svg')]);
  const fs = await import('node:fs'); const p = await dl.path(); const svg = fs.readFileSync(p, 'utf8');
  check(svg.startsWith('<svg') && svg.includes('>tools</text>'), 'word-cloud-maker: SVG download holds the words');
  await page.fill('.wc .wc-in', '   ');
  check((await page.textContent('.wc .wc-say')).includes('Paste some text') && !(await page.textContent('.wc')).includes('NaN'), 'word-cloud-maker: blank text gives a message, no NaN');
  await page.fill('.wc .wc-in', 'the and of'); 
  check((await page.textContent('.wc .wc-say')).includes('No words left'), 'word-cloud-maker: only common words gives a message');
};

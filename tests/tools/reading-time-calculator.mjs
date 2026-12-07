// #T1158 Reading time calculator
import { scores, analyse } from '../../src/lib/sci/readability.ts';
export const path = '/documents/reading-time-calculator/';
export default async ({ page, check, BASE }) => {
  // (no browser) New with the article on Millar, Peters and Moore (2025), doi:10.3389/bjbs.2025.15435: their group means
  // of Reading Ease and grade come back from the sentence and word lengths we solved for.
  const sc = (a, b) => scores({ sentences: 100, words: 100 * a, syllables: 100 * a * b, letters: 0, poly: 0, complex: 0, longWords: 0 });
  const r1 = (v) => Math.round(v * 10) / 10;
  const leaf = sc(11.1, 1.675), all = sc(14.02, 1.875);
  check(r1(leaf.fre) === 53.9 && r1(leaf.fk) === 8.5 && r1(all.fre) === 34 && r1(all.fk) === 12, 'reading-time-calculator: (no browser) 11.1 words x 1.675 syllables -> 53.9 / grade 8.5; 14.02 x 1.875 -> 34 / grade 12');
  const B = analyse('Vaccines protect people by training the immune system. It learns to recognise a germ before a real infection occurs. The body can then respond quickly. Suppose enough people in a community are vaccinated. The germ finds fewer hosts. Transmission falls for everyone. This includes those who cannot receive the vaccine for medical reasons.');
  check(B.counts.words === 53 && B.counts.sentences === 7 && r1(B.scores.fre) === 57.1 && r1(B.scores.fk) === 7.2, 'reading-time-calculator: (no browser) short-sentence passage B: 53 words, 7 sentences, Reading Ease 57.1, grade 7.2');
  await page.goto(`${BASE}/documents/reading-time-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.rtc ${c}`)).replace(/\s/g, ' ').trim();
  await page.fill('.rtc .rtc-text', Array(238).fill('word').join(' '));
  check((await t('.rtc-rt')) === '1 min' && (await t('.rtc-w')) === '238', 'reading-time-calculator: 238 words at 238 wpm = 1 min');
  check((await t('.rtc-st')) === '1 min 50 sec', 'reading-time-calculator: 238 words at 130 wpm = 1 min 50 sec');
  await page.fill('.rtc [data-k="rw"]', '119');
  check((await t('.rtc-rt')) === '2 min', 'reading-time-calculator: 119 wpm doubles the time');
  await page.fill('.rtc .rtc-text', 'The wonderful garden was designed by a famous architect. We like it.');
  check((await page.locator('.rtc .rtc-view mark.rtc-hard').count()) >= 2 && (await page.locator('.rtc .rtc-view mark.rtc-pv').count()) >= 1, 'reading-time-calculator: hard words and passive voice are marked');
  await page.fill('.rtc [data-k="long"]', '5');
  check((await page.locator('.rtc .rtc-view mark.rtc-long').count()) >= 1, 'reading-time-calculator: long-sentence limit 5 marks the first sentence');
  await page.fill('.rtc .rtc-text', '   ');
  check((await t('.rtc-msg')).includes('Paste some text') && !(await page.textContent('.rtc')).includes('NaN'), 'reading-time-calculator: blank text gives a message');
  await page.fill('.rtc .rtc-text', '!!! ???');
  check((await t('.rtc-msg')).includes('No words'), 'reading-time-calculator: no words gives a message');
};

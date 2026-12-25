// #821 readability checker. The formulas were checked by feeding the same counts through textstat 0.7.13's own
// formula code (identical; textstat's Coleman-Liau uses 0.058 where the published formula has 0.0588). Syllable
// rules agree with the CMU Pronouncing Dictionary on 98.5 % of 5278 words from fibub's guides and 95.4 % of 6972
// held-out words (97.6 % of running text).
import { syllables, splitSentences, analyse, scores, freBand, passiveHints, words, EXAMPLE_TEXT } from '../../src/lib/sci/readability.ts';
export default async (check) => {
  const near = (a, b, t = 0.005) => Math.abs(a - b) <= t;
  const want = { cat: 1, the: 1, make: 1, makes: 1, table: 2, tables: 2, walked: 1, wanted: 2, boxes: 2, pages: 2, happy: 2, beyond: 2, player: 2, eye: 1,
    readability: 5, participate: 4, information: 4, university: 5, anonymised: 4, completely: 3, measurement: 3, baseline: 2, centre: 2, hundred: 2,
    studying: 3, doing: 2, saying: 2, organism: 4, catalogue: 3, unique: 2, million: 2, ratio: 3, video: 3, society: 4, client: 2, ppm: 3, DNA: 3, 'long-term': 2, "don't": 1, handled: 2, filled: 1, ago: 2, any: 2 };
  const bad = Object.entries(want).filter(([w, n]) => syllables(w) !== n);
  check(`readability: syllables of ${Object.keys(want).length} words (match the CMU dictionary) ${bad.map(([w]) => `${w}=${syllables(w)}`).join(' ')}`, bad.length === 0);
  // Scores from fixed counts: values from textstat's formula code with these counts.
  const c = { sentences: 8, words: 112, syllables: 196, letters: 558, poly: 23, complex: 22, longWords: 30 }, s = scores(c);
  check('readability: Flesch Reading Ease 44.58 and Flesch-Kincaid 10.52', near(s.fre, 44.575, 1e-9) && near(s.fk, 10.52, 1e-9));
  check('readability: Gunning Fog 13.457, SMOG 12.816', near(s.fog, 13.457143, 1e-5) && near(s.smog, 12.815533, 1e-5));
  check('readability: Coleman-Liau 11.38 (0.0588 x L), ARI 9.035', near(s.cli, 0.0588 * 498.214 - 0.296 * 7.142857 - 15.8, 1e-3) && near(s.ari, 4.71 * 558 / 112 + 0.5 * 14 - 21.43, 1e-9));
  check('readability: Flesch bands', freBand(95) === 'very easy' && freBand(65) === 'plain English' && freBand(44.6) === 'difficult' && freBand(10) === 'very difficult');
  const t = 'Dr. Smith gave e.g. 3.5 mg. The U.S. team met J. Smith at 10 a.m. today! Was it good? Yes.\nList item one\n- bullet two\nwrapped\nline';
  const sp = (o) => splitSentences(t, o).map((x) => t.slice(x.start, x.end));
  check('readability: sentences skip abbreviations, initials and decimals', JSON.stringify(sp(false)) === JSON.stringify(['Dr. Smith gave e.g. 3.5 mg.', 'The U.S. team met J. Smith at 10 a.m. today!', 'Was it good?', 'Yes.', 'List item one', '- bullet two\nwrapped\nline']));
  check('readability: each line a sentence when asked', sp(true).length === 8 && splitSentences('One two.\n\nThree four', false).length === 2);
  const a = analyse(EXAMPLE_TEXT);
  check('readability: example counts 8 sentences, 112 words, 196 syllables, 23 polysyllables, 22 complex', a.counts.sentences === 8 && a.counts.words === 112 && a.counts.syllables === 196 && a.counts.poly === 23 && a.counts.complex === 22 && a.counts.letters === 558);
  check('readability: example passive hints', a.passive.map((p) => p.text).join('|') === 'are invited|be asked|be stored|be anonymised');
  check('readability: example long sentence and plainer words', a.longSentences.length === 1 && a.longSentences[0].words === 29 && a.plain.map((p) => p.plain).join('|') === 'take part|taking part|stop|before|get');
  const p2 = 'The samples were carefully collected. It is red. They were given forms. She was tired, and he is seen.';
  const ws = words(p2, splitSentences(p2));
  check('readability: passive with an -ly word, irregular participles, no false hit on "is red"', passiveHints(p2, ws).map((h) => h.text).join('|') === 'were carefully collected|were given|was tired|is seen');
  check('readability: no words gives null; jargon list is matched case-insensitively', analyse('  -- ') === null && analyse('The Cohort was big. A cohort.', { jargon: ['cohort'] }).jargon.length === 2);
  check('readability: names and -ed/-ing/-es words are not Gunning complex words', analyse('We met Alexander there. Creating it was fine.').counts.complex === 0 && analyse('We met Alexander there. Creating it was fine.').counts.poly === 2);
  // --- Added with /blog/discoveries/health-website-readability-indices-recover-sentence-length/ ---
  // Reading Ease and the Flesch-Kincaid grade are straight lines in the same two counts, so the pair inverts.
  // The determinant is exactly 84.6 x 0.39 - 1.015 x 11.8 = 21.017, which is why it inverts at all.
  const DET = 84.6 * 0.39 - 1.015 * 11.8;
  check(`readability: the Flesch pair's determinant is 84.6 x 0.39 - 1.015 x 11.8 (${DET.toFixed(3)})`, near(DET, 21.017, 1e-12));
  const at = (W, S) => scores({ sentences: 1, words: W, syllables: W * S, letters: 0, poly: 0, complex: 0, longWords: 0 });
  { let w = 0;
    for (const W of [8, 12.5, 19.578, 25, 40]) for (const S of [1.2, 1.45, 1.69105, 1.9, 2.3]) {
      const s2 = at(W, S);
      // Solve the 2x2 system the other way round.
      const Wb = ((s2.fre - 206.835) * 11.8 + 84.6 * (s2.fk + 15.59)) / DET;
      const Sb = (-1.015 * (s2.fk + 15.59) - 0.39 * (s2.fre - 206.835)) / DET;
      w = Math.max(w, Math.abs(Wb - W), Math.abs(Sb - S));
    }
    check(`readability: Reading Ease plus Flesch-Kincaid grade invert back to words per sentence and syllables per word (worst ${w.toExponential(1)})`, w < 1e-10); }
  // The one direction the Flesch-Kincaid grade cannot see: (dW, dS) = (11.8, -0.39) leaves it exactly alone and
  // moves Reading Ease by exactly the same determinant.
  { const a0 = at(19.578, 1.69105), a1 = at(19.578 + 11.8, 1.69105 - 0.39);
    check(`readability: moving by (11.8, -0.39) leaves the grade unchanged and shifts Reading Ease by ${DET.toFixed(3)}`,
      near(a1.fk - a0.fk, 0, 1e-12) && near(a1.fre - a0.fre, DET, 1e-10)); }
  // The two pure-direction slopes, as exact ratios of the published coefficients.
  { const b = at(18, 1.6), dS = at(18, 1.7), dW = at(19, 1.6);
    check('readability: dFRE/dFK is -84.6/11.8 for word difficulty alone and -1.015/0.39 for sentence length alone',
      near((dS.fre - b.fre) / (dS.fk - b.fk), -84.6 / 11.8, 1e-10) && near((dW.fre - b.fre) / (dW.fk - b.fk), -1.015 / 0.39, 1e-10)); }
  // SMOG at its own design point: a 30-sentence sample with 30 polysyllables.
  check('readability: SMOG on 30 sentences with 30 polysyllables is 1.043 x sqrt(30) + 3.1291',
    near(scores({ sentences: 30, words: 600, syllables: 900, letters: 3000, poly: 30, complex: 30, longWords: 0 }).smog, 1.043 * Math.sqrt(30) + 3.1291, 1e-12));
};

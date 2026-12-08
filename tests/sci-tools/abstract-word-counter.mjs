// #806 Abstract word counter. Sentence counts matched pysbd (a rule-based sentence splitter) on eight made-up
// abstracts with decimals, et al., Fig., e.g., i.e., U.S., initials, quotes and questions; word counts matched
// Python's split-and-keep-tokens-with-a-letter-or-digit and `wc -w` (wc also counts a lone ± as a word; we do
// not, as word processors do not count a symbol on its own); character counts matched Python len().
import { count, sentences, stripLatex, overflowAt, topWords, keywords, wordSpans, PRESETS, EXAMPLE } from '../../src/lib/sci/wordcount.ts';

export default async (check, h) => {
  const c1 = count('We measured 3.5 mg of NaCl. The yield was 92%! Is that high? Yes, it is.');
  check('wc: words, sentences, characters', c1.words === 16 && c1.sentences === 4 && c1.chars === 72 && c1.charsNoSpace === 57);
  check('wc: abbreviations do not end sentences', sentences('Smith et al. (2020) showed this in Fig. 2. We confirm it, i.e. the trend is real. Dr. Jones agreed.').length === 3);
  check('wc: initials and U.S.', sentences('A. B. Smith wrote the code. The U.S. data were used. Then we stopped.').length === 3);
  check('wc: structured abstract', count('Background: Hypertension is common. Methods: We surveyed 1,000 adults. Results: 30% had high blood pressure. Conclusions: Screening helps.').sentences === 4);
  check('wc: symbols alone are not words; hyphenated and decimals are one', count('15 ± 3 cm, two-component 2.5-m — and/or').words === 6);
  check('wc: paragraphs', count('One para.\n\nTwo para.\n\n\nThree.').paragraphs === 3);
  check('wc: empty', count('').words === 0 && count('').sentences === 0);

  check('latex: citations, refs, labels, comments go; maths is one word', stripLatex('We use $E=mc^2$ \\citep[see][]{a,b} and Eq.~\\eqref{e1}\\label{x}. 50\\% % hidden\nDone \\cite{z}.') === 'We use [math] and Eq. [ref]. 50% Done.');
  check('latex: formatting kept, accents to letters', stripLatex('\\textit{In situ} and \\emph{very} \\textbf{bold} caf\\\'e na\\"ive') === 'In situ and very bold café naïve');
  check('latex: display maths and environments', count(stripLatex('Before \\begin{equation} a = b \\end{equation} after \\[ x \\] end.')).words === 5);
  const ex = stripLatex(EXAMPLE);
  const ce = count(ex);
  check('example: 112 words, 6 sentences after LaTeX removal', ce.words === 112 && ce.sentences === 6 && !ex.includes('citep') && !ex.includes('comment'));
  check('example: raw LaTeX counts more words', count(EXAMPLE).words === 119);

  check('overflow: words', overflowAt('one two three four', 2, 'words') === 8 && overflowAt('one two', 2, 'words') === -1);
  check('overflow: characters with and without spaces', overflowAt('ab cd', 3, 'chars') === 3 && overflowAt('ab cd', 3, 'charsNoSpace') === 4 && overflowAt('ab cd', 4, 'charsNoSpace') === -1);
  check('overflow: example over 100 words starts at word 101', ex.slice(overflowAt(ex, 100, 'words')).startsWith(ex.slice(wordSpans(ex)[100][0])));
  check('top words', JSON.stringify(topWords(ex).slice(0, 2)) === '[["discs",3],["formation",2]]' && !topWords(ex).some(([w]) => w === 'math'));
  const k = keywords('galaxies; star formation, dark matter\n', ex);
  check('keywords', k.length === 3 && k[0].inText && k[1].inText && !k[2].inText);
  check('presets are examples with units', PRESETS.length === 4 && PRESETS.every((p) => p.limit > 0 && ['words', 'chars', 'charsNoSpace'].includes(p.unit)));

  // --- New with the article /blog/discoveries/forestry-abstract-readability-word-length-not-sentence-length/
  // (Jiang et al. 2026, Forests 17(9): 998). The six-sentence example abstract written for that article, and the
  // readability inversion built on the tool's words-and-sentences counts.
  const ABS6 = [
    'Plantation growth in seasonally dry subtropical forests is poorly measured, and the role of water supply is still argued over.',
    'We reconstructed radial growth from increment cores taken on twenty-four permanent plots, following the field protocol of Okonkwo et al. (2021), and scaled the plot results to the stand with crown-cover photographs.',
    'Mean annual volume growth was about twice as large on wetter slope positions as on the drier positions beside them, i.e. a large and steady difference.',
    'Fig. 2 shows that the difference remains after rooting depth and nutrient supply are held constant.',
    'A similar water limit was reported earlier for a related species in neighbouring catchments.',
    'We conclude that water supply, rather than nutrient supply, sets the growth ceiling in these plantations.',
  ];
  const cAbs = count(ABS6.join(' '));
  check('wc: forestry example abstract, 124 words in 6 sentences, 670 characters', cAbs.words === 124 && cAbs.sentences === 6 && cAbs.charsNoSpace === 670);
  h.near('wc: mean sentence length of that abstract', cAbs.avgSentence, 124 / 6, 1e-12);
  // The abbreviations that a naive full-stop splitter breaks on: et al., i.e. and Fig.
  const naive = ABS6.join(' ').split(/[.!?]+\s+/).filter((x) => x.trim()).length;
  check('wc: a naive full-stop split finds 9 where the splitter finds 6', naive === 9 && cAbs.sentences === 6);
  // Same words, three sentences: the last four full stops become semicolons.
  const three = [...ABS6.slice(0, 2), ABS6.slice(2).map((x, i, a) => (i === a.length - 1 ? x : x.replace(/\.$/, ';'))).join(' ')].join(' ');
  const c3 = count(three);
  check('wc: repunctuated to 3 sentences, same 124 words', c3.words === 124 && c3.sentences === 3);
  h.near('wc: words per sentence at 3 sentences', c3.avgSentence, 124 / 3, 1e-12);
  // The four index formulas the paper prints, and the exact 2x2 inversion of two of them.
  const fre = (W, S) => 206.835 - 1.015 * W - 84.6 * S;
  const fk = (W, S) => 0.39 * W + 11.8 * S - 15.59;
  const inv = (FRE, FK) => { const det = -1.015 * 11.8 - 0.39 * -84.6; return { W: ((FRE - 206.835) * 11.8 - (FK + 15.59) * -84.6) / det, S: (-1.015 * (FK + 15.59) - 0.39 * (FRE - 206.835)) / det }; };
  const { W: Wm, S: Sm } = inv(25.3, 15.9);
  h.near('wc: inversion returns the published Flesch Reading Ease median', fre(Wm, Sm), 25.3, 1e-9);
  h.near('wc: inversion returns the published Flesch-Kincaid median', fk(Wm, Sm), 15.9, 1e-9);
  h.rel('wc: median abstract, words per sentence', Wm, 24.8342294, 1e-7);
  h.rel('wc: median abstract, syllables per word', Sm, 1.8478517, 1e-7);
  // The characters-per-syllable consistency test: the third index was not used in the inversion.
  const Cm = (17.7 + 21.43 - 0.5 * Wm) / 4.71;
  h.rel('wc: characters per syllable from three published medians', Cm / Sm, 3.0693, 1e-4);
  // The domain contrast: 96 per cent of the 10-point gap is word length, not sentence length.
  const d = inv(25.3 - 10, 15.9 + 1.5);
  h.rel('wc: word-length share of the domain gap', (-84.6 * (d.S - Sm)) / -10, 0.9570, 1e-3);
  h.near('wc: sentence-length change in the domain gap', d.W - Wm, 0.423467, 1e-5);
};

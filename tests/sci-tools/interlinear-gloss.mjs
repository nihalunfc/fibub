// #737 Interlinear gloss (Leipzig Glossing Rules). Alignment verdicts for 15 word/gloss pairs and the padded
// plain-text columns were compared with an independent Python script written for this tool: all agree.
import * as I from '../../src/lib/sci/igt.ts';

const EX = `# Turkish
Çocuklar okula gitti.
Çocuk-lar okul-a git-ti.
child-PL school-DAT go-PST
"The children went to school."

# Spanish
Dámelo.
Da=me=lo.
give.IMP=1SG.DAT=3SG.M.ACC
'Give it to me.'`;

export default async (check, h) => {
  const PAIRS = [['Çocuk-lar', 'child-PL'], ['git-ti', 'go'], ['Da=me=lo', 'give.IMP=1SG.DAT=3SG.M.ACC'], ['a-b', 'x=y'], ['b<um>ili', '<AV>buy'], ['b<um>ili', 'buy'], ['ka~kain', 'PL~eat'], ['ka-kain', 'PL~eat'], ['ev-ler-imiz-de', 'house-PL-1PL.POSS-LOC'], ['ev-ler-imiz-de', 'house-PL-1PL.POSS'], ['word', 'gloss.with.dots'], ['a=b-c', 'x=y-z'], ['a=b-c', 'x-y=z'], ['Ø-run', '3SG-run'], ['walk:PST', 'walk:PST']];
  const PY = [true, false, true, false, true, false, true, false, true, false, true, true, false, true, true];
  check('igt: 15 alignment verdicts match Python', PAIRS.every(([s, g], i) => (I.checkWord(s, g) === '') === PY[i]));
  check('igt: count message', I.checkWord('git-ti', 'go') === '"git-ti" has 2 morphemes but its gloss "go" has 1.');
  check('igt: wrong boundary message', /hyphen where its gloss "x=y" has a clitic boundary/.test(I.checkWord('a-b', 'x=y')));
  check('igt: infix message', /1 infix in < > but its gloss "buy" has 0/.test(I.checkWord('b<um>ili', 'buy')));
  const { examples, errors } = I.parseExamples(EX);
  check('igt: two examples, no problems', errors.length === 0 && examples.length === 2 && examples.every((e) => !e.problems.length));
  check('igt: title, source, translation unquoted', examples[0].title === 'Turkish' && examples[0].source === 'Çocuklar okula gitti.' && examples[0].translation === 'The children went to school.' && examples[1].translation === 'Give it to me.');
  const wc = I.parseExamples('a b-c d\nx y=z\nfree', false).examples[0].problems;
  check('igt: word count mismatch and boundary problem found', wc.length === 2 && /3 words but the gloss line has 2/.test(wc[0]) && /^Word 2:/.test(wc[1]));
  check('igt: wrong number of lines is an error', /has 2 lines; it needs 4/.test(I.parseExamples('a\nb').errors[0]));
  check('igt: translation may be left out', I.parseExamples('a-b\nx-y', false).examples[0].translation === '' && I.parseExamples('a-b\nx-y', false).errors.length === 0);
  check('igt: abbreviations split 1SG into 1 and SG', I.abbreviationsUsed(examples).join(' ') === 'PL DAT PST IMP 1 SG 3 M ACC');
  check('igt: lexical glosses are not small caps', I.glossRuns('give.IMP').map((r) => `${r.t}:${r.abbr}`).join('|') === 'give:false|.:false|IMP:true');
  const plain = I.toPlain(examples).split('\n');
  check('igt: plain text columns (Python)', plain[0] === '(1) Turkish' && plain[2] === '    Çocuk-lar  okul-a      git-ti.' && plain[3] === '    child-PL   school-DAT  go-PST' && plain[4] === '    ‘The children went to school.’');
  const gb = I.toGb4e(examples);
  check('igt: gb4e \\glll with small caps and \\trans', gb.includes('\\glll Çocuklar okula gitti.\\\\\n     Çocuk-lar okul-a git-ti.\\\\\n     child-\\textsc{pl} school-\\textsc{dat} go-\\textsc{pst}\\\\\n\\trans `The children went to school.\'') && gb.startsWith('% \\usepackage{gb4e}\n\\begin{exe}') && gb.endsWith('\\end{exe}'));
  const ux = I.toGb4e(I.parseExamples('Ab cd ef\nab-cd ef\nx-y z\nt').examples);
  check('igt: gb4e uses \\gll when the original line has other word counts', ux.includes('\\textit{Ab cd ef}\\\\\n\\gll ab-cd ef'));
  const xp = I.toExpex(examples);
  check('igt: expex lines', xp.includes('\\begingl\n\\glpreamble Dámelo.//\n\\gla Da=me=lo.//\n\\glb give.\\textsc{imp}=\\textsc{1sg}.\\textsc{dat}=\\textsc{3sg}.\\textsc{m}.\\textsc{acc}//\n\\glft `Give it to me.\'//\n\\endgl\n\\xe'));
  check('igt: LaTeX escapes ~ < > _ %', I.toGb4e(I.parseExamples('ka~kain b<um>ili\nPL~eat <AV>buy_it\n50%', false).examples).includes('ka\\textasciitilde{}kain b\\textless{}um\\textgreater{}ili'));
  const html = I.toHtml(examples);
  check('igt: HTML escapes and small caps', html.includes('child-<span style="font-variant:small-caps;text-transform:lowercase">PL</span>') && I.toHtml(I.parseExamples('<b>\nx\n', false).examples).includes('&lt;b&gt;'));

  // New with the article mandarin-lai-glossed-examples-alignment (Rong, Sultan and Taha 2025, Open Linguistics
  // 11(1): 20250062, CC BY 4.0): twelve of the paper's numbered examples, typed in as printed (three lines each,
  // judgement marks attached to the first word, which is our choice). Seven line up and five do not.
  { const EX = [
      ['1', 'Wo lai huida zhege wenti.', 'I lai1 answer this question.'],
      ['2', 'Lisi mai-le yidaner mi lai.', 'Lisi buy-PFV some rice lai2.'],
      ['3', 'Ta jing xia xin lai2.', 'He quiet down heart lai2'],
      ['4', 'Ta chang qi ge lai2', 'He sings rise song lai2'],
      ['5', 'Ni lai1 shuo ji ju lai3.', 'You lai1 say a few words lai3'],
      ['6', '*Ta jing-xia xin ba.', 'He calm-down heart SFP'],
      ['7', 'Ni lai1 shuo ji ju ba.', 'You lai1 say a few words SFP'],
      ['8', '?Ta jing-xia xin.', 'He calm-down heart'],
      ['15', 'Ta lai1 chi fan lai3', 'he lai1 eat rice lai3'],
      ['17', 'wo keyi lai1 chuli zhe-jian shi', 'I can non-spatial lai1 handle this-CL matter'],
      ['19', 'Ta lai zhao-guo ni', 'he spatial lai1 seek-EXP you'],
      ['38', 'Wo lai Beijing kan ni', 'I spatial lai1 Beijing see you'],
    ];
    const run = (gloss) => I.parseExamples(EX.map(([n, o, g]) => `# (${n})\n${o}\n${gloss(g)}\n'x'`).join('\n\n'), false);
    const asPrinted = run((g) => g);
    const okNums = EX.filter((_, i) => !asPrinted.examples[i].problems.length).map(([n]) => n).join(' ');
    const badNums = EX.filter((_, i) => asPrinted.examples[i].problems.length).map(([n]) => n).join(' ');
    check('igt: 12 published Mandarin examples parse, 7 line up and 5 do not', asPrinted.errors.length === 0 && asPrinted.examples.length === 12
      && okNums === '1 2 3 4 6 8 15' && badNums === '5 7 17 19 38');
    const firstBad = (k) => asPrinted.examples[EX.findIndex(([n]) => n === k)].words.findIndex((w) => w.problem) + 1;
    check('igt: the gloss shift starts at word 3 in examples 17 and 19', firstBad('17') === 3 && firstBad('19') === 3);
    const dotted = run((g) => g.split('a few words').join('a.few words').split('non-spatial lai1').join('non-spatial.lai1').split('spatial lai1').join('spatial.lai1'));
    const left = dotted.examples.flatMap((e) => e.problems);
    check('igt: three dots leave exactly one complaint, the hyphen inside "non-spatial"', left.length === 1 && /"non-spatial\.lai1" has 2/.test(left[0]));
    const fully = run((g) => g.split('a few words').join('a.few words').split('non-spatial lai1').join('non.spatial.lai1').split('spatial lai1').join('spatial.lai1'));
    check('igt: dotting that too leaves all twelve clean', fully.examples.every((e) => !e.problems.length));
    h.near('igt: ten of the twelve gloss lines carry an object-language form', EX.filter(([, , g]) => /\blai[123]\b/.test(g)).length, 10, 0);
    check('igt: SFP, EXP and PER are not in the common label list, PFV and CL are', !I.COMMON.SFP && !I.COMMON.EXP && !I.COMMON.PER && I.COMMON.PFV === 'perfective' && I.COMMON.CL === 'classifier'); }
};

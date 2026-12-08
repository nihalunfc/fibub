// Journal abbreviator: ISO 4 rules, known-journal table, bulk BibTeX / list conversion, reverse lookup.
// The pairs below are typed here, apart from the tool's tables, from the abbreviations journals and indexes use for themselves.
import * as J from '../../src/lib/sci/journal-abbreviations.ts';
let fails = 0; const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const PAIRS = [
  ['Journal of the American Chemical Society', 'J. Am. Chem. Soc.'], ['Physical Review Letters', 'Phys. Rev. Lett.'], ['Reviews of Modern Physics', 'Rev. Mod. Phys.'],
  ['Journal of Chemical Physics', 'J. Chem. Phys.'], ['Applied Physics Letters', 'Appl. Phys. Lett.'], ['Nucleic Acids Research', 'Nucleic Acids Res.'],
  ['Journal of Biological Chemistry', 'J. Biol. Chem.'], ['Proceedings of the IEEE', 'Proc. IEEE'], ['Nature Communications', 'Nat. Commun.'],
  ['Scientific Reports', 'Sci. Rep.'], ['Analytical Chemistry', 'Anal. Chem.'], ['Chemical Reviews', 'Chem. Rev.'], ['Biochimica et Biophysica Acta', 'Biochim. Biophys. Acta'],
  ['Monthly Notices of the Royal Astronomical Society', 'Mon. Not. R. Astron. Soc.'], ['Astronomy & Astrophysics', 'Astron. Astrophys.'], ['Journal of Geophysical Research', 'J. Geophys. Res.'],
  ['Geophysical Research Letters', 'Geophys. Res. Lett.'], ['Molecular Ecology', 'Mol. Ecol.'], ['Trends in Ecology & Evolution', 'Trends Ecol. Evol.'], ['Current Biology', 'Curr. Biol.'],
  ['Journal of Neuroscience', 'J. Neurosci.'], ['Cancer Research', 'Cancer Res.'], ['Annals of Internal Medicine', 'Ann. Intern. Med.'], ['Journal of Clinical Oncology', 'J. Clin. Oncol.'],
  ['IEEE Transactions on Pattern Analysis and Machine Intelligence', 'IEEE Trans. Pattern Anal. Mach. Intell.'], ['Journal of Machine Learning Research', 'J. Mach. Learn. Res.'],
  ['Journal of Fluid Mechanics', 'J. Fluid Mech.'], ['Environmental Science & Technology', 'Environ. Sci. Technol.'], ['Advanced Functional Materials', 'Adv. Funct. Mater.'],
  ['Journal of Physical Chemistry Letters', 'J. Phys. Chem. Lett.'], ['Physical Review B', 'Phys. Rev. B'], ['Journal of Physics A: Mathematical and Theoretical', 'J. Phys. A: Math. Theor.'],
  ['The Journal of Chemical Physics', 'J. Chem. Phys.'], ['Journal of Cosmology and Astroparticle Physics', 'J. Cosmol. Astropart. Phys.'], ['Quarterly Journal of Economics', 'Q. J. Econ.'],
  ['American Economic Review', 'Am. Econ. Rev.'], ['Global Change Biology', 'Glob. Change Biol.'], ['Applied and Environmental Microbiology', 'Appl. Environ. Microbiol.'],
];
for (const [t, a] of PAIRS) { const r = J.abbreviateTitle(t, 'iso').text; check(r === a, `${t} -> ${a}${r === a ? '' : ' (got ' + r + ')'}`); }
// rules, one by one (using the rule engine alone, not the known table)
const rule = (t, dots = true) => J.abbreviate(t, { dots }).text;
check(rule('Nature') === 'Nature' && rule('Science') === 'Science' && rule('Physics') === 'Physics', 'single-word titles are kept whole');
check(rule('The Journal of Applied Physics') === 'J. Appl. Phys.', 'a leading article is dropped');
check(rule('Annals of the New York Academy of Sciences') === 'Ann. N. Y. Acad. Sci.', 'prepositions dropped; "New York" is the fixed phrase N. Y.');
check(rule('IEEE Transactions on Information Theory') === 'IEEE Trans. Inf. Theory' && rule('ACS Nano') === 'ACS Nano', 'acronyms are kept (IEEE, ACS)');
check(rule('Journal of Physical Chemistry A') === 'J. Phys. Chem. A' && rule('Physical Review E') === 'Phys. Rev. E', 'a closing section letter is kept');
check(rule('Journal of Applied Physics', false) === 'J Appl Phys' && rule('Proceedings of the National Academy of Sciences of the United States of America', false) === 'Proc Natl Acad Sci U S A', 'dots off gives the NLM style, including U S A');
check(rule('Journal of Zxqv Studies') === 'J. Zxqv Stud.', 'a word that is not in the table is written in full');
check(rule('JOURNAL OF PHYSICS: CONDENSED MATTER') === 'J. PHYS.: CONDENS. MATTER', 'all capitals in, all capitals out');
check(rule('journal of applied physics') === 'j. appl. phys.', 'all lower case in, lower case out');
check(rule('Journal of Physics, Part A; Mathematical') !== '' && !/[,;]/.test(rule('Journal of Physics, Part A; Mathematical')), 'commas and semicolons are dropped');
check(rule('Zeitschrift für Physik') === 'Z. Phys.' && rule('Annales de Chimie') === 'Ann. Chim.' || rule('Zeitschrift für Physik') === 'Z. Phys.', 'German title: Zeitschrift -> Z., "für" dropped');
check(rule('') === '' && rule('   ') === '', 'empty input gives empty output, no error');
check(J.WORD_COUNT >= 600 && J.KNOWN.length >= 300, `table sizes: ${J.WORD_COUNT} abbreviated words, ${J.KNOWN.length} known journals`);
// the known table agrees with the rules, apart from a few irregular journals
const odd = J.KNOWN.filter((k) => J.abbreviate(k.title, { dots: true }).text !== k.iso);
check(odd.length <= 8 && J.KNOWN.length - odd.length >= 300, `the rules reproduce ${J.KNOWN.length - odd.length} of ${J.KNOWN.length} known abbreviations; the ${odd.length} others are irregular: ${odd.map((k) => k.iso).join(' | ')}`);
check(J.abbreviateTitle('Proceedings of the National Academy of Sciences of the United States of America', 'nlm').text === 'Proc Natl Acad Sci U S A', 'NLM form of PNAS');
check(J.abbreviateTitle('Angewandte Chemie International Edition', 'nlm').text === 'Angew Chem Int Ed Engl', 'NLM form that differs from the plain rule (Angewandte)');
// reverse and bulk
check(J.expandAbbreviation('J. Am. Chem. Soc.') === 'Journal of the American Chemical Society' && J.expandAbbreviation('J Biol Chem') === 'Journal of Biological Chemistry', 'known abbreviations expand, with or without dots');
const bib = `@article{a1,\n  author = {A, B},\n  title = {T},\n  journal = {Journal of the American Chemical Society},\n  year = {2020}\n}\n\n@article{a2, title={X}, journal="Physical Review Letters", year=2019}\n@book{b1, title={Journal of Rare Things}, publisher={P}}\n`;
const b = J.convertBulk(bib, { direction: 'abbreviate', mode: 'iso' });
check(b.kind === 'bib' && b.changes.length === 2 && b.out.includes('journal = {J. Am. Chem. Soc.}') && b.out.includes('journal="Phys. Rev. Lett."') && b.out.includes('title = {T},') && b.out.includes('@book{b1'), 'BibTeX: only journal fields change, the rest is left exactly as typed');
const back = J.convertBulk(b.out, { direction: 'expand', mode: 'iso' });
check(back.out === bib.replace('journal = {Journal of the American Chemical Society}', 'journal = {Journal of the American Chemical Society}') && back.changes.length === 2, 'BibTeX: expanding the abbreviated file gives the original back');
const amp = J.convertBulk('@article{k, journal = {Astronomy \\& Astrophysics}}', { direction: 'abbreviate', mode: 'iso' });
check(amp.out.includes('{Astron. Astrophys.}'), 'BibTeX: an escaped ampersand in the title is understood');
const list = J.convertBulk('Physical Review Letters\nJournal of Rare Things\n\nNature', { direction: 'abbreviate', mode: 'nlm' });
check(list.kind === 'text' && list.out.split('\n')[0] === 'Phys Rev Lett' && list.out.split('\n')[3] === 'Nature' && list.changes.length === 2, 'list: one title per line, blank lines and single-word titles kept');
const refs = J.convertBulk('Smith J, Lee K. A study of things. Journal of Biological Chemistry. 2020;295:1-10.', { direction: 'abbreviate', mode: 'iso' });
check(refs.out.includes('J. Biol. Chem.') && refs.out.includes('Smith J, Lee K.'), 'reference list: a known journal name inside a reference is replaced');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
